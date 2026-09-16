-- Reorganiza 6 trilhas Fase 1 (exceto word): lições ativas com exatamente 5 questões.
-- Não apaga questões; reatribui quiz_id/ordem. Simuladores Prática Simulador% intactos.
-- Remainders → lições inativas 'Reserva (reorg 5q)' (Arena/Duelo via trilha_slug).
-- Windows: pratica_windows da lição Prática Menu/Desktop ficam inativas (não entram no 5q).

BEGIN;

ALTER TABLE licoes
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;

-- ========== IPD → 21×5 (+1 reserva) ==========

UPDATE modulos SET
  titulo = '1. Fundamentos do Computador',
  subtitulo = 'Informática, história, hardware, software e bits',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000001' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000001';

UPDATE modulos SET
  titulo = '2. Por Dentro do PC',
  subtitulo = 'Componentes, periféricos e teclado',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000002' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000001';

UPDATE modulos SET
  titulo = '3. Armazenamento e Arquivos',
  subtitulo = 'Memória, HD, SSD, compressão e sistemas de arquivos',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000103' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000001';

UPDATE modulos SET
  titulo = '4. Introdução a Redes e Internet',
  subtitulo = 'IP, modem, Wi-Fi, DNS e desafio final',
  ordem = 3
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000104' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000001';

CREATE TEMP TABLE ipd_q_order ON COMMIT DROP AS
SELECT qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'ipd'
WHERE qs.trilha_slug = 'ipd'
  AND qs.tipo::text <> 'pratica_windows'
;

CREATE TEMP TABLE ipd_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
) ON COMMIT DROP;

