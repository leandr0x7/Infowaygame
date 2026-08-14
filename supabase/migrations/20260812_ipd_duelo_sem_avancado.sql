-- 1) Remove questões Turing / Ada / Python-Java-Assembly do IPD
-- 2) Corrige exclusão de redes no pool Arena/Duelo (pós-reorg: quizzes 500–504)
-- 3) Exclui do Duelo/Treino também armazenamento técnico (M3) e textos de manutenção/redes/prog

-- 1) Remove questões Turing / Ada / Python-Java-Assembly do IPD
-- 2) Corrige exclusão de redes no pool Arena/Duelo (pós-reorg: quizzes 500–504)
-- 3) Exclui do Duelo/Treino também armazenamento técnico (M3) e textos de manutenção/redes/prog

-- ── Cleanup: perguntas de programação / história (Rayane + texto) ─────────────
WITH kill AS (
  SELECT q.id
  FROM questoes q
  WHERE coalesce(q.trilha_slug, '') = 'ipd'
    AND (
      q.id IN (
        'e8e8e8e8-0000-4000-8000-000000200021'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200022'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200023'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200041'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200042'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200043'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200051'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200052'::uuid,
        'e8e8e8e8-0000-4000-8000-000000200053'::uuid,
        'a5a5a5a5-0000-4000-8000-000000000025'::uuid
      )
      OR q.enunciado ~* 'Alan Turing|máquina de Turing|Ada Lovelace|linguagens? de programa[cç][aã]o|\\bAssembly\\b|\\bPython\\b|\\bJava\\b|C\\+\\+'
      OR q.enunciado ~* 'primeira pessoa a programar|profissional da área de TI é responsável por criar programas'
    )
),
d1 AS (
  DELETE FROM duelo_questoes WHERE questao_id IN (SELECT id FROM kill) RETURNING 1
),
d2 AS (
  DELETE FROM arena_questoes_partida WHERE questao_id IN (SELECT id FROM kill) RETURNING 1
),
d2b AS (
  DELETE FROM sala_custom_questoes WHERE questao_id IN (SELECT id FROM kill) RETURNING 1
),
d3 AS (
  DELETE FROM alternativas WHERE questao_id IN (SELECT id FROM kill) RETURNING 1
)
DELETE FROM questoes WHERE id IN (SELECT id FROM kill);

-- Desativa lições Turing / Ada (não aparecem no Aprender)
UPDATE licoes
SET ativo = false
WHERE id IN (
  'a3a3a3a3-0000-4000-8000-000000000002'::uuid,
  'a3a3a3a3-0000-4000-8000-000000000003'::uuid
)
OR titulo ILIKE '%Turing%'
OR titulo ILIKE '%Ada Lovelace%';

