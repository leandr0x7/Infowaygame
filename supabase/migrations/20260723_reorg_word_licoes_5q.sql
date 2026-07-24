-- Reorganiza trilha Word: 145 questões ativas → 29 lições × 5 (INFO_ARCH §6).
-- Não apaga questões; reatribui quiz_id/ordem. Práticas Simulador (ativo=false) intactas.
-- Arena/Duelo/Treino continuam usando trilha_slug='word' (~149 questões totais).

BEGIN;

-- 1) Módulos
UPDATE modulos SET
  titulo = '1. Interface e Primeiros Passos',
  subtitulo = 'Conhecer o Word, criar documentos e formatar texto',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000009'
  AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000004';

UPDATE modulos SET
  titulo = '2. Layout e Estrutura',
  subtitulo = 'Página, cabeçalhos, colunas, imagens e tabelas',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000010'
  AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000004';

UPDATE modulos SET
  titulo = '3. Recursos Avançados e ABNT',
  subtitulo = 'Modelos, revisão, referências e desafio final',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000011'
  AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000004';

-- 2) Snapshot da ordem atual das 145 Qs ativas (antes de mover lições)
CREATE TEMP TABLE word_q_order AS
SELECT
  qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas t ON t.id = m.trilha_id AND t.slug = 'word'
WHERE qs.trilha_slug = 'word';

-- 3) Catálogo das 29 lições (idx 0..28)
CREATE TEMP TABLE word_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
);