INSERT INTO ipd_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0, 'a3a3a3a3-0000-4000-8000-000000000001', 'a4a4a4a4-0000-4000-8000-000000000001', 'a2a2a2a2-0000-4000-8000-000000000001', 'O que é Informática?', 'lesson', 0, 20, 5),
  (1, 'a3a3a3a3-0000-4000-8000-000000000002', 'a4a4a4a4-0000-4000-8000-000000000002', 'a2a2a2a2-0000-4000-8000-000000000001', 'Turing e a máquina histórica', 'lesson', 1, 20, 5),
  (2, 'a3a3a3a3-0000-4000-8000-000000000003', 'a4a4a4a4-0000-4000-8000-000000000003', 'a2a2a2a2-0000-4000-8000-000000000001', 'Ada Lovelace e linguagens', 'lesson', 2, 20, 5),
  (3, 'a3a3a3a3-0000-4000-8000-000000000004', 'a4a4a4a4-0000-4000-8000-000000000004', 'a2a2a2a2-0000-4000-8000-000000000001', 'IBM PC e hardware vs software', 'lesson', 3, 20, 5),
  (4, 'a3a3a3a3-0000-4000-8000-000000000005', 'a4a4a4a4-0000-4000-8000-000000000005', 'a2a2a2a2-0000-4000-8000-000000000001', 'Software, teclado e bits', 'lesson', 4, 20, 5),
  (5, 'a3a3a3a3-0000-4000-8000-000000000006', 'a4a4a4a4-0000-4000-8000-000000000006', 'a2a2a2a2-0000-4000-8000-000000000001', 'Bytes, estabilizador e nobreak', 'lesson', 5, 20, 5),
  (6, 'a3a3a3a3-0000-4000-8000-000000000207', 'a4a4a4a4-0000-4000-8000-000000000207', 'a2a2a2a2-0000-4000-8000-000000000001', 'CPU, RAM e placa-mãe', 'lesson', 6, 20, 5),
  (7, 'a3a3a3a3-0000-4000-8000-000000000208', 'a4a4a4a4-0000-4000-8000-000000000208', 'a2a2a2a2-0000-4000-8000-000000000002', 'Periféricos de entrada e saída', 'lesson', 0, 20, 5),
  (8, 'a3a3a3a3-0000-4000-8000-000000000209', 'a4a4a4a4-0000-4000-8000-000000000209', 'a2a2a2a2-0000-4000-8000-000000000002', 'Teclado, mouse e Enter', 'lesson', 1, 20, 5),
  (9, 'a3a3a3a3-0000-4000-8000-000000000210', 'a4a4a4a4-0000-4000-8000-000000000210', 'a2a2a2a2-0000-4000-8000-000000000002', 'Delete e classificação hardware', 'lesson', 2, 20, 5),
  (10, 'a3a3a3a3-0000-4000-8000-000000000211', 'a4a4a4a4-0000-4000-8000-000000000211', 'a2a2a2a2-0000-4000-8000-000000000002', 'Desafio: fundamentos do PC', 'lesson', 3, 20, 5),
  (11, 'a3a3a3a3-0000-4000-8000-000000000212', 'a4a4a4a4-0000-4000-8000-000000000212', 'a2a2a2a2-0000-4000-8000-000000000103', 'Memória vs armazenamento', 'lesson', 0, 20, 5),
  (12, 'a3a3a3a3-0000-4000-8000-000000000213', 'a4a4a4a4-0000-4000-8000-000000000213', 'a2a2a2a2-0000-4000-8000-000000000103', 'HD vs SSD na prática', 'lesson', 1, 20, 5),
  (13, 'a3a3a3a3-0000-4000-8000-000000000214', 'a4a4a4a4-0000-4000-8000-000000000214', 'a2a2a2a2-0000-4000-8000-000000000103', 'Compressão e tamanho de arquivos', 'lesson', 2, 20, 5),
  (14, 'a3a3a3a3-0000-4000-8000-000000000215', 'a4a4a4a4-0000-4000-8000-000000000215', 'a2a2a2a2-0000-4000-8000-000000000103', 'Sistemas de arquivos e pendrives', 'lesson', 3, 20, 5),
  (15, 'a3a3a3a3-0000-4000-8000-000000000216', 'a4a4a4a4-0000-4000-8000-000000000216', 'a2a2a2a2-0000-4000-8000-000000000103', 'BOSS — Desafio de armazenamento', 'boss', 4, 40, 8),
  (16, 'a3a3a3a3-0000-4000-8000-000000000500', 'a4a4a4a4-0000-4000-8000-000000000500', 'a2a2a2a2-0000-4000-8000-000000000104', 'Internet e endereços IP', 'lesson', 0, 20, 5),
  (17, 'a3a3a3a3-0000-4000-8000-000000000501', 'a4a4a4a4-0000-4000-8000-000000000501', 'a2a2a2a2-0000-4000-8000-000000000104', 'Modems, roteadores e cabos', 'lesson', 1, 20, 5),
  (18, 'a3a3a3a3-0000-4000-8000-000000000502', 'a4a4a4a4-0000-4000-8000-000000000502', 'a2a2a2a2-0000-4000-8000-000000000104', 'Wi-Fi 2,4 GHz vs 5 GHz', 'lesson', 2, 20, 5),
  (19, 'a3a3a3a3-0000-4000-8000-000000000503', 'a4a4a4a4-0000-4000-8000-000000000503', 'a2a2a2a2-0000-4000-8000-000000000104', 'Servidores DNS', 'lesson', 3, 20, 5),
  (20, 'a3a3a3a3-0000-4000-8000-000000000504', 'a4a4a4a4-0000-4000-8000-000000000504', 'a2a2a2a2-0000-4000-8000-000000000104', 'BOSS — Desafio de redes', 'boss', 4, 40, 8);

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'
FROM ipd_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM ipd_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
VALUES ('a3a3a3a3-0000-4000-8000-000000000900', 'a2a2a2a2-0000-4000-8000-000000000001', 'Reserva (reorg 5q)', 'lesson'::licao_tipo, 99, false, '📦')
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  ordem = 99,
  ativo = false;
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES ('a4a4a4a4-0000-4000-8000-000000000900', 'a3a3a3a3-0000-4000-8000-000000000900', 0, 1)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id;

-- Reatribui questões: fatias de 5; resto → reserva
UPDATE questoes qs
SET
  quiz_id = CASE
    WHEN o.rn < 105 THEN p.quiz_id
    ELSE 'a4a4a4a4-0000-4000-8000-000000000900'::uuid
  END,
  ordem = CASE
    WHEN o.rn < 105 THEN (o.rn % 5)
    ELSE (o.rn - 105)
  END
FROM ipd_q_order o
LEFT JOIN ipd_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < 105
WHERE qs.id = o.questao_id;

INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'ipd'
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = tr.id
WHERE l.ativo = true
  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-00000000050%'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'ipd'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000001'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- Preserva 1ª lição disponível para quem já tem progresso na trilha
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000001'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'ipd'
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = CASE
  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status
  ELSE progresso_licao.status
END, updated_at = now();

UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000001');

-- ========== WINDOWS → 9×5 (+0 reserva) ==========

