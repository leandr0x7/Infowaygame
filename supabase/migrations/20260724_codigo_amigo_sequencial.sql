-- Código de amigo sequencial: INFO-0001, INFO-0002, …
-- Substitui geração aleatória alfanumérica.

CREATE SEQUENCE IF NOT EXISTS codigo_aluno_seq START 1;

CREATE OR REPLACE FUNCTION gerar_codigo_aluno()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_n BIGINT;
BEGIN
  v_n := nextval('codigo_aluno_seq');
  RETURN 'INFO-' || lpad(v_n::text, greatest(4, length(v_n::text)), '0');
END;
$$;

-- Realinha a sequência e reatribui códigos existentes (ordem de criação)
DO $$
DECLARE
  r RECORD;
  v_n INT := 0;
BEGIN
  FOR r IN
    SELECT id
    FROM profiles
    ORDER BY created_at ASC NULLS LAST, id ASC
  LOOP
    v_n := v_n + 1;
    UPDATE profiles
    SET codigo_aluno = 'INFO-' || lpad(v_n::text, greatest(4, length(v_n::text)), '0')
    WHERE id = r.id;
  END LOOP;

  PERFORM setval('codigo_aluno_seq', greatest(v_n, 1), true);
END;
$$;

GRANT USAGE, SELECT ON SEQUENCE codigo_aluno_seq TO authenticated;
GRANT EXECUTE ON FUNCTION gerar_codigo_aluno() TO authenticated;
