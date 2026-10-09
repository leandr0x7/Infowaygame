-- 1) Resposta digitada/lacuna: o servidor passa a tratar como o app (celulares diferentes
--    mandavam espaço invisível, hífen "especial", aspas curvas, acento decomposto ou ponto final
--    e o servidor errava a mesma resposta que o app aceitava).
CREATE OR REPLACE FUNCTION public.normalizar_texto_resposta(p_texto text)
RETURNS text
LANGUAGE sql
IMMUTABLE STRICT
SET search_path TO 'public'
AS $f$
  SELECT CASE WHEN regexp_replace(s, '[.,;:!?]+$', '') = '' THEN s ELSE regexp_replace(s, '[.,;:!?]+$', '') END
  FROM (
    SELECT btrim(regexp_replace(
      translate(
        lower(regexp_replace(normalize(p_texto, NFD), '[̀-ͯ]', '', 'g')),
        -- espaços especiais, hifens/travessões, aspas curvas e caracteres de largura zero
        E'     　‐‑‒–—−‘’“”​‌‍⁠﻿',
        repeat(' ', 6) || repeat('-', 6) || chr(39) || chr(39) || chr(34) || chr(34)
      ),
      '\s+', ' ', 'g')) AS s
  ) t
$f$;

-- 2) "Marque todas as corretas." em enunciados que pedem as INCORRETAS / NÃO … confundia o aluno
UPDATE public.questoes
SET enunciado = regexp_replace(enunciado, 'Marque todas as corretas\.\s*$', 'Marque todas as que atendem ao enunciado.')
WHERE tipo::text = 'multipla_selecao'
  AND enunciado ~* '(INCORRET|\mNÃO\M|ERRAD)'
  AND enunciado ~ 'Marque todas as corretas\.\s*$';

-- 3) Ordenação sem sequência real ("IBM → PC 5150 → Lançamento em 1981")
DO $$
DECLARE v_id uuid := 'e8e8e8e8-0000-4000-8000-000000200793';
BEGIN
  DELETE FROM dinamica_questoes WHERE questao_id = v_id;
  DELETE FROM sala_custom_questoes WHERE questao_id = v_id;
  DELETE FROM campeonato_confronto_questoes WHERE questao_id = v_id;
  DELETE FROM questoes WHERE id = v_id AND enunciado ILIKE '%marco histórico da IBM%';
END $$;

-- 4) Lacuna com palavra escolhida da lista vale pelo id: "F5" não era aceito como "Shift + F5"
--    só por causa da comparação aproximada de atalhos (aplicado também via migration separada)
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.questao_resposta_correta(uuid,uuid,jsonb)'::regprocedure);
  IF position('v_escolhida' IN d) > 0 THEN RETURN; END IF;
  antes := d;
  d := replace(d, E'  v_gabarito UUID[];\nBEGIN', E'  v_gabarito UUID[];\n  v_escolhida BOOLEAN;\nBEGIN');
  IF d = antes THEN RAISE EXCEPTION 'declare mudou'; END IF;
  antes := d;
  d := replace(d, E'    WHEN ''complete_lacuna'', ''resposta_digitada'' THEN\n',
    E'    WHEN ''complete_lacuna'', ''resposta_digitada'' THEN\n      IF p_alternativa_id IS NOT NULL AND v_tipo::text = ''complete_lacuna'' THEN\n        SELECT a.correta INTO v_escolhida FROM alternativas a\n        WHERE a.id = p_alternativa_id AND a.questao_id = p_questao_id\n          AND (p_resposta_json->>''texto'' IS NULL\n               OR public.normalizar_texto_resposta(a.texto) = public.normalizar_texto_resposta(p_resposta_json->>''texto''));\n        IF FOUND THEN RETURN v_escolhida; END IF;\n      END IF;\n');
  IF d = antes THEN RAISE EXCEPTION 'when mudou'; END IF;
  EXECUTE d;
END $$;
