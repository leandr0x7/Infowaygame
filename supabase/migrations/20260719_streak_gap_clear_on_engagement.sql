-- Limpa ultimo_gap_dias ao concluir atividade (não só ao abrir o app)

CREATE OR REPLACE FUNCTION atualizar_streak(
  p_profile_id UUID,
  p_apenas_entrada BOOLEAN DEFAULT false
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_semana_atual TEXT;
  v_semana_anterior TEXT;
  v_hoje DATE := CURRENT_DATE;
  v_ontem DATE := CURRENT_DATE - 1;
  v_gap INT;
  v_streak streaks%ROWTYPE;
BEGIN
  v_semana_atual := iso_week_label();
  v_semana_anterior := iso_week_label(CURRENT_DATE - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias
    ) VALUES (p_profile_id, 1, v_semana_atual, 1, 1, v_hoje, 1, 0);
    RETURN;
  END IF;

  IF NOT p_apenas_entrada AND v_streak.ultimo_gap_dias > 0 THEN
    UPDATE streaks SET ultimo_gap_dias = 0, updated_at = now()
    WHERE profile_id = p_profile_id;
    v_streak.ultimo_gap_dias := 0;
  END IF;

  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
      v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
    ELSE
      v_gap := 0;
    END IF;

    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      UPDATE streaks SET
        dias_consecutivos = dias_consecutivos + 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, dias_consecutivos + 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        dias_consecutivos = 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, 1),
        ultimo_gap_dias = CASE WHEN v_gap > 0 THEN v_gap ELSE ultimo_gap_dias END,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  IF v_streak.ultima_semana_ativa = v_semana_atual THEN
    RETURN;
  END IF;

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
END;
$$;

CREATE OR REPLACE FUNCTION touch_last_seen(p_profile_id UUID DEFAULT auth.uid())
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_profile_id IS NULL THEN RETURN; END IF;
  UPDATE profiles SET last_seen_at = now() WHERE id = p_profile_id;
  PERFORM atualizar_streak(p_profile_id, true);
END;
$$;
