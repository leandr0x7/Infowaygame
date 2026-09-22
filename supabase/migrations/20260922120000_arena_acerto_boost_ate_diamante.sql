-- Competição: até Diamante I (1200 PA) acertos valem mais
-- (fácil +6, média +8, difícil +10). A partir de Diamante volta +2/+3/+5.
-- Penalidades de erro não mudam.

CREATE OR REPLACE FUNCTION public.arena_calc_pontos(
  p_dificuldade TEXT,
  p_tempo_ms INT,
  p_correta BOOLEAN
)
RETURNS INT
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $$
DECLARE
  v_pa INT := 0;
BEGIN
  SELECT coalesce(ar.pontos_temporada, 0)
    INTO v_pa
  FROM arena_ranking ar
  JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
  WHERE ar.profile_id = auth.uid()
  LIMIT 1;

  v_pa := coalesce(v_pa, 0);

  IF p_correta THEN
    IF v_pa < 1200 THEN
      RETURN CASE p_dificuldade
        WHEN 'basico' THEN 6
        WHEN 'intermediario' THEN 8
        WHEN 'avancado' THEN 10
        ELSE 6
      END;
    END IF;

    RETURN CASE p_dificuldade
      WHEN 'basico' THEN 2
      WHEN 'intermediario' THEN 3
      WHEN 'avancado' THEN 5
      ELSE 2
    END;
  END IF;

  RETURN CASE p_dificuldade
    WHEN 'basico' THEN -3
    WHEN 'intermediario' THEN -2
    WHEN 'avancado' THEN -1
    ELSE -3
  END;
END;
$$;
