-- Negrito no Word PT-BR: Ctrl+N (e também Ctrl+B). Digitada aceita
-- "Control N", "Ctrl+N", "Ctrl N" etc.

CREATE OR REPLACE FUNCTION public.normalizar_atalho_resposta(p_texto text)
RETURNS text
LANGUAGE sql
IMMUTABLE
STRICT
SET search_path = public
AS $$
  SELECT regexp_replace(
    regexp_replace(
      regexp_replace(
        public.normalizar_texto_resposta(p_texto),
        '\mcontrole\M',
        'ctrl',
        'g'
      ),
      '\mcontrol\M',
      'ctrl',
      'g'
    ),
    '[\s+\-_]+',
    '',
    'g'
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
  v_atalho TEXT;
  v_letra TEXT;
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
      v_atalho := public.normalizar_atalho_resposta(v_texto);
      v_letra := public.chave_letra_atalho(v_texto);

      RETURN EXISTS (
        SELECT 1 FROM alternativas a
        WHERE a.questao_id = p_questao_id
          AND a.correta
          AND (
            public.normalizar_texto_resposta(a.texto) = v_texto
            OR public.normalizar_atalho_resposta(a.texto) = v_atalho
            OR (
              v_letra <> ''
              AND public.chave_letra_atalho(a.texto) = v_letra
              AND (
                v_atalho <> v_letra
                OR public.normalizar_atalho_resposta(a.texto)
                  <> public.chave_letra_atalho(a.texto)
              )
            )
          )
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

CREATE OR REPLACE FUNCTION public.chave_letra_atalho(p_texto text)
RETURNS text
LANGUAGE sql
IMMUTABLE
STRICT
SET search_path = public
AS $$
  SELECT regexp_replace(
    public.normalizar_atalho_resposta(p_texto),
    '^(ctrl|alt|shift)+',
    ''
  );
$$;

GRANT EXECUTE ON FUNCTION public.normalizar_atalho_resposta(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.chave_letra_atalho(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.questao_resposta_correta(UUID, UUID, JSONB) TO authenticated;

-- Múltipla: Ctrl+N também é negrito (Word PT-BR).
UPDATE public.alternativas
SET texto = 'Ctrl + B', correta = true
WHERE id = 'a163496a-dff1-4d74-a7ce-b4f6e0b09a67';

UPDATE public.alternativas
SET correta = true
WHERE id = 'd6f36280-6401-49ec-90f7-6b2fd8c64a1b';

UPDATE public.alternativas
SET texto = 'Ctrl + N', correta = true
WHERE id = 'f065472e-dbb0-419a-8ce6-46e84f440b9c';

INSERT INTO public.alternativas (id, questao_id, texto, correta, ordem)
VALUES
  ('a1111111-0000-4000-8000-000000200172', 'e8e8e8e8-0000-4000-8000-000000200172', 'N', true, 1),
  ('a1111111-0000-4000-8000-000000200182', 'e8e8e8e8-0000-4000-8000-000000200182', 'N', true, 1)
ON CONFLICT DO NOTHING;

INSERT INTO public.alternativas (id, questao_id, texto, correta, ordem)
VALUES
  ('a1111111-0000-4000-8000-000000200173', 'e8e8e8e8-0000-4000-8000-000000200173', 'Ctrl+N', true, 3),
  ('a1111111-0000-4000-8000-000000200174', 'e8e8e8e8-0000-4000-8000-000000200173', 'N', true, 4),
  ('a1111111-0000-4000-8000-000000200175', 'e8e8e8e8-0000-4000-8000-000000200173', 'Control N', true, 5),
  ('a1111111-0000-4000-8000-000000200183', 'e8e8e8e8-0000-4000-8000-000000200183', 'Ctrl+N', true, 3),
  ('a1111111-0000-4000-8000-000000200184', 'e8e8e8e8-0000-4000-8000-000000200183', 'N', true, 4),
  ('a1111111-0000-4000-8000-000000200185', 'e8e8e8e8-0000-4000-8000-000000200183', 'Control N', true, 5)
ON CONFLICT DO NOTHING;

UPDATE public.questoes
SET explicacao = 'No Word em português, Ctrl+N (Negrito) e Ctrl+B (Bold) aplicam negrito. Vale Control N, Ctrl+N, Ctrl + B…'
WHERE id IN (
  'e8e8e8e8-0000-4000-8000-000000200171',
  'e8e8e8e8-0000-4000-8000-000000200172',
  'e8e8e8e8-0000-4000-8000-000000200173',
  'e8e8e8e8-0000-4000-8000-000000200181',
  'e8e8e8e8-0000-4000-8000-000000200182',
  'e8e8e8e8-0000-4000-8000-000000200183',
  'a5a5a5a5-0000-4000-8000-000000000112'
);
