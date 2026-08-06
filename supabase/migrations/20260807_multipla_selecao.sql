-- Modalidade checkbox: aluno marca 2+ alternativas corretas e confirma.

ALTER TYPE questao_tipo ADD VALUE IF NOT EXISTS 'multipla_selecao';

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
    'resposta_digitada',
    'multipla_selecao'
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
  v_gabarito UUID[];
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

    WHEN 'multipla_selecao' THEN
      -- Gabarito: conjunto exato das alternativas com correta = true
      SELECT coalesce(array_agg(a.id ORDER BY a.id), ARRAY[]::uuid[])
      INTO v_gabarito
      FROM alternativas a
      WHERE a.questao_id = p_questao_id AND a.correta;

      IF array_length(v_gabarito, 1) IS NULL OR array_length(v_gabarito, 1) < 2 THEN
        RETURN false;
      END IF;

      SELECT coalesce(array_agg(elem::uuid ORDER BY elem::uuid), ARRAY[]::uuid[])
      INTO v_ids
      FROM jsonb_array_elements_text(
        coalesce(
          p_resposta_json->'alternativa_ids',
          '[]'::jsonb
        )
      ) AS t(elem);

      IF v_ids IS NULL THEN RETURN false; END IF;
      IF array_length(v_ids, 1) IS DISTINCT FROM array_length(v_gabarito, 1) THEN
        RETURN false;
      END IF;

      RETURN v_ids = v_gabarito;

    ELSE
      RETURN false;
  END CASE;
END;
$$;

-- Checkbox: tempo um pouco maior (precisa marcar várias e confirmar).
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
    WHEN p_tipo = 'multipla_selecao' THEN 32
    WHEN p_dificuldade = 'avancado' THEN 30
    ELSE 25
  END;
$$;