UPDATE modulos SET
  titulo = '1. Conhecendo o Windows 11',
  subtitulo = 'Interface, janelas e atalhos',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000003' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000002';

UPDATE modulos SET
  titulo = '2. Arquivos e Configurações',
  subtitulo = 'Explorador, pastas e contas',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000004' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000002';

UPDATE modulos SET
  titulo = '3. Internet, E-mail e Nuvem',
  subtitulo = 'Correio, nuvem e desafio final',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000005' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000002';

CREATE TEMP TABLE windows_q_order ON COMMIT DROP AS
SELECT qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'windows'
WHERE qs.trilha_slug = 'windows'
  AND qs.tipo::text <> 'pratica_windows'
;

CREATE TEMP TABLE windows_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
) ON COMMIT DROP;

INSERT INTO windows_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0, 'a3a3a3a3-0000-4000-8000-000000000007', 'a4a4a4a4-0000-4000-8000-000000000007', 'a2a2a2a2-0000-4000-8000-000000000003', 'Introdução ao Windows 11', 'lesson', 0, 20, 5),
  (1, 'a3a3a3a3-0000-4000-8000-000000000008', 'a4a4a4a4-0000-4000-8000-000000000008', 'a2a2a2a2-0000-4000-8000-000000000003', 'Janelas, barra e área de trabalho', 'lesson', 1, 20, 5),
  (2, 'a3a3a3a3-0000-4000-8000-000000000009', 'a4a4a4a4-0000-4000-8000-000000000009', 'a2a2a2a2-0000-4000-8000-000000000003', 'Atalhos: copiar, colar e explorar', 'lesson', 2, 20, 5),
  (3, 'a3a3a3a3-0000-4000-8000-000000000010', 'a4a4a4a4-0000-4000-8000-000000000010', 'a2a2a2a2-0000-4000-8000-000000000003', 'Atalhos avançados e arquivos', 'lesson', 3, 20, 5),
  (4, 'a3a3a3a3-0000-4000-8000-000000000011', 'a4a4a4a4-0000-4000-8000-000000000011', 'a2a2a2a2-0000-4000-8000-000000000004', 'Pastas, exclusão e Painel', 'lesson', 0, 20, 5),
  (5, 'a3a3a3a3-0000-4000-8000-000000000012', 'a4a4a4a4-0000-4000-8000-000000000012', 'a2a2a2a2-0000-4000-8000-000000000004', 'Contas de usuário e software', 'lesson', 1, 20, 5),
  (6, 'a3a3a3a3-0000-4000-8000-000000000013', 'a4a4a4a4-0000-4000-8000-000000000013', 'a2a2a2a2-0000-4000-8000-000000000005', 'E-mail e anexos', 'lesson', 0, 20, 5),
  (7, 'a3a3a3a3-0000-4000-8000-000000000014', 'a4a4a4a4-0000-4000-8000-000000000014', 'a2a2a2a2-0000-4000-8000-000000000005', 'Nuvem e extensões do Chrome', 'lesson', 1, 20, 5),
  (8, 'a3a3a3a3-0000-4000-8000-000000000530', 'a4a4a4a4-0000-4000-8000-000000000530', 'a2a2a2a2-0000-4000-8000-000000000005', 'Desafio Final: Windows 11', 'boss', 2, 40, 8);

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'
FROM windows_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM windows_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- Reatribui questões: fatias de 5; resto → reserva
UPDATE questoes qs
SET
  quiz_id = CASE
    WHEN o.rn < 45 THEN p.quiz_id
    ELSE qs.quiz_id
  END,
  ordem = CASE
    WHEN o.rn < 45 THEN (o.rn % 5)
    ELSE (o.rn - 45)
  END
FROM windows_q_order o
LEFT JOIN windows_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < 45
WHERE qs.id = o.questao_id;

UPDATE licoes SET ativo = false
WHERE id = 'a3a3a3a3-0000-4000-8000-000000000044';

INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'windows'
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = tr.id
WHERE l.ativo = true
  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-00000000053%'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'windows'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000002'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- Preserva 1ª lição disponível para quem já tem progresso na trilha
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000007'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'windows'
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = CASE
  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status
  ELSE progresso_licao.status
END, updated_at = now();

UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000002');

-- ========== SEGURANCA_INFORMACAO → 8×5 (+3 reserva) ==========

