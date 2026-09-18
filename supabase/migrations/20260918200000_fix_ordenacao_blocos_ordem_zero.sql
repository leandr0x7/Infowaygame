-- Ordenação: o gabarito no banco às vezes começa em 0 (Hebert Windows etc.).
-- questao_resposta_correta exigia ordem = 1,2,3,4 — a sequência certa dava erro.
-- Passa a comparar os IDs na ordem crescente de `alternativas.ordem` (igual ao app).

CREATE OR REPLACE FUNCTION public.questao_resposta_correta(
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
      SELECT coalesce(array_agg(a.id ORDER BY a.ordem, a.id), ARRAY[]::uuid[])
      INTO v_gabarito
      FROM alternativas a
      WHERE a.questao_id = p_questao_id;

      IF array_length(v_gabarito, 1) IS NULL THEN RETURN false; END IF;

      SELECT array_agg(elem::uuid ORDER BY ord)
      INTO v_ids
      FROM jsonb_array_elements_text(coalesce(p_resposta_json->'ordem_ids', '[]'::jsonb))
        WITH ORDINALITY AS t(elem, ord);

      IF v_ids IS NULL THEN RETURN false; END IF;
      IF array_length(v_ids, 1) IS DISTINCT FROM array_length(v_gabarito, 1) THEN
        RETURN false;
      END IF;

      RETURN v_ids = v_gabarito;

    WHEN 'multipla_selecao' THEN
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

GRANT EXECUTE ON FUNCTION public.questao_resposta_correta(UUID, UUID, JSONB) TO authenticated;
