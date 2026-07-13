-- Foguinho azul: ultimo_gap_dias nunca zera ao jogar / continuar ofensiva.
-- Laranja e azul são independentes; o azul só muda quando há nova ausência (quebra).

CREATE OR REPLACE FUNCTION public.atualizar_streak(
  p_profile_id UUID,
  p_apenas_entrada BOOLEAN DEFAULT false
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_semana_atual TEXT;
  v_semana_anterior TEXT;
  v_hoje DATE := app_hoje();
  v_ontem DATE := app_hoje() - 1;
  v_gap INT;
  v_streak streaks%ROWTYPE;
  v_contou BOOLEAN := false;
BEGIN
  -- p_apenas_entrada mantido por compatibilidade (entrada não conta ofensiva).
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

  -- NUNCA zerar ultimo_gap_dias aqui.
  -- Azul só é atualizado na quebra de sequência (ELSE abaixo).

  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    v_contou := true;

    IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
      v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
    ELSE
      v_gap := 0;
    END IF;

    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      -- Continua ofensiva: preserva ultimo_gap_dias explicitamente.
      UPDATE streaks SET
        dias_consecutivos = dias_consecutivos + 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, dias_consecutivos + 1),
        ultimo_gap_dias = ultimo_gap_dias,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      -- Quebra: grava o tamanho da ausência (foguinho azul) e reinicia laranja.
      UPDATE streaks SET
        dias_consecutivos = 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, 1),
        ultimo_gap_dias = CASE
          WHEN v_gap > 0 THEN v_gap
          ELSE ultimo_gap_dias
        END,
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

-- Restaura gap exibido como 7 na conta afetada pelo clear-on-engagement antigo
-- (zerado no 2º dia seguido antes da migration de persistência).
UPDATE public.streaks
SET ultimo_gap_dias = 7, updated_at = now()
WHERE profile_id = 'c42cd10e-87c3-4565-ad3c-992fe0ddc071'
  AND COALESCE(ultimo_gap_dias, 0) = 0;
