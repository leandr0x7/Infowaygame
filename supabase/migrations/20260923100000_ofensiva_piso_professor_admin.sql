-- Professor e admin: foguinho não desce de 2. Se jogarem, sobe normalmente.

CREATE OR REPLACE FUNCTION public.ofensiva_piso_staff(p_profile_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN EXISTS (
      SELECT 1 FROM profiles
      WHERE id = p_profile_id
        AND role IN ('teacher', 'admin')
    ) THEN 2
    ELSE 0
  END;
$$;

REVOKE ALL ON FUNCTION public.ofensiva_piso_staff(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ofensiva_piso_staff(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.sincronizar_ofensiva(
  p_profile_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := coalesce(p_profile_id, auth.uid());
  v_hoje DATE := app_hoje();
  v_ontem DATE := app_hoje() - 1;
  v_streak streaks%ROWTYPE;
  v_gap INT := 0;
  v_perdida INT := 0;
  v_piso INT := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;
  IF p_profile_id IS NOT NULL AND p_profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_painel_dev()
     AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  v_piso := public.ofensiva_piso_staff(v_uid);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN
    IF v_piso > 0 THEN
      INSERT INTO streaks (
        profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
        dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias, ofensiva_perdida_dias
      ) VALUES (
        v_uid, 1, iso_week_label(v_hoje), 1,
        v_piso, v_ontem, v_piso, 0, 0
      )
      RETURNING * INTO v_streak;
    ELSE
      RETURN jsonb_build_object(
        'dias_consecutivos', 0,
        'ultimo_dia_ativo', NULL,
        'ultimo_gap_dias', 0,
        'ofensiva_perdida_dias', 0,
        'dias_ausencia', 0,
        'ofensiva_ativa', false
      );
    END IF;
  END IF;

  IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
    v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
  END IF;

  IF v_streak.ultimo_dia_ativo IS NULL
     OR v_streak.ultimo_dia_ativo < v_ontem THEN
    IF v_piso > 0 THEN
      UPDATE streaks SET
        dias_consecutivos = v_piso,
        ultimo_dia_ativo = v_ontem,
        ultimo_gap_dias = 0,
        ofensiva_perdida_dias = 0,
        updated_at = now()
      WHERE profile_id = v_uid
      RETURNING * INTO v_streak;
    ELSIF v_streak.ultimo_dia_ativo IS NOT NULL THEN
      v_perdida := GREATEST(coalesce(v_streak.dias_consecutivos, 0), coalesce(v_streak.ofensiva_perdida_dias, 0));
      UPDATE streaks SET
        ofensiva_perdida_dias = GREATEST(v_perdida, 0),
        dias_consecutivos = 0,
        ultimo_gap_dias = greatest(v_gap, 0),
        updated_at = now()
      WHERE profile_id = v_uid
      RETURNING * INTO v_streak;
    END IF;
  ELSIF v_streak.ultimo_dia_ativo = v_ontem
        OR v_streak.ultimo_dia_ativo = v_hoje THEN
    IF v_piso > 0 AND coalesce(v_streak.dias_consecutivos, 0) < v_piso THEN
      UPDATE streaks SET
        dias_consecutivos = v_piso,
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = v_uid
      RETURNING * INTO v_streak;
    ELSIF coalesce(v_streak.ultimo_gap_dias, 0) <> 0 THEN
      UPDATE streaks SET
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = v_uid
      RETURNING * INTO v_streak;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'dias_consecutivos', coalesce(v_streak.dias_consecutivos, 0),
    'ultimo_dia_ativo', v_streak.ultimo_dia_ativo,
    'ultimo_gap_dias', coalesce(v_streak.ultimo_gap_dias, 0),
    'ofensiva_perdida_dias', coalesce(v_streak.ofensiva_perdida_dias, 0),
    'dias_ausencia', CASE
      WHEN v_streak.ultimo_dia_ativo IS NULL THEN 0
      WHEN v_streak.ultimo_dia_ativo >= v_ontem THEN 0
      ELSE (v_hoje - v_streak.ultimo_dia_ativo)::INT
    END,
    'ofensiva_ativa', coalesce(v_streak.dias_consecutivos, 0) > 0
      AND v_streak.ultimo_dia_ativo IS NOT NULL
      AND v_streak.ultimo_dia_ativo >= v_ontem
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.atualizar_streak(
  p_profile_id UUID,
  p_apenas_entrada BOOLEAN DEFAULT false
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_semana_atual TEXT;
  v_semana_anterior TEXT;
  v_hoje DATE := app_hoje();
  v_ontem DATE := app_hoje() - 1;
  v_streak streaks%ROWTYPE;
  v_contou BOOLEAN := false;
  v_piso INT := public.ofensiva_piso_staff(p_profile_id);
  v_novo INT;
BEGIN
  IF p_apenas_entrada THEN
    RETURN false;
  END IF;

  v_semana_atual := iso_week_label(v_hoje);
  v_semana_anterior := iso_week_label(v_hoje - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias, ofensiva_perdida_dias
    ) VALUES (
      p_profile_id, 1, v_semana_atual, 1,
      GREATEST(v_piso, 1), v_hoje, GREATEST(v_piso, 1), 0, 0
    );
    RETURN true;
  END IF;

  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    v_contou := true;

    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      v_novo := GREATEST(v_piso, coalesce(v_streak.dias_consecutivos, 0) + 1);
      UPDATE streaks SET
        dias_consecutivos = v_novo,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, v_novo),
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      v_novo := GREATEST(v_piso, 1);
      UPDATE streaks SET
        dias_consecutivos = v_novo,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, v_novo),
        ultimo_gap_dias = 0,
        ofensiva_perdida_dias = 0,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  ELSIF v_piso > 0 AND coalesce(v_streak.dias_consecutivos, 0) < v_piso THEN
    UPDATE streaks SET
      dias_consecutivos = v_piso,
      recorde_dias = GREATEST(recorde_dias, v_piso),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  END IF;

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id;

  IF v_streak.ultima_semana_ativa IS DISTINCT FROM v_semana_atual THEN
    IF v_streak.ultima_semana_ativa = v_semana_anterior THEN
      UPDATE streaks SET
        semanas_consecutivas = semanas_consecutivas + 1,
        ultima_semana_ativa = v_semana_atual,
        recorde = GREATEST(recorde, semanas_consecutivas + 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        semanas_consecutivas = 1,
        ultima_semana_ativa = v_semana_atual,
        recorde = GREATEST(recorde, 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  RETURN v_contou;
END;
$$;

INSERT INTO streaks (
  profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
  dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias, ofensiva_perdida_dias
)
SELECT
  p.id,
  1,
  iso_week_label(app_hoje()),
  1,
  2,
  app_hoje() - 1,
  2,
  0,
  0
FROM profiles p
WHERE p.role IN ('teacher', 'admin')
  AND NOT EXISTS (
    SELECT 1 FROM streaks s WHERE s.profile_id = p.id
  );

UPDATE streaks s
SET
  dias_consecutivos = CASE
    WHEN s.ultimo_dia_ativo IS NULL OR s.ultimo_dia_ativo < (app_hoje() - 1)
      THEN 2
    ELSE GREATEST(coalesce(s.dias_consecutivos, 0), 2)
  END,
  ultimo_dia_ativo = CASE
    WHEN s.ultimo_dia_ativo IS NULL OR s.ultimo_dia_ativo < (app_hoje() - 1)
      THEN app_hoje() - 1
    ELSE s.ultimo_dia_ativo
  END,
  recorde_dias = GREATEST(coalesce(s.recorde_dias, 0), 2),
  ultimo_gap_dias = CASE
    WHEN s.ultimo_dia_ativo IS NULL OR s.ultimo_dia_ativo < (app_hoje() - 1)
      THEN 0
    ELSE s.ultimo_gap_dias
  END,
  ofensiva_perdida_dias = CASE
    WHEN s.ultimo_dia_ativo IS NULL OR s.ultimo_dia_ativo < (app_hoje() - 1)
      THEN 0
    ELSE s.ofensiva_perdida_dias
  END,
  updated_at = now()
FROM profiles p
WHERE p.id = s.profile_id
  AND p.role IN ('teacher', 'admin')
  AND (
    coalesce(s.dias_consecutivos, 0) < 2
    OR s.ultimo_dia_ativo IS NULL
    OR s.ultimo_dia_ativo < (app_hoje() - 1)
  );