-- ── Redes: IDs corretos pós-reorg (500–504). Mantém legado 212–216 se ainda forem redes. ──
CREATE OR REPLACE FUNCTION public.arena_quiz_ids_redes()
RETURNS uuid[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(array_agg(DISTINCT q.id), ARRAY[]::uuid[])
  FROM quizzes q
  JOIN licoes l ON l.id = q.licao_id
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE t.slug = 'ipd'
    AND (
      m.titulo ILIKE '%Rede%'
      OR l.titulo ILIKE '%Internet%'
      OR l.titulo ILIKE '%DNS%'
      OR l.titulo ILIKE '%Wi-Fi%'
      OR l.titulo ILIKE '%Modem%'
      OR l.titulo ILIKE '%roteador%'
      OR q.id IN (
        'a4a4a4a4-0000-4000-8000-000000000500'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000501'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000502'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000503'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000504'::uuid
      )
    );
$$;

-- Quizzes IPD que NÃO devem ir para Duelo/Treino (redes + armazenamento técnico + lições hist/prog)
CREATE OR REPLACE FUNCTION public.arena_quiz_ids_fora_duelo()
RETURNS uuid[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(array_agg(DISTINCT q.id), ARRAY[]::uuid[])
  FROM quizzes q
  JOIN licoes l ON l.id = q.licao_id
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE t.slug = 'ipd'
    AND (
      m.titulo ILIKE '%Rede%'
      OR m.titulo ILIKE '%Armazenamento%'
      OR l.titulo ILIKE '%Turing%'
      OR l.titulo ILIKE '%Ada%'
      OR l.titulo ILIKE '%linguagens%'
      OR l.titulo ILIKE '%Internet%'
      OR l.titulo ILIKE '%DNS%'
      OR l.titulo ILIKE '%Wi-Fi%'
      OR l.titulo ILIKE '%Modem%'
      OR l.titulo ILIKE '%Memória vs%'
      OR l.titulo ILIKE '%HD vs SSD%'
      OR l.titulo ILIKE '%Compressão%'
      OR l.titulo ILIKE '%Sistemas de arquivos%'
      OR l.titulo ILIKE '%Desafio de armazenamento%'
      OR l.titulo ILIKE '%Desafio de redes%'
      OR q.id = ANY (arena_quiz_ids_redes())
      OR q.id IN (
        -- Armazenamento (pós-reorg M3)
        'a4a4a4a4-0000-4000-8000-000000000212'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000213'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000214'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000215'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000216'::uuid,
        -- Redes (pós-reorg M4)
        'a4a4a4a4-0000-4000-8000-000000000500'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000501'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000502'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000503'::uuid,
        'a4a4a4a4-0000-4000-8000-000000000504'::uuid
      )
    );
$$;

-- Texto residual (questões misturadas em quizzes básicos após reorg)
CREATE OR REPLACE FUNCTION public.arena_enunciado_ipd_avancado(p_enunciado text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT coalesce(p_enunciado, '') ~* (
    'IPv[46]|\\bDNS\\b|Wi-?Fi|roteador|\\bmodem\\b|RJ45|\\bNAT\\b|Ethernet|'
    'fibra [oó]ptica|2,?4\\s*GHz|5\\s*GHz|IP privado|IP p[uú]blico|'
    'NVMe|\\bPCIe\\b|\\bSATA\\b|FAT32|\\bNTFS\\b|exFAT|formatar um pen|'
    'trocar a RAM|barramento|mem[oó]ria cache|'
    'Alan Turing|Ada Lovelace|\\bAssembly\\b|\\bPython\\b|linguagens? de programa'
  );
$$;

DROP FUNCTION IF EXISTS public.arena_questoes_por_trilha(text, integer);
DROP FUNCTION IF EXISTS public.arena_questoes_por_trilha(text, integer, text);

CREATE OR REPLACE FUNCTION public.arena_questoes_por_trilha(
  p_trilha_slug TEXT,
  p_limit INT DEFAULT 8,
  p_dificuldade TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
       FROM alternativas a WHERE a.questao_id = q.id),
      '[]'::jsonb
    ) AS alternativas
  FROM questoes q
  WHERE coalesce(q.trilha_slug, '') = p_trilha_slug
    AND q.tipo::text = ANY(arena_tipos_questao())
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.quiz_id <> ALL (arena_quiz_ids_fora_duelo())
    AND NOT (
      p_trilha_slug = 'ipd'
      AND arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

-- Treino/Competição base: fora redes + fora armazenamento/prog (redes só via iniciar_arena_competitiva)
CREATE OR REPLACE FUNCTION public.arena_questoes(
  p_dificuldade TEXT DEFAULT NULL,
  p_limit INT DEFAULT 10,
  p_incluir_avancada BOOLEAN DEFAULT false
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
       FROM alternativas a WHERE a.questao_id = q.id),
      '[]'::jsonb
    ) AS alternativas
  FROM questoes q
  WHERE q.tipo::text = ANY(arena_tipos_questao())
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (
      p_incluir_avancada
      OR coalesce(q.trilha_slug, '') <> 'informatica_avancada'
    )
    AND q.quiz_id <> ALL (arena_quiz_ids_fora_duelo())
    AND NOT (
      coalesce(q.trilha_slug, '') = 'ipd'
      AND arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;