UPDATE modulos SET
  titulo = '1. Inteligência Artificial',
  subtitulo = 'IA no dia a dia e deepfakes',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000006' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000003';

UPDATE modulos SET
  titulo = '2. Redes Sociais e Golpes',
  subtitulo = 'Phishing, urgência e 2FA',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000007' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000003';

UPDATE modulos SET
  titulo = '3. Malware e Proteção',
  subtitulo = 'Malwares, LGPD e desafio final',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000008' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000003';

CREATE TEMP TABLE seguranca_informacao_q_order ON COMMIT DROP AS
SELECT qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'seguranca_informacao'
WHERE qs.trilha_slug = 'seguranca_informacao'
  AND qs.tipo::text <> 'pratica_windows'
;

CREATE TEMP TABLE seguranca_informacao_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
) ON COMMIT DROP;

INSERT INTO seguranca_informacao_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0, 'a3a3a3a3-0000-4000-8000-000000000015', 'a4a4a4a4-0000-4000-8000-000000000015', 'a2a2a2a2-0000-4000-8000-000000000006', 'O que é Inteligência Artificial?', 'lesson', 0, 20, 5),
  (1, 'a3a3a3a3-0000-4000-8000-000000000016', 'a4a4a4a4-0000-4000-8000-000000000016', 'a2a2a2a2-0000-4000-8000-000000000006', 'Cuidados com IA e deepfakes', 'lesson', 1, 20, 5),
  (2, 'a3a3a3a3-0000-4000-8000-000000000017', 'a4a4a4a4-0000-4000-8000-000000000017', 'a2a2a2a2-0000-4000-8000-000000000006', 'Engenharia social e phishing', 'lesson', 2, 20, 5),
  (3, 'a3a3a3a3-0000-4000-8000-000000000018', 'a4a4a4a4-0000-4000-8000-000000000018', 'a2a2a2a2-0000-4000-8000-000000000007', 'Golpes e ataques psicológicos', 'lesson', 0, 20, 5),
  (4, 'a3a3a3a3-0000-4000-8000-000000000019', 'a4a4a4a4-0000-4000-8000-000000000019', 'a2a2a2a2-0000-4000-8000-000000000007', '2FA, vazamentos e malware', 'lesson', 1, 20, 5),
  (5, 'a3a3a3a3-0000-4000-8000-000000000020', 'a4a4a4a4-0000-4000-8000-000000000020', 'a2a2a2a2-0000-4000-8000-000000000008', 'Spyware, ransomware e proteção', 'lesson', 0, 20, 5),
  (6, 'a3a3a3a3-0000-4000-8000-000000000540', 'a4a4a4a4-0000-4000-8000-000000000540', 'a2a2a2a2-0000-4000-8000-000000000008', 'Segurança prática e sequestro', 'lesson', 1, 20, 5),
  (7, 'a3a3a3a3-0000-4000-8000-000000000541', 'a4a4a4a4-0000-4000-8000-000000000541', 'a2a2a2a2-0000-4000-8000-000000000008', 'Desafio Final: Segurança Digital', 'boss', 2, 40, 8);

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'
FROM seguranca_informacao_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM seguranca_informacao_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
VALUES ('a3a3a3a3-0000-4000-8000-000000000901', 'a2a2a2a2-0000-4000-8000-000000000006', 'Reserva (reorg 5q)', 'lesson'::licao_tipo, 99, false, '📦')
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  ordem = 99,
  ativo = false;
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES ('a4a4a4a4-0000-4000-8000-000000000901', 'a3a3a3a3-0000-4000-8000-000000000901', 0, 1)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id;

-- Reatribui questões: fatias de 5; resto → reserva
UPDATE questoes qs
SET
  quiz_id = CASE
    WHEN o.rn < 40 THEN p.quiz_id
    ELSE 'a4a4a4a4-0000-4000-8000-000000000901'::uuid
  END,
  ordem = CASE
    WHEN o.rn < 40 THEN (o.rn % 5)
    ELSE (o.rn - 40)
  END
FROM seguranca_informacao_q_order o
LEFT JOIN seguranca_informacao_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < 40
WHERE qs.id = o.questao_id;

INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'seguranca_informacao'
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = tr.id
WHERE l.ativo = true
  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-00000000054%'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'seguranca_informacao'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000003'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- Preserva 1ª lição disponível para quem já tem progresso na trilha
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000015'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'seguranca_informacao'
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = CASE
  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status
  ELSE progresso_licao.status
