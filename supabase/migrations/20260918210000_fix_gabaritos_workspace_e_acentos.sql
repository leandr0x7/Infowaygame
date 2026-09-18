-- Varredura de gabaritos: UUIDs do Workspace Hebert pulharam de questão
-- (014 ficou sem alternativa correta; 015 ganhou dois "Verdadeiro"; 029 perdeu
-- uma opção; 030 ficou com Google Docs duplicado). VF 040 tem 4 opções Certo/Errado.
-- Digitada/lacuna no servidor só fazia lower(trim); o app também tira acento.

UPDATE public.alternativas
SET
  questao_id = 'c9c9c9c9-0000-4000-8000-000000000014',
  texto = 'Compartilhar o arquivo apenas com os usuários autorizados.',
  correta = true,
  ordem = 1
WHERE id = 'd2d2d2d2-0000-4000-8000-000000000046';

UPDATE public.alternativas
SET
  questao_id = 'c9c9c9c9-0000-4000-8000-000000000029',
  texto = 'Somente se o evento for público.',
  correta = false,
  ordem = 2
WHERE id = 'd2d2d2d2-0000-4000-8000-000000000101';

UPDATE public.questoes
SET tipo = 'multipla_escolha'
WHERE id = 'c9c9c9c9-0000-4000-8000-000000000040'
  AND tipo = 'verdadeiro_falso';

CREATE UNIQUE INDEX IF NOT EXISTS alternativas_questao_ordem_uidx
  ON public.alternativas (questao_id, ordem);

CREATE UNIQUE INDEX IF NOT EXISTS variante_alternativas_variante_ordem_uidx
  ON public.variante_alternativas (variante_id, ordem);

CREATE OR REPLACE FUNCTION public.normalizar_texto_resposta(p_texto text)
RETURNS text
LANGUAGE sql
IMMUTABLE
STRICT
SET search_path = public
AS $$
  SELECT translate(
    lower(trim(both FROM p_texto)),
    'áàâãäéèêëíìîïóòôõöúùûüçñýÿÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑÝŸ',
    'aaaaaeeeeiiiiooooouuuucnyyaaaaaeeeeiiiiooooouuuucnyy'
  );
$$;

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
      v_texto := public.normalizar_texto_resposta(coalesce(
        p_resposta_json->>'texto',
        (SELECT a.texto FROM alternativas a
         WHERE a.id = p_alternativa_id AND a.questao_id = p_questao_id)
      ));
      IF v_texto IS NULL OR v_texto = '' THEN RETURN false; END IF;

      RETURN EXISTS (
        SELECT 1 FROM alternativas a
        WHERE a.questao_id = p_questao_id
          AND a.correta
          AND public.normalizar_texto_resposta(a.texto) = v_texto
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