INSERT INTO word_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0,  'a3a3a3a3-0000-4000-8000-000000000021', 'a4a4a4a4-0000-4000-8000-000000000021', 'a2a2a2a2-0000-4000-8000-000000000009', 'Conhecendo o Word', 'lesson', 0, 20, 5),
  (1,  'a3a3a3a3-0000-4000-8000-000000000022', 'a4a4a4a4-0000-4000-8000-000000000022', 'a2a2a2a2-0000-4000-8000-000000000009', 'Zoom, texto de teste e LibreOffice', 'lesson', 1, 20, 5),
  (2,  'a3a3a3a3-0000-4000-8000-000000000023', 'a4a4a4a4-0000-4000-8000-000000000023', 'a2a2a2a2-0000-4000-8000-000000000009', 'Novo documento e usos', 'lesson', 2, 20, 5),
  (3,  'a3a3a3a3-0000-4000-8000-000000000024', 'a4a4a4a4-0000-4000-8000-000000000024', 'a2a2a2a2-0000-4000-8000-000000000009', 'Popularidade e extensão .docx', 'lesson', 3, 20, 5),
  (4,  'a3a3a3a3-0000-4000-8000-000000000025', 'a4a4a4a4-0000-4000-8000-000000000025', 'a2a2a2a2-0000-4000-8000-000000000009', 'Extensão .docx e formatação básica', 'lesson', 4, 20, 5),
  (5,  'a3a3a3a3-0000-4000-8000-000000000026', 'a4a4a4a4-0000-4000-8000-000000000026', 'a2a2a2a2-0000-4000-8000-000000000009', 'Itálico, seleção e maiúsculas', 'lesson', 5, 20, 5),
  (6,  'a3a3a3a3-0000-4000-8000-000000000027', 'a4a4a4a4-0000-4000-8000-000000000027', 'a2a2a2a2-0000-4000-8000-000000000009', 'Limpar formatação e negrito', 'lesson', 6, 20, 5),
  (7,  'a3a3a3a3-0000-4000-8000-000000000400', 'a4a4a4a4-0000-4000-8000-000000000400', 'a2a2a2a2-0000-4000-8000-000000000009', 'Atalhos de negrito e realce', 'lesson', 7, 20, 5),
  (8,  'a3a3a3a3-0000-4000-8000-000000000401', 'a4a4a4a4-0000-4000-8000-000000000401', 'a2a2a2a2-0000-4000-8000-000000000009', 'Realce e marcas de parágrafo', 'lesson', 8, 20, 5),
  (9,  'a3a3a3a3-0000-4000-8000-000000000402', 'a4a4a4a4-0000-4000-8000-000000000402', 'a2a2a2a2-0000-4000-8000-000000000009', 'Tab, recuo e kerning', 'lesson', 9, 20, 5),
  (10, 'a3a3a3a3-0000-4000-8000-000000000403', 'a4a4a4a4-0000-4000-8000-000000000403', 'a2a2a2a2-0000-4000-8000-000000000010', 'Kerning, página e margens', 'lesson', 0, 20, 5),
  (11, 'a3a3a3a3-0000-4000-8000-000000000404', 'a4a4a4a4-0000-4000-8000-000000000404', 'a2a2a2a2-0000-4000-8000-000000000010', 'Impressão, cor da página e guias', 'lesson', 1, 20, 5),
  (12, 'a3a3a3a3-0000-4000-8000-000000000405', 'a4a4a4a4-0000-4000-8000-000000000405', 'a2a2a2a2-0000-4000-8000-000000000010', 'Guias e quebra de página', 'lesson', 2, 20, 5),
  (13, 'a3a3a3a3-0000-4000-8000-000000000406', 'a4a4a4a4-0000-4000-8000-000000000406', 'a2a2a2a2-0000-4000-8000-000000000010', 'Cabeçalho na capa e vincular', 'lesson', 3, 20, 5),
  (14, 'a3a3a3a3-0000-4000-8000-000000000407', 'a4a4a4a4-0000-4000-8000-000000000407', 'a2a2a2a2-0000-4000-8000-000000000010', 'Seções, colunas e capitular', 'lesson', 4, 20, 5),
  (15, 'a3a3a3a3-0000-4000-8000-000000000408', 'a4a4a4a4-0000-4000-8000-000000000408', 'a2a2a2a2-0000-4000-8000-000000000010', 'Bordas, clipboard e imagens', 'lesson', 5, 20, 5),
  (16, 'a3a3a3a3-0000-4000-8000-000000000409', 'a4a4a4a4-0000-4000-8000-000000000409', 'a2a2a2a2-0000-4000-8000-000000000010', 'Imagens e células de tabela', 'lesson', 6, 20, 5),
  (17, 'a3a3a3a3-0000-4000-8000-000000000410', 'a4a4a4a4-0000-4000-8000-000000000410', 'a2a2a2a2-0000-4000-8000-000000000010', 'Tabelas e gráficos', 'lesson', 7, 20, 5),
  (18, 'a3a3a3a3-0000-4000-8000-000000000411', 'a4a4a4a4-0000-4000-8000-000000000411', 'a2a2a2a2-0000-4000-8000-000000000010', 'Modelos, currículo e ABNT', 'lesson', 8, 20, 5),
  (19, 'a3a3a3a3-0000-4000-8000-000000000412', 'a4a4a4a4-0000-4000-8000-000000000412', 'a2a2a2a2-0000-4000-8000-000000000010', 'Proteger e localizar/substituir', 'lesson', 9, 20, 5),
  (20, 'a3a3a3a3-0000-4000-8000-000000000413', 'a4a4a4a4-0000-4000-8000-000000000413', 'a2a2a2a2-0000-4000-8000-000000000011', 'Controlar alterações e senha', 'lesson', 0, 20, 5),
  (21, 'a3a3a3a3-0000-4000-8000-000000000414', 'a4a4a4a4-0000-4000-8000-000000000414', 'a2a2a2a2-0000-4000-8000-000000000011', 'Sumário e inspecionar documento', 'lesson', 1, 20, 5),
  (22, 'a3a3a3a3-0000-4000-8000-000000000415', 'a4a4a4a4-0000-4000-8000-000000000415', 'a2a2a2a2-0000-4000-8000-000000000011', 'Propriedades e ortografia', 'lesson', 2, 20, 5),
  (23, 'a3a3a3a3-0000-4000-8000-000000000416', 'a4a4a4a4-0000-4000-8000-000000000416', 'a2a2a2a2-0000-4000-8000-000000000011', 'Referências cruzadas', 'lesson', 3, 20, 5),
  (24, 'a3a3a3a3-0000-4000-8000-000000000417', 'a4a4a4a4-0000-4000-8000-000000000417', 'a2a2a2a2-0000-4000-8000-000000000011', 'Navegação e aceitar alterações', 'lesson', 4, 20, 5),
  (25, 'a3a3a3a3-0000-4000-8000-000000000418', 'a4a4a4a4-0000-4000-8000-000000000418', 'a2a2a2a2-0000-4000-8000-000000000011', 'Comparar documentos e ortografia', 'lesson', 5, 20, 5),
  (26, 'a3a3a3a3-0000-4000-8000-000000000419', 'a4a4a4a4-0000-4000-8000-000000000419', 'a2a2a2a2-0000-4000-8000-000000000011', 'Modo protegido e atualizar campos', 'lesson', 6, 20, 5),
  (27, 'a3a3a3a3-0000-4000-8000-000000000420', 'a4a4a4a4-0000-4000-8000-000000000420', 'a2a2a2a2-0000-4000-8000-000000000011', 'Campos dinâmicos e revisão final', 'lesson', 7, 20, 5),
  (28, 'a3a3a3a3-0000-4000-8000-000000000421', 'a4a4a4a4-0000-4000-8000-000000000421', 'a2a2a2a2-0000-4000-8000-000000000011', 'Desafio Final: Word e ABNT', 'boss', 8, 40, 8);

-- 4) Upsert lições e quizzes
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📝'
FROM word_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM word_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- 5) Reatribui questões: fatia de 5 na ordem snapshot
UPDATE questoes qs
SET
  quiz_id = p.quiz_id,
  ordem = (o.rn % 5)
FROM word_q_order o
JOIN word_lesson_plan p ON p.idx = (o.rn / 5)
WHERE qs.id = o.questao_id;

-- 6) Progresso: novas lições locked
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas t ON t.id = old_m.trilha_id AND t.slug = 'word'
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = t.id
WHERE l.ativo = true
  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-0000000004%'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

-- 7) Desbloqueia próxima após completed mais avançada
WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id AND t.slug = 'word'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000004'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- 8) Simuladores Word permanecem inativos
UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (
    SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000004'
  );

COMMIT;