END, updated_at = now();

UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000003');

-- ========== EXCEL → 8×5 (+1 reserva) ==========

UPDATE modulos SET
  titulo = '1. Fundamentos do Excel',
  subtitulo = 'Interface, células e fórmulas básicas',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000012' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000005';

UPDATE modulos SET
  titulo = '2. Funções Essenciais',
  subtitulo = 'SOMA, MÉDIA, MÁXIMO, MÍNIMO e gráficos',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000013' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000005';

UPDATE modulos SET
  titulo = '3. Condicionais e Desafio',
  subtitulo = 'SE, SOMASE, CONT.SE e revisão',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000014' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000005';

CREATE TEMP TABLE excel_q_order ON COMMIT DROP AS
SELECT qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'excel'
WHERE qs.trilha_slug = 'excel'
  AND qs.tipo::text <> 'pratica_windows'
;

CREATE TEMP TABLE excel_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
) ON COMMIT DROP;

INSERT INTO excel_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0, 'a3a3a3a3-0000-4000-8000-000000000028', 'a4a4a4a4-0000-4000-8000-000000000028', 'a2a2a2a2-0000-4000-8000-000000000012', 'Interface e estrutura do Excel', 'lesson', 0, 20, 5),
  (1, 'a3a3a3a3-0000-4000-8000-000000000029', 'a4a4a4a4-0000-4000-8000-000000000029', 'a2a2a2a2-0000-4000-8000-000000000012', 'História do Excel e fórmulas', 'lesson', 1, 20, 5),
  (2, 'a3a3a3a3-0000-4000-8000-000000000030', 'a4a4a4a4-0000-4000-8000-000000000030', 'a2a2a2a2-0000-4000-8000-000000000012', 'Operações e formatação condicional', 'lesson', 2, 20, 5),
  (3, 'a3a3a3a3-0000-4000-8000-000000000031', 'a4a4a4a4-0000-4000-8000-000000000031', 'a2a2a2a2-0000-4000-8000-000000000013', 'SOMA, MÉDIA, MÁXIMO e MÍNIMO', 'lesson', 0, 20, 5),
  (4, 'a3a3a3a3-0000-4000-8000-000000000032', 'a4a4a4a4-0000-4000-8000-000000000032', 'a2a2a2a2-0000-4000-8000-000000000013', 'Criando gráficos', 'lesson', 1, 20, 5),
  (5, 'a3a3a3a3-0000-4000-8000-000000000033', 'a4a4a4a4-0000-4000-8000-000000000033', 'a2a2a2a2-0000-4000-8000-000000000014', 'A função SE', 'lesson', 0, 20, 5),
  (6, 'a3a3a3a3-0000-4000-8000-000000000034', 'a4a4a4a4-0000-4000-8000-000000000034', 'a2a2a2a2-0000-4000-8000-000000000014', 'SOMASE e CONT.SE', 'lesson', 1, 20, 5),
  (7, 'a3a3a3a3-0000-4000-8000-000000000550', 'a4a4a4a4-0000-4000-8000-000000000550', 'a2a2a2a2-0000-4000-8000-000000000014', 'Desafio Final: Excel', 'boss', 2, 40, 8);

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'
FROM excel_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM excel_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
VALUES ('a3a3a3a3-0000-4000-8000-000000000902', 'a2a2a2a2-0000-4000-8000-000000000012', 'Reserva (reorg 5q)', 'lesson'::licao_tipo, 99, false, '📦')
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  ordem = 99,
  ativo = false;
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES ('a4a4a4a4-0000-4000-8000-000000000902', 'a3a3a3a3-0000-4000-8000-000000000902', 0, 1)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id;

-- Reatribui questões: fatias de 5; resto → reserva
UPDATE questoes qs
SET
  quiz_id = CASE
    WHEN o.rn < 40 THEN p.quiz_id
    ELSE 'a4a4a4a4-0000-4000-8000-000000000902'::uuid
  END,
  ordem = CASE
    WHEN o.rn < 40 THEN (o.rn % 5)
    ELSE (o.rn - 40)
  END
FROM excel_q_order o
LEFT JOIN excel_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < 40
WHERE qs.id = o.questao_id;

INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'excel'
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = tr.id
WHERE l.ativo = true
  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-00000000055%'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'excel'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000005'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- Preserva 1ª lição disponível para quem já tem progresso na trilha
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000028'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'excel'
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = CASE
  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status
  ELSE progresso_licao.status
