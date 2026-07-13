-- Arena: inverte penalidades de erro — fácil −3, média −2, difícil −1.
-- Acertos (+2/+3/+5) permanecem iguais.

CREATE OR REPLACE FUNCTION arena_calc_pontos(p_dificuldade TEXT, p_tempo_ms INT, p_correta BOOLEAN)
RETURNS INT
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_correta THEN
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
