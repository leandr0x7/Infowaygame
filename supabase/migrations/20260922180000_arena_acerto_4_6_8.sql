-- Competição: acerto fácil +4, média +6, difícil +8 (qualquer PA).
-- Erro segue −3 / −2 / −1. Isolado do Duelo.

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
BEGIN
  IF p_correta THEN
    RETURN CASE p_dificuldade
      WHEN 'basico' THEN 4
      WHEN 'intermediario' THEN 6
      WHEN 'avancado' THEN 8
      ELSE 4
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

COMMENT ON FUNCTION public.arena_calc_pontos(TEXT, INT, BOOLEAN) IS
  'Competição: acerto +4/+6/+8; erro −3/−2/−1. Tempo ignorado. Isolado do Duelo.';
