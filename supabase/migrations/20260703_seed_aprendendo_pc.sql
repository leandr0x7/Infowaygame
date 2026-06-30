-- =============================================================================
-- Seed: Trilha "Aprendendo no Computador" — simulação Windows interativa
-- Slug: aprendendo-pc | Paralela à Fase 1, fora da Arena global
-- Prefixos: d1=trilha, d2=módulos, d3=lições, d4=quizzes, d5=questões
-- =============================================================================

-- ── Trilha ────────────────────────────────────────────────────────────────────
INSERT INTO trilhas (id, slug, nome, descricao, icone, ordem, ilustracao, ativo)
VALUES (
  'd1d1d1d1-0000-4000-8000-000000000001',
  'aprendendo-pc',
  'Aprendendo no Computador',
  'Simulação interativa do Windows 11 — pratique mouse, teclado e atalhos em um ambiente seguro.',
  'monitor',
  8,
  '🖥️',
  true
)
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  icone = EXCLUDED.icone,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao,
  ativo = EXCLUDED.ativo;

-- ── Módulos ───────────────────────────────────────────────────────────────────
INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao)
SELECT v.id, t.id, v.titulo, v.subtitulo, v.ordem, v.ilustracao
FROM trilhas t
CROSS JOIN (VALUES
  (
    'd2d2d2d2-0000-4000-8000-000000000101'::uuid,
    '1. Desktop e Menu Iniciar',
    'Primeiros cliques no Windows 11',
    0,
    '🖱️'
  ),
  (
    'd2d2d2d2-0000-4000-8000-000000000102'::uuid,
    '2. Organização e Programas',
    'Pastas, atalhos e abrir aplicativos',
    1,
    '⌨️'
  )
) AS v(id, titulo, subtitulo, ordem, ilustracao)
WHERE t.slug = 'aprendendo-pc'
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Lições ────────────────────────────────────────────────────────────────────
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  ('d3d3d3d3-0000-4000-8000-000000000101', 'd2d2d2d2-0000-4000-8000-000000000101', 'Menu Iniciar e Barra de Tarefas', 'lesson', 0, '🪟'),
  ('d3d3d3d3-0000-4000-8000-000000000102', 'd2d2d2d2-0000-4000-8000-000000000101', 'Área de Trabalho e Pastas', 'lesson', 1, '📁'),
  ('d3d3d3d3-0000-4000-8000-000000000103', 'd2d2d2d2-0000-4000-8000-000000000102', 'Abrir Programas pelo Menu', 'lesson', 0, '📊')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Quizzes ───────────────────────────────────────────────────────────────────
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('d4d4d4d4-0000-4000-8000-000000000101', 'd3d3d3d3-0000-4000-8000-000000000101', 25, 6),
  ('d4d4d4d4-0000-4000-8000-000000000102', 'd3d3d3d3-0000-4000-8000-000000000102', 25, 6),
  ('d4d4d4d4-0000-4000-8000-000000000103', 'd3d3d3d3-0000-4000-8000-000000000103', 30, 8)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- ── Questões ──────────────────────────────────────────────────────────────────
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade, configuracao_pratica) VALUES
  (
    'd5d5d5d5-0000-4000-8000-000000000101',
    'd4d4d4d4-0000-4000-8000-000000000101',
    'aprendendo-pc',
    'Prática: abra o Menu Iniciar do Windows 11',
    'pratica_windows', 0,
    'O Menu Iniciar centralizado é uma das marcas do Windows 11. Use o botão Windows na barra de tarefas.',
    '🖱️', 'basico',
    '{
      "scenarioId": "open_start_menu",
      "mission": "Abra o Menu Iniciar clicando no botão Windows",
      "hint": "Toque no ícone Windows no centro da barra de tarefas",
      "initialState": { "startMenuOpen": false },
      "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000102',
    'd4d4d4d4-0000-4000-8000-000000000101',
    'aprendendo-pc',
    'O botão do Menu Iniciar no Windows 11 fica centralizado na barra de tarefas.',
    'verdadeiro_falso', 1,
    'No Windows 11, o ícone do Windows foi movido para o centro da barra de tarefas.',
    '🪟', 'basico',
    NULL
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000103',
    'd4d4d4d4-0000-4000-8000-000000000101',
    'aprendendo-pc',
    'Qual tecla do teclado abre o Menu Iniciar no Windows?',
    'multipla_escolha', 2,
    'A tecla com o símbolo Windows (⊞) abre o Menu Iniciar em qualquer versão do Windows.',
    '⌨️', 'basico',
    NULL
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000104',
    'd4d4d4d4-0000-4000-8000-000000000102',
    'aprendendo-pc',
    'Prática: crie uma pasta no Desktop',
    'pratica_windows', 0,
    'Organizar arquivos em pastas é um hábito fundamental. No simulador, use o clique longo na área de trabalho.',
    '📁', 'intermediario',
    '{
      "scenarioId": "create_folder",
      "mission": "Crie uma nova pasta no Desktop",
      "hint": "Toque e segure em uma área vazia da área de trabalho, depois escolha Nova pasta",
      "initialState": { "folderCreated": false },
      "victory": { "all": [{ "field": "folderCreated", "equals": true }] }
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000105',
    'd4d4d4d4-0000-4000-8000-000000000102',
    'aprendendo-pc',
    'Para criar uma pasta no Windows pelo menu de contexto, o primeiro passo é clicar com o botão direito em uma área vazia da área de trabalho.',
    'verdadeiro_falso', 1,
    'O menu de contexto (botão direito) oferece a opção "Novo" → "Pasta" na área de trabalho.',
    '🖱️', 'basico',
    NULL
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000106',
    'd4d4d4d4-0000-4000-8000-000000000103',
    'aprendendo-pc',
    'Prática: abra o Excel pelo Menu Iniciar',
    'pratica_windows', 0,
    'O Microsoft Excel pode ser aberto pelo Menu Iniciar, como qualquer aplicativo instalado.',
    '📊', 'intermediario',
    '{
      "scenarioId": "open_excel",
      "mission": "Abra o Microsoft Excel pelo Menu Iniciar",
      "hint": "Abra o Menu Iniciar e toque no ícone do Excel",
      "initialState": { "excelOpened": false },
      "victory": { "all": [{ "field": "excelOpened", "equals": true }] }
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000107',
    'd4d4d4d4-0000-4000-8000-000000000103',
    'aprendendo-pc',
    'Qual atalho de teclado minimiza todas as janelas e mostra a área de trabalho no Windows?',
    'multipla_escolha', 1,
    'Windows + D minimiza ou restaura todas as janelas abertas, revelando a área de trabalho.',
    '⌨️', 'intermediario',
    NULL
  )