END, updated_at = now();

UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000005');

-- ========== POWERPOINT → 5×5 (+4 reserva) ==========

UPDATE modulos SET
  titulo = '1. Criando Apresentações',
  subtitulo = 'Interface, temas, transições e animações',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000015' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000006';

UPDATE modulos SET
  titulo = '2. Recursos Avançados',
  subtitulo = 'SmartArt, Transformar e mídia',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000016' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000006';

UPDATE modulos SET
  titulo = '3. Interatividade',
  subtitulo = 'Hiperlinks e desafio final',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000017' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000006';

CREATE TEMP TABLE powerpoint_q_order ON COMMIT DROP AS
SELECT qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'powerpoint'
WHERE qs.trilha_slug = 'powerpoint'
  AND qs.tipo::text <> 'pratica_windows'
;

CREATE TEMP TABLE powerpoint_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
) ON COMMIT DROP;

INSERT INTO powerpoint_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0, 'a3a3a3a3-0000-4000-8000-000000000035', 'a4a4a4a4-0000-4000-8000-000000000035', 'a2a2a2a2-0000-4000-8000-000000000015', 'Interface e guias do PowerPoint', 'lesson', 0, 20, 5),
  (1, 'a3a3a3a3-0000-4000-8000-000000000036', 'a4a4a4a4-0000-4000-8000-000000000036', 'a2a2a2a2-0000-4000-8000-000000000015', 'Painel, formas, transições e animações', 'lesson', 1, 20, 5),
  (2, 'a3a3a3a3-0000-4000-8000-000000000037', 'a4a4a4a4-0000-4000-8000-000000000037', 'a2a2a2a2-0000-4000-8000-000000000016', 'SmartArt, Transformar e mídia', 'lesson', 0, 20, 5),
  (3, 'a3a3a3a3-0000-4000-8000-000000000038', 'a4a4a4a4-0000-4000-8000-000000000038', 'a2a2a2a2-0000-4000-8000-000000000017', 'Hiperlinks entre slides', 'lesson', 0, 20, 5),
  (4, 'a3a3a3a3-0000-4000-8000-000000000039', 'a4a4a4a4-0000-4000-8000-000000000039', 'a2a2a2a2-0000-4000-8000-000000000017', 'Desafio Final: PowerPoint', 'boss', 1, 40, 8);

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'
FROM powerpoint_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM powerpoint_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
VALUES ('a3a3a3a3-0000-4000-8000-000000000903', 'a2a2a2a2-0000-4000-8000-000000000015', 'Reserva (reorg 5q)', 'lesson'::licao_tipo, 99, false, '📦')
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  ordem = 99,
  ativo = false;
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES ('a4a4a4a4-0000-4000-8000-000000000903', 'a3a3a3a3-0000-4000-8000-000000000903', 0, 1)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id;

-- Reatribui questões: fatias de 5; resto → reserva
UPDATE questoes qs
SET
  quiz_id = CASE
    WHEN o.rn < 25 THEN p.quiz_id
    ELSE 'a4a4a4a4-0000-4000-8000-000000000903'::uuid
  END,
  ordem = CASE
    WHEN o.rn < 25 THEN (o.rn % 5)
    ELSE (o.rn - 25)
  END
FROM powerpoint_q_order o
LEFT JOIN powerpoint_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < 25
WHERE qs.id = o.questao_id;

WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'powerpoint'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000006'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- Preserva 1ª lição disponível para quem já tem progresso na trilha
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000035'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'powerpoint'
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = CASE
  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status
  ELSE progresso_licao.status
END, updated_at = now();

UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000006');

-- ========== WORKSPACE → 5×5 (+4 reserva) ==========

UPDATE modulos SET
  titulo = '1. Conhecendo o Workspace',
  subtitulo = 'Keep, Forms e visão geral',
  ordem = 0
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000018' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000007';

UPDATE modulos SET
  titulo = '2. Drive e Docs',
  subtitulo = 'Nuvem, Docs e Planilhas',
  ordem = 1
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000019' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000007';

UPDATE modulos SET
  titulo = '3. Apresentações e Meet',
  subtitulo = 'Slides, Meet e desafio final',
  ordem = 2
WHERE id = 'a2a2a2a2-0000-4000-8000-000000000020' AND trilha_id = 'a1a1a1a1-0000-4000-8000-000000000007';

