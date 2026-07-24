-- Tipo resposta_digitada: digitar sem chips (só conteúdo básico).

ALTER TYPE questao_tipo ADD VALUE IF NOT EXISTS 'resposta_digitada';

CREATE OR REPLACE FUNCTION arena_tipos_questao()
RETURNS TEXT[]
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ARRAY[
    'multipla_escolha',
    'verdadeiro_falso',
    'complete_lacuna',
    'ordenacao_blocos',
    'resposta_digitada'
  ];
$$;

CREATE OR REPLACE FUNCTION questao_resposta_correta(
  p_questao_id UUID,
  p_alternativa_id UUID DEFAULT NULL,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tipo questao_tipo;
  v_texto TEXT;
  v_ids UUID[];
  v_total INT;
  v_i INT;
  v_expected UUID;
BEGIN
  SELECT tipo INTO v_tipo FROM questoes WHERE id = p_questao_id;
  IF NOT FOUND THEN RETURN false; END IF;

  CASE v_tipo::text
    WHEN 'multipla_escolha', 'verdadeiro_falso' THEN
      RETURN EXISTS (
        SELECT 1 FROM alternativas a
        WHERE a.id = p_alternativa_id
          AND a.questao_id = p_questao_id
          AND a.correta
      );

    WHEN 'complete_lacuna', 'resposta_digitada' THEN
      v_texto := trim(both FROM coalesce(
        p_resposta_json->>'texto',
        (SELECT a.texto FROM alternativas a
         WHERE a.id = p_alternativa_id AND a.questao_id = p_questao_id)
      ));
      IF v_texto IS NULL OR v_texto = '' THEN RETURN false; END IF;

      RETURN EXISTS (
        SELECT 1 FROM alternativas a
        WHERE a.questao_id = p_questao_id
          AND a.correta
          AND lower(trim(a.texto)) = lower(v_texto)
      );

    WHEN 'ordenacao_blocos' THEN
      SELECT count(*)::INT INTO v_total
      FROM alternativas WHERE questao_id = p_questao_id;

      IF v_total = 0 THEN RETURN false; END IF;

      SELECT array_agg(elem::uuid ORDER BY ord)
      INTO v_ids
      FROM jsonb_array_elements_text(coalesce(p_resposta_json->'ordem_ids', '[]'::jsonb))
        WITH ORDINALITY AS t(elem, ord);

      IF v_ids IS NULL OR array_length(v_ids, 1) IS DISTINCT FROM v_total THEN
        RETURN false;
      END IF;

      FOR v_i IN 1..v_total LOOP
        SELECT a.id INTO v_expected
        FROM alternativas a
        WHERE a.questao_id = p_questao_id AND a.ordem = v_i
        LIMIT 1;

        IF v_expected IS DISTINCT FROM v_ids[v_i] THEN
          RETURN false;
        END IF;
      END LOOP;

      RETURN true;

    ELSE
      RETURN false;
  END CASE;
END;
$$;

-- Digitar: mesmo tempo base da lacuna (25s); ordenação continua 32s.
CREATE OR REPLACE FUNCTION public.arena_tempo_max_seg(
  p_dificuldade text,
  p_tipo text DEFAULT NULL::text
)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_tipo = 'ordenacao_blocos' THEN 32
    WHEN p_dificuldade = 'avancado' THEN 30
    ELSE 25
  END;
$$;