ON CONFLICT (id) DO UPDATE SET
  enunciado = EXCLUDED.enunciado,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  explicacao = EXCLUDED.explicacao,
  ilustracao = EXCLUDED.ilustracao,
  dificuldade = EXCLUDED.dificuldade,
  configuracao_pratica = EXCLUDED.configuracao_pratica;

-- ── Alternativas (MC e VF) ────────────────────────────────────────────────────
INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('d5d5d5d5-0000-4000-8000-000000000102'::uuid, 'Verdadeiro', true, 0),
  ('d5d5d5d5-0000-4000-8000-000000000102'::uuid, 'Falso', false, 1),
  ('d5d5d5d5-0000-4000-8000-000000000103'::uuid, 'Tecla Windows (⊞)', true, 0),
  ('d5d5d5d5-0000-4000-8000-000000000103'::uuid, 'Tecla Ctrl', false, 1),
  ('d5d5d5d5-0000-4000-8000-000000000103'::uuid, 'Tecla Alt', false, 2),
  ('d5d5d5d5-0000-4000-8000-000000000103'::uuid, 'Tecla Shift', false, 3),
  ('d5d5d5d5-0000-4000-8000-000000000105'::uuid, 'Verdadeiro', true, 0),
  ('d5d5d5d5-0000-4000-8000-000000000105'::uuid, 'Falso', false, 1),
  ('d5d5d5d5-0000-4000-8000-000000000107'::uuid, 'Windows + D', true, 0),
  ('d5d5d5d5-0000-4000-8000-000000000107'::uuid, 'Ctrl + Alt + Del', false, 1),
  ('d5d5d5d5-0000-4000-8000-000000000107'::uuid, 'Alt + Tab', false, 2),
  ('d5d5d5d5-0000-4000-8000-000000000107'::uuid, 'Windows + E', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a
  WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- ── Progresso: primeira lição disponível para alunos existentes ───────────────
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT p.id, l.id,
  CASE
    WHEN l.id = 'd3d3d3d3-0000-4000-8000-000000000101' THEN 'available'::licao_status
    ELSE 'locked'::licao_status
  END
FROM profiles p
CROSS JOIN licoes l
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas t ON t.id = m.trilha_id
WHERE t.slug = 'aprendendo-pc'
ON CONFLICT (profile_id, licao_id) DO NOTHING;

-- ── Arena: excluir trilha de simulação do sorteio global ─────────────────────
CREATE OR REPLACE FUNCTION arena_questoes(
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
      OR (
        coalesce(q.trilha_slug, '') <> 'informatica_avancada'
        AND coalesce(q.trilha_slug, '') <> 'aprendendo-pc'
      )
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION arena_questoes(TEXT, INT, BOOLEAN) TO authenticated;
