-- Ofensiva: qualquer jogada conta o dia (laranja).
-- Se falhar 1+ dia completo: zera laranja e exibe azul = dias sem jogar.
-- Ao jogar de novo: azul zera e laranja volta a 1.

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
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;
  IF p_profile_id IS NOT NULL AND p_profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_painel_dev()
     AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO v_streak FROM streaks WHERE profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'dias_consecutivos', 0,
      'ultimo_dia_ativo', NULL,
      'ultimo_gap_dias', 0,
      'dias_ausencia', 0,
      'ofensiva_ativa', false
    );
  END IF;

  IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
    v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
  END IF;

  -- Perdeu pelo menos um dia completo (não jogou ontem nem hoje)
  IF v_streak.ultimo_dia_ativo IS NOT NULL
     AND v_streak.ultimo_dia_ativo < v_ontem THEN
    UPDATE streaks SET
      dias_consecutivos = 0,
      ultimo_gap_dias = greatest(v_gap, 0),
      updated_at = now()
    WHERE profile_id = v_uid
    RETURNING * INTO v_streak;
  ELSIF v_streak.ultimo_dia_ativo = v_ontem
        OR v_streak.ultimo_dia_ativo = v_hoje THEN
    -- Ofensiva ainda válida: azul escondido (gap de exibição = 0)
    IF coalesce(v_streak.ultimo_gap_dias, 0) <> 0 THEN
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

REVOKE ALL ON FUNCTION public.sincronizar_ofensiva(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sincronizar_ofensiva(UUID) TO authenticated;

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
BEGIN
  -- p_apenas_entrada: entrada sem partida não conta ofensiva
  IF p_apenas_entrada THEN
    RETURN false;
  END IF;

  v_semana_atual := iso_week_label(v_hoje);
  v_semana_anterior := iso_week_label(v_hoje - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias
    ) VALUES (p_profile_id, 1, v_semana_atual, 1, 1, v_hoje, 1, 0);
    RETURN true;
  END IF;

  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    v_contou := true;

    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      -- Continuou a sequência diária
      UPDATE streaks SET
        dias_consecutivos = dias_consecutivos + 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, dias_consecutivos + 1),
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      -- Quebrou ou primeira jogada após ausência: laranja = 1, azul zera
      UPDATE streaks SET
        dias_consecutivos = 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, 1),
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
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

GRANT EXECUTE ON FUNCTION public.atualizar_streak(UUID, BOOLEAN) TO authenticated;