CREATE TEMP TABLE workspace_q_order ON COMMIT DROP AS
SELECT qs.id AS questao_id,
  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn
FROM questoes qs
JOIN quizzes qz ON qz.id = qs.quiz_id
JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'workspace'
WHERE qs.trilha_slug = 'workspace'
  AND qs.tipo::text <> 'pratica_windows'
;

CREATE TEMP TABLE workspace_lesson_plan (
  idx int PRIMARY KEY,
  licao_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  modulo_id uuid NOT NULL,
  titulo text NOT NULL,
  tipo licao_tipo NOT NULL,
  ordem int NOT NULL,
  xp_base int NOT NULL,
  tempo_estimado_min int NOT NULL
) ON COMMIT DROP;

INSERT INTO workspace_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES
  (0, 'a3a3a3a3-0000-4000-8000-000000000040', 'a4a4a4a4-0000-4000-8000-000000000040', 'a2a2a2a2-0000-4000-8000-000000000018', 'Google Workspace e Google Keep', 'lesson', 0, 20, 5),
  (1, 'a3a3a3a3-0000-4000-8000-000000000041', 'a4a4a4a4-0000-4000-8000-000000000041', 'a2a2a2a2-0000-4000-8000-000000000018', 'Forms, Drive e Docs', 'lesson', 1, 20, 5),
  (2, 'a3a3a3a3-0000-4000-8000-000000000570', 'a4a4a4a4-0000-4000-8000-000000000570', 'a2a2a2a2-0000-4000-8000-000000000019', 'Planilhas, Docs e histórico', 'lesson', 0, 20, 5),
  (3, 'a3a3a3a3-0000-4000-8000-000000000042', 'a4a4a4a4-0000-4000-8000-000000000042', 'a2a2a2a2-0000-4000-8000-000000000020', 'Apresentações e Google Meet', 'lesson', 0, 20, 5),
  (4, 'a3a3a3a3-0000-4000-8000-000000000043', 'a4a4a4a4-0000-4000-8000-000000000043', 'a2a2a2a2-0000-4000-8000-000000000020', 'Desafio Final: Workspace', 'boss', 1, 40, 8);

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'
FROM workspace_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
SELECT quiz_id, licao_id, xp_base, tempo_estimado_min
FROM workspace_lesson_plan
ON CONFLICT (id) DO UPDATE SET
  licao_id = EXCLUDED.licao_id,
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)
VALUES ('a3a3a3a3-0000-4000-8000-000000000904', 'a2a2a2a2-0000-4000-8000-000000000018', 'Reserva (reorg 5q)', 'lesson'::licao_tipo, 99, false, '📦')
ON CONFLICT (id) DO UPDATE SET
  modulo_id = EXCLUDED.modulo_id,
  titulo = EXCLUDED.titulo,
  ordem = 99,
  ativo = false;
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES ('a4a4a4a4-0000-4000-8000-000000000904', 'a3a3a3a3-0000-4000-8000-000000000904', 0, 1)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id;

-- Reatribui questões: fatias de 5; resto → reserva
UPDATE questoes qs
SET
  quiz_id = CASE
    WHEN o.rn < 25 THEN p.quiz_id
    ELSE 'a4a4a4a4-0000-4000-8000-000000000904'::uuid
  END,
  ordem = CASE
    WHEN o.rn < 25 THEN (o.rn % 5)
    ELSE (o.rn - 25)
  END
FROM workspace_q_order o
LEFT JOIN workspace_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < 25
WHERE qs.id = o.questao_id;

INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'workspace'
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = tr.id
WHERE l.ativo = true
  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-00000000057%'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

WITH farthest AS (
  SELECT DISTINCT ON (pl.profile_id)
    pl.profile_id, m.ordem AS mo, l.ordem AS lo
  FROM progresso_licao pl
  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = 'workspace'
  WHERE pl.status = 'completed'
  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC
),
next_lesson AS (
  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id
  FROM farthest f
  JOIN modulos m ON m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000007'
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)
  ORDER BY f.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

-- Preserva 1ª lição disponível para quem já tem progresso na trilha
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000040'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes old_l ON old_l.id = pl.licao_id
JOIN modulos old_m ON old_m.id = old_l.modulo_id
JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = 'workspace'
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET status = CASE
  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status
  ELSE progresso_licao.status
END, updated_at = now();

UPDATE licoes SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%'
  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = 'a1a1a1a1-0000-4000-8000-000000000007');

COMMIT;