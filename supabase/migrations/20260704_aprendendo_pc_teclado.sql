-- =============================================================================
-- Seed: Lição "Teclado e Atalhos" — simulador de teclado virtual (aprendendo-pc)
-- Prefixos: d3=lição, d4=quiz, d5=questões (sufixo 2xx)
-- =============================================================================

-- ── Lição ─────────────────────────────────────────────────────────────────────
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  (
    'd3d3d3d3-0000-4000-8000-000000000104',
    'd2d2d2d2-0000-4000-8000-000000000102',
    'Teclado e Atalhos',
    'lesson',
    1,
    '⌨️'
  )
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Quiz ────────────────────────────────────────────────────────────────────────
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('d4d4d4d4-0000-4000-8000-000000000104', 'd3d3d3d3-0000-4000-8000-000000000104', 30, 8)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- ── Questões prática teclado (mode: keyboard) ───────────────────────────────────
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade, configuracao_pratica) VALUES
  (
    'd5d5d5d5-0000-4000-8000-000000000201',
    'd4d4d4d4-0000-4000-8000-000000000104',
    'aprendendo-pc',
    'Prática: pressione a tecla Shift no teclado virtual',
    'pratica_windows', 0,
    'Shift (⇧) deixa letras maiúsculas enquanto pressionada e fica nas laterais inferiores do teclado.',
    '⇧', 'basico',
    '{
      "mode": "keyboard",
      "scenarioId": "press_shift",
      "mission": "Pressione a tecla Shift no teclado virtual",
      "hint": "Shift fica na linha inferior, à esquerda ou à direita",
      "expectedKeys": ["Shift"],
      "highlightKeys": ["Shift"]
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000202',
    'd4d4d4d4-0000-4000-8000-000000000104',
    'aprendendo-pc',
    'Prática: ative o Caps Lock no teclado virtual',
    'pratica_windows', 1,
    'Caps Lock mantém as letras em maiúsculas até ser desligado. Fica acima da tecla A.',
    '🔠', 'basico',
    '{
      "mode": "keyboard",
      "scenarioId": "press_caps_lock",
      "mission": "Pressione a tecla Caps Lock",
      "hint": "Procure a tecla Caps na segunda linha, à esquerda",
      "expectedKeys": ["CapsLock"],
      "highlightKeys": ["CapsLock"]
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000203',
    'd4d4d4d4-0000-4000-8000-000000000104',
    'aprendendo-pc',
    'Prática: use Backspace para apagar um caractere',
    'pratica_windows', 2,
    'Backspace (⌫) apaga o caractere à esquerda do cursor — útil para corrigir erros de digitação.',
    '⌫', 'basico',
    '{
      "mode": "keyboard",
      "scenarioId": "press_backspace",
      "mission": "Pressione a tecla Backspace (⌫)",
      "hint": "Fica no canto superior direito da área de letras",
      "expectedKeys": ["Backspace"],
      "highlightKeys": ["Backspace"]
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000204',
    'd4d4d4d4-0000-4000-8000-000000000104',
    'aprendendo-pc',
    'Prática: execute o atalho Ctrl+C para copiar',
    'pratica_windows', 3,
    'Ctrl+C copia o texto ou arquivo selecionado para a área de transferência. Segure Ctrl e depois pressione C.',
    '📋', 'intermediario',
    '{
      "mode": "keyboard",
      "scenarioId": "shortcut_ctrl_c",
      "mission": "Execute o atalho Ctrl + C no teclado virtual",
      "hint": "Primeiro Ctrl, depois a tecla C",
      "expectedKeys": ["Control", "C"],
      "highlightKeys": ["Control", "C"],
      "requireOrder": true
    }'::jsonb
  ),
  (
    'd5d5d5d5-0000-4000-8000-000000000205',
    'd4d4d4d4-0000-4000-8000-000000000104',
    'aprendendo-pc',
    'Prática: abra o Menu Iniciar com a tecla Windows',
    'pratica_windows', 4,
    'A tecla Windows (⊞) abre o Menu Iniciar em qualquer versão do Windows — mesmo atalho do botão na barra de tarefas.',
    '⊞', 'intermediario',
    '{
      "mode": "keyboard",
      "scenarioId": "press_win_key",
      "mission": "Pressione a tecla Windows (⊞) no teclado virtual",
      "hint": "Fica na linha inferior, entre Ctrl e Alt",
      "expectedKeys": ["Meta"],
      "highlightKeys": ["Meta"]
    }'::jsonb
  )
ON CONFLICT (id) DO UPDATE SET
  enunciado = EXCLUDED.enunciado,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  explicacao = EXCLUDED.explicacao,
  ilustracao = EXCLUDED.ilustracao,
  dificuldade = EXCLUDED.dificuldade,
  configuracao_pratica = EXCLUDED.configuracao_pratica;

-- ── Progresso: desbloqueia para quem já concluiu lição anterior do módulo 2 ───
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'd3d3d3d3-0000-4000-8000-000000000104'::uuid, 'available'::licao_status
FROM progresso_licao pl
WHERE pl.licao_id = 'd3d3d3d3-0000-4000-8000-000000000103'
  AND pl.status IN ('available', 'completed')
ON CONFLICT (profile_id, licao_id) DO NOTHING;
