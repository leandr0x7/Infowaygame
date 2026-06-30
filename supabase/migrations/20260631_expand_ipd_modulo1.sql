-- =============================================================================
-- Expand IPD Módulo 1 (Fundamentos do Computador)
-- Novas questões pedagógicas + variantes de repetição espaçada
-- Idempotente: ON CONFLICT DO UPDATE / NOT EXISTS
--
-- UUID map (novo conteúdo):
--   questoes:
--     a5a5a5a5-...001001  L1 ordenacao_blocos (fluxo usuário → sistema → feedback)
--     a5a5a5a5-...001002  L2 complete_lacuna (software vs hardware)
--     a5a5a5a5-...001003  L3 multipla_escolha (nobreak vs estabilizador)
--   questao_variantes:
--     b2b2b2b2-...000001  Q1 complete_lacuna (Informação + Automática)
--     b2b2b2b2-...000002  Q15 ordenacao_blocos (bit → terabyte)
-- =============================================================================

-- ── Novas questões (Aprender) ─────────────────────────────────────────────────

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade)
VALUES
  (
    'a5a5a5a5-0000-4000-8000-000000001001',
    'a4a4a4a4-0000-4000-8000-000000000001',
    'ipd',
    'Ordene o fluxo básico de interação entre usuário e computador, do primeiro passo ao feedback visual na tela:',
    'ordenacao_blocos',
    5,
    'Primeiro o usuário age na interface; o sistema processa internamente; por fim a tela mostra o resultado.',
    '🔄',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000001002',
    'a4a4a4a4-0000-4000-8000-000000000002',
    'ipd',
    'Se o monitor, o mouse e o gabinete são considerados partes físicas, o sistema operacional que gerencia tudo isso é classificado como _____.',
    'complete_lacuna',
    5,
    'O sistema operacional é software: a parte lógica que comanda o hardware físico.',
    '🧩',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000001003',
    'a4a4a4a4-0000-4000-8000-000000000003',
    'ipd',
    'Durante uma queda de energia, você precisa manter o computador ligado por cerca de 10 minutos para salvar seus arquivos com segurança. Qual dispositivo foi projetado exatamente para essa função?',
    'multipla_escolha',
    5,
    'O nobreak (UPS) possui bateria interna e mantém o PC ligado durante faltas de energia. O estabilizador apenas regula a tensão, sem fornecer energia de reserva.',
    '🔋',
    'intermediario'
  )
ON CONFLICT (id) DO UPDATE SET
  quiz_id = EXCLUDED.quiz_id,
  trilha_slug = EXCLUDED.trilha_slug,
  enunciado = EXCLUDED.enunciado,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  explicacao = EXCLUDED.explicacao,
  ilustracao = EXCLUDED.ilustracao,
  dificuldade = EXCLUDED.dificuldade;

-- ── Alternativas das novas questões ───────────────────────────────────────────

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- L1: ordenacao_blocos (ordem 1–3 = sequência correta)
  ('a5a5a5a5-0000-4000-8000-000000001001'::uuid, 'Usuário interage com a interface', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000001001'::uuid, 'O sistema processa o comando interno', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000001001'::uuid, 'A tela exibe o feedback visual', true, 3),
  -- L2: complete_lacuna
  ('a5a5a5a5-0000-4000-8000-000000001002'::uuid, 'Software', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000001002'::uuid, 'Hardware', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000001002'::uuid, 'Periférico', false, 2),
  -- L3: nobreak pegadinha
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Nobreak (UPS)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Estabilizador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Filtro de linha', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Transformador', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a
  WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- ── Variantes pedagógicas (repetição espaçada) ────────────────────────────────

INSERT INTO questao_variantes (
  id, questao_origem_id, formato, enunciado, explicacao,
  semanas_apos, ordem_variante, configuracao_variante
)
VALUES
  (
    'b2b2b2b2-0000-4000-8000-000000000001',
    'a5a5a5a5-0000-4000-8000-000000000001',
    'complete_lacuna',
    'A palavra Informática nasceu da junção de duas outras palavras do nosso dia a dia: _____ + Automática.',
    'Informática = Informação + Automática. Revisite a etimologia para fixar o conceito.',
    3,
    3,
    '{"gabarito": "Informação"}'::jsonb
  ),
  (
    'b2b2b2b2-0000-4000-8000-000000000002',
    'a5a5a5a5-0000-4000-8000-000000000015',
    'ordenacao_blocos',
    'Ordene as unidades de medida de informação da menor para a maior:',
    'A sequência correta é: bit → byte → kilobyte → megabyte → gigabyte → terabyte.',
    2,
    1,
    '{}'::jsonb
  )
ON CONFLICT (questao_origem_id, ordem_variante) DO UPDATE SET
  formato = EXCLUDED.formato,
  enunciado = EXCLUDED.enunciado,
  explicacao = EXCLUDED.explicacao,
  semanas_apos = EXCLUDED.semanas_apos,
  configuracao_variante = EXCLUDED.configuracao_variante;

INSERT INTO variante_alternativas (variante_id, texto, correta, ordem)
SELECT v.variante_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- Variante Q1: complete_lacuna
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Informação', true, 0),
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Informação automática', false, 1),
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Internet', false, 2),
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Interface', false, 3),
  -- Variante Q15: ordenacao_blocos (ordem 1–6 = sequência correta)
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Bit', true, 1),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Byte', true, 2),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Kilobyte', true, 3),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Megabyte', true, 4),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Gigabyte', true, 5),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Terabyte', true, 6)
) AS v(variante_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM variante_alternativas va
  WHERE va.variante_id = v.variante_id AND va.ordem = v.ordem
);
