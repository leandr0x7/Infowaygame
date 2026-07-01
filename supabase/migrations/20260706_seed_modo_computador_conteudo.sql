-- =============================================================================
-- Seed: Modo Computador Online — conteúdo dos 6 assuntos restantes
-- Prefixos: c3=sessões, f3=lições placeholder, f4=quizzes, e6–eb=questões
-- =============================================================================

-- ── Lições placeholder (1 por sessão, ordem 90+ no módulo 1 de cada trilha) ───

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  ('f3f3f3f3-0000-4000-8000-000000000101', 'a2a2a2a2-0000-4000-8000-000000000001', 'Prática Simulador — IPD S1', 'lesson', 90, '💻'),
  ('f3f3f3f3-0000-4000-8000-000000000102', 'a2a2a2a2-0000-4000-8000-000000000001', 'Prática Simulador — IPD S2', 'lesson', 91, '⌨️'),
  ('f3f3f3f3-0000-4000-8000-000000000103', 'a2a2a2a2-0000-4000-8000-000000000001', 'Prática Simulador — IPD S3', 'lesson', 92, '🪟'),
  ('f3f3f3f3-0000-4000-8000-000000000201', 'a2a2a2a2-0000-4000-8000-000000000006', 'Prática Simulador — Segurança S1', 'lesson', 90, '🔒'),
  ('f3f3f3f3-0000-4000-8000-000000000202', 'a2a2a2a2-0000-4000-8000-000000000006', 'Prática Simulador — Segurança S2', 'lesson', 91, '⊞'),
  ('f3f3f3f3-0000-4000-8000-000000000203', 'a2a2a2a2-0000-4000-8000-000000000006', 'Prática Simulador — Segurança S3', 'lesson', 92, '📋'),
  ('f3f3f3f3-0000-4000-8000-000000000301', 'a2a2a2a2-0000-4000-8000-000000000009', 'Prática Simulador — Word S1', 'lesson', 90, '📝'),
  ('f3f3f3f3-0000-4000-8000-000000000302', 'a2a2a2a2-0000-4000-8000-000000000009', 'Prática Simulador — Word S2', 'lesson', 91, '⌨️'),
  ('f3f3f3f3-0000-4000-8000-000000000303', 'a2a2a2a2-0000-4000-8000-000000000009', 'Prática Simulador — Word S3', 'lesson', 92, '⇧'),
  ('f3f3f3f3-0000-4000-8000-000000000401', 'a2a2a2a2-0000-4000-8000-000000000012', 'Prática Simulador — Excel S1', 'lesson', 90, '📊'),
  ('f3f3f3f3-0000-4000-8000-000000000402', 'a2a2a2a2-0000-4000-8000-000000000012', 'Prática Simulador — Excel S2', 'lesson', 91, '⌨️'),
  ('f3f3f3f3-0000-4000-8000-000000000501', 'a2a2a2a2-0000-4000-8000-000000000015', 'Prática Simulador — PowerPoint S1', 'lesson', 90, '📽️'),
  ('f3f3f3f3-0000-4000-8000-000000000502', 'a2a2a2a2-0000-4000-8000-000000000015', 'Prática Simulador — PowerPoint S2', 'lesson', 91, '⌨️'),
  ('f3f3f3f3-0000-4000-8000-000000000601', 'a2a2a2a2-0000-4000-8000-000000000018', 'Prática Simulador — Workspace S1', 'lesson', 90, '☁️'),
  ('f3f3f3f3-0000-4000-8000-000000000602', 'a2a2a2a2-0000-4000-8000-000000000018', 'Prática Simulador — Workspace S2', 'lesson', 91, '📊'),
  ('f3f3f3f3-0000-4000-8000-000000000603', 'a2a2a2a2-0000-4000-8000-000000000018', 'Prática Simulador — Workspace S3', 'lesson', 92, '⌨️')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Quizzes placeholder ───────────────────────────────────────────────────────

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('f4f4f4f4-0000-4000-8000-000000000101', 'f3f3f3f3-0000-4000-8000-000000000101', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000102', 'f3f3f3f3-0000-4000-8000-000000000102', 25, 6),
  ('f4f4f4f4-0000-4000-8000-000000000103', 'f3f3f3f3-0000-4000-8000-000000000103', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000201', 'f3f3f3f3-0000-4000-8000-000000000201', 30, 5),
  ('f4f4f4f4-0000-4000-8000-000000000202', 'f3f3f3f3-0000-4000-8000-000000000202', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000203', 'f3f3f3f3-0000-4000-8000-000000000203', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000301', 'f3f3f3f3-0000-4000-8000-000000000301', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000302', 'f3f3f3f3-0000-4000-8000-000000000302', 30, 6),
  ('f4f4f4f4-0000-4000-8000-000000000303', 'f3f3f3f3-0000-4000-8000-000000000303', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000401', 'f3f3f3f3-0000-4000-8000-000000000401', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000402', 'f3f3f3f3-0000-4000-8000-000000000402', 30, 6),
  ('f4f4f4f4-0000-4000-8000-000000000501', 'f3f3f3f3-0000-4000-8000-000000000501', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000502', 'f3f3f3f3-0000-4000-8000-000000000502', 30, 6),
  ('f4f4f4f4-0000-4000-8000-000000000601', 'f3f3f3f3-0000-4000-8000-000000000601', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000602', 'f3f3f3f3-0000-4000-8000-000000000602', 25, 5),
  ('f4f4f4f4-0000-4000-8000-000000000603', 'f3f3f3f3-0000-4000-8000-000000000603', 30, 6)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- ── Questões pratica_windows ──────────────────────────────────────────────────

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade, configuracao_pratica) VALUES
  -- IPD
  (
    'e6e6e6e6-0000-4000-8000-000000000101',
    'f4f4f4f4-0000-4000-8000-000000000101',
    'ipd',
    'Prática IPD: crie uma pasta no Desktop para organizar arquivos',
    'pratica_windows', 0,
    'Organizar arquivos em pastas é um hábito básico de informática. No simulador, use o clique longo na área de trabalho.',
    '📁', 'basico',
    '{
      "scenarioId": "create_folder",
      "mission": "Crie uma nova pasta no Desktop",
      "hint": "Toque e segure em uma área vazia da área de trabalho, depois escolha Nova pasta",
      "initialState": { "folderCreated": false },
      "victory": { "all": [{ "field": "folderCreated", "equals": true }] }
    }'::jsonb
  ),
  (
    'e6e6e6e6-0000-4000-8000-000000000201',
    'f4f4f4f4-0000-4000-8000-000000000102',
    'ipd',
    'Prática IPD: pressione a tecla Shift no teclado virtual',
    'pratica_windows', 0,
    'Shift (⇧) deixa letras maiúsculas enquanto pressionada — essencial para digitar nomes de arquivos e pastas.',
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
    'e6e6e6e6-0000-4000-8000-000000000202',
    'f4f4f4f4-0000-4000-8000-000000000102',
    'ipd',
    'Prática IPD: ative o Caps Lock no teclado virtual',
    'pratica_windows', 1,
    'Caps Lock mantém as letras em maiúsculas até ser desligado — útil para títulos e rótulos.',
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
    'e6e6e6e6-0000-4000-8000-000000000301',
    'f4f4f4f4-0000-4000-8000-000000000103',
    'ipd',
    'Prática IPD: abra o Menu Iniciar para acessar programas',
    'pratica_windows', 0,
    'O Menu Iniciar é o ponto de partida para abrir qualquer software instalado no computador.',
    '🪟', 'basico',
    '{
      "scenarioId": "open_start_menu",
      "mission": "Abra o Menu Iniciar clicando no botão Windows",
      "hint": "Toque no ícone Windows no centro da barra de tarefas",
      "initialState": { "startMenuOpen": false },
      "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
    }'::jsonb
  ),
  -- Segurança da Informação
  (
    'e7e7e7e7-0000-4000-8000-000000000101',
    'f4f4f4f4-0000-4000-8000-000000000201',
    'seguranca_informacao',
    'Prática Segurança: bloqueie a tela com Win + L',
    'pratica_windows', 0,
    'Windows + L bloqueia a tela instantaneamente — boa prática ao se afastar do computador em locais públicos.',
    '🔒', 'intermediario',
    '{
      "mode": "keyboard",
      "scenarioId": "shortcut_win_l",
      "mission": "Execute o atalho Windows + L para bloquear a tela",
      "hint": "Primeiro a tecla Windows (⊞), depois a tecla L",
      "expectedKeys": ["Meta", "L"],
      "highlightKeys": ["Meta", "L"],
      "requireOrder": true
    }'::jsonb
  ),
  (
    'e7e7e7e7-0000-4000-8000-000000000201',
    'f4f4f4f4-0000-4000-8000-000000000202',
    'seguranca_informacao',
    'Prática Segurança: pressione a tecla Windows no teclado virtual',
    'pratica_windows', 0,
    'Conhecer a tecla Windows ajuda a acessar o Menu Iniciar rapidamente sem usar o mouse.',
    '⊞', 'basico',
    '{
      "mode": "keyboard",
      "scenarioId": "press_win_key",
      "mission": "Pressione a tecla Windows (⊞) no teclado virtual",
      "hint": "Fica na linha inferior, entre Ctrl e Alt",
      "expectedKeys": ["Meta"],
      "highlightKeys": ["Meta"]
    }'::jsonb
  ),
  (
    'e7e7e7e7-0000-4000-8000-000000000301',
    'f4f4f4f4-0000-4000-8000-000000000203',
    'seguranca_informacao',
    'Prática Segurança: use Ctrl + C para copiar com segurança',
    'pratica_windows', 0,
    'Ctrl + C copia conteúdo selecionado sem alterar o original — mais seguro que arrastar arquivos sensíveis.',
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
  -- Word
  (
    'e8e8e8e8-0000-4000-8000-000000000101',
    'f4f4f4f4-0000-4000-8000-000000000301',
    'word',
    'Prática Word: abra o Microsoft Word pelo Menu Iniciar',
    'pratica_windows', 0,
    'O Word é aberto como qualquer aplicativo: pelo Menu Iniciar ou pela barra de tarefas.',
    '📝', 'basico',
    '{
      "scenarioId": "open_word",
      "mission": "Abra o Microsoft Word pelo Menu Iniciar",
      "hint": "Abra o Menu Iniciar e toque no ícone do Word",
      "initialState": { "wordOpened": false },
      "victory": { "all": [{ "field": "wordOpened", "equals": true }] }
    }'::jsonb
  ),
  (
    'e8e8e8e8-0000-4000-8000-000000000201',
    'f4f4f4f4-0000-4000-8000-000000000302',
    'word',
    'Prática Word: copie texto selecionado com Ctrl + C',
    'pratica_windows', 0,
    'No Word, Ctrl + C copia o trecho selecionado para a área de transferência — atalho mais usado na edição de textos.',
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
    'e8e8e8e8-0000-4000-8000-000000000202',
    'f4f4f4f4-0000-4000-8000-000000000302',
    'word',
    'Prática Word: use Backspace para apagar um caractere',
    'pratica_windows', 1,
    'Backspace (⌫) apaga o caractere à esquerda do cursor — essencial para corrigir erros de digitação no Word.',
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
    'e8e8e8e8-0000-4000-8000-000000000301',
    'f4f4f4f4-0000-4000-8000-000000000303',
    'word',
    'Prática Word: pressione Shift para digitar maiúsculas',
    'pratica_windows', 0,
    'Shift + letra produz maiúscula — fundamental para títulos e início de frases no Word.',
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
  -- Excel
  (
    'e9e9e9e9-0000-4000-8000-000000000101',
    'f4f4f4f4-0000-4000-8000-000000000401',
    'excel',
    'Prática Excel: abra o Microsoft Excel pelo Menu Iniciar',
    'pratica_windows', 0,
    'O Excel abre pelo Menu Iniciar como qualquer aplicativo do Office instalado no Windows.',
    '📊', 'basico',
    '{
      "scenarioId": "open_excel",
      "mission": "Abra o Microsoft Excel pelo Menu Iniciar",
      "hint": "Abra o Menu Iniciar e toque no ícone do Excel",
      "initialState": { "excelOpened": false },
      "victory": { "all": [{ "field": "excelOpened", "equals": true }] }
    }'::jsonb
  ),
  (
    'e9e9e9e9-0000-4000-8000-000000000201',
    'f4f4f4f4-0000-4000-8000-000000000402',
    'excel',
    'Prática Excel: copie células selecionadas com Ctrl + C',
    'pratica_windows', 0,
    'Ctrl + C copia células ou fórmulas selecionadas no Excel — base para duplicar dados entre planilhas.',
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
    'e9e9e9e9-0000-4000-8000-000000000202',
    'f4f4f4f4-0000-4000-8000-000000000402',
    'excel',
    'Prática Excel: pressione Shift no teclado virtual',
    'pratica_windows', 1,
    'Shift permite selecionar intervalos contíguos de células no Excel (Shift + setas ou clique).',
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
  -- PowerPoint
  (
    'eaeaeaea-0000-4000-8000-000000000101',
    'f4f4f4f4-0000-4000-8000-000000000501',
    'powerpoint',
    'Prática PowerPoint: abra o aplicativo pelo Menu Iniciar',
    'pratica_windows', 0,
    'O PowerPoint abre pelo Menu Iniciar — primeiro passo para criar uma apresentação de slides.',
    '📽️', 'basico',
    '{
      "scenarioId": "open_powerpoint",
      "mission": "Abra o Microsoft PowerPoint pelo Menu Iniciar",
      "hint": "Abra o Menu Iniciar e toque no ícone do PowerPoint",
      "initialState": { "powerpointOpened": false },
      "victory": { "all": [{ "field": "powerpointOpened", "equals": true }] }
    }'::jsonb
  ),
  (
    'eaeaeaea-0000-4000-8000-000000000201',
    'f4f4f4f4-0000-4000-8000-000000000502',
    'powerpoint',
    'Prática PowerPoint: pressione a tecla Windows no teclado',
    'pratica_windows', 0,
    'A tecla Windows abre o Menu Iniciar — útil para alternar entre slides e outros programas durante uma apresentação.',
    '⊞', 'basico',
    '{
      "mode": "keyboard",
      "scenarioId": "press_win_key",
      "mission": "Pressione a tecla Windows (⊞) no teclado virtual",
      "hint": "Fica na linha inferior, entre Ctrl e Alt",
      "expectedKeys": ["Meta"],
      "highlightKeys": ["Meta"]
    }'::jsonb
  ),
  (
    'eaeaeaea-0000-4000-8000-000000000202',
    'f4f4f4f4-0000-4000-8000-000000000502',
    'powerpoint',
    'Prática PowerPoint: use Backspace para apagar texto',
    'pratica_windows', 1,
    'Backspace apaga caracteres ao editar títulos e legendas nos slides do PowerPoint.',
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
  -- Google Workspace
  (
    'ebebebeb-0000-4000-8000-000000000101',
    'f4f4f4f4-0000-4000-8000-000000000601',
    'workspace',
    'Prática Workspace: abra o Menu Iniciar para acessar o navegador',
    'pratica_windows', 0,
    'O Google Workspace roda no navegador — o Menu Iniciar é o caminho para abrir o Edge e acessar Drive, Docs e Gmail.',
    '☁️', 'basico',
    '{
      "scenarioId": "open_start_menu",
      "mission": "Abra o Menu Iniciar clicando no botão Windows",
      "hint": "Toque no ícone Windows no centro da barra de tarefas",
      "initialState": { "startMenuOpen": false },
      "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
    }'::jsonb
  ),
  (
    'ebebebeb-0000-4000-8000-000000000201',
    'f4f4f4f4-0000-4000-8000-000000000602',
    'workspace',
    'Prática Workspace: abra o Excel para planilhas na nuvem',
    'pratica_windows', 0,
    'Planilhas do Google Sheets têm interface similar ao Excel — abrir o Excel no desktop ajuda a comparar ferramentas de produtividade.',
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
    'ebebebeb-0000-4000-8000-000000000301',
    'f4f4f4f4-0000-4000-8000-000000000603',
    'workspace',
    'Prática Workspace: copie conteúdo com Ctrl + C',
    'pratica_windows', 0,
    'Ctrl + C funciona em Docs, Sheets e no navegador — atalho universal de produtividade em nuvem.',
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
    'ebebebeb-0000-4000-8000-000000000302',
    'f4f4f4f4-0000-4000-8000-000000000603',
    'workspace',
    'Prática Workspace: pressione a tecla Windows no teclado',
    'pratica_windows', 1,
    'A tecla Windows permite alternar rapidamente entre o navegador e outros aplicativos durante o trabalho em nuvem.',
    '⊞', 'basico',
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
  configuracao_pratica = EXCLUDED.configuracao_pratica,
  trilha_slug = EXCLUDED.trilha_slug;

-- ── Sessões Modo Computador (c3 prefix) ─────────────────────────────────────

INSERT INTO modo_computador_sessoes (id, assunto_id, titulo, subtitulo, ordem, xp_base, ilustracao) VALUES
  -- IPD
  ('c3c3c3c3-0000-4000-8000-000000000101', 'c1c1c1c1-0000-4000-8000-000000000001', 'Área de Trabalho e Pastas', 'Organize arquivos no Desktop', 0, 25, '📁'),
  ('c3c3c3c3-0000-4000-8000-000000000102', 'c1c1c1c1-0000-4000-8000-000000000001', 'Teclas Shift e Caps Lock', 'Hardware básico via teclado virtual', 1, 25, '⌨️'),
  ('c3c3c3c3-0000-4000-8000-000000000103', 'c1c1c1c1-0000-4000-8000-000000000001', 'Menu Iniciar e Desktop', 'Navegue pela interface do Windows', 2, 25, '🪟'),
  -- Segurança
  ('c3c3c3c3-0000-4000-8000-000000000201', 'c1c1c1c1-0000-4000-8000-000000000003', 'Bloquear a Tela', 'Atalho Win + L para proteger o PC', 0, 30, '🔒'),
  ('c3c3c3c3-0000-4000-8000-000000000202', 'c1c1c1c1-0000-4000-8000-000000000003', 'Tecla Windows', 'Conheça a tecla de acesso rápido', 1, 25, '⊞'),
  ('c3c3c3c3-0000-4000-8000-000000000203', 'c1c1c1c1-0000-4000-8000-000000000003', 'Copiar com Segurança', 'Ctrl + C sem arrastar arquivos sensíveis', 2, 25, '📋'),
  -- Word
  ('c3c3c3c3-0000-4000-8000-000000000301', 'c1c1c1c1-0000-4000-8000-000000000004', 'Abrir o Microsoft Word', 'Inicie o editor de textos pelo Menu Iniciar', 0, 25, '📝'),
  ('c3c3c3c3-0000-4000-8000-000000000302', 'c1c1c1c1-0000-4000-8000-000000000004', 'Atalhos de Edição', 'Copiar e apagar no teclado virtual', 1, 30, '⌨️'),
  ('c3c3c3c3-0000-4000-8000-000000000303', 'c1c1c1c1-0000-4000-8000-000000000004', 'Maiúsculas e Shift', 'Digite títulos com a tecla Shift', 2, 25, '⇧'),
  -- Excel
  ('c3c3c3c3-0000-4000-8000-000000000401', 'c1c1c1c1-0000-4000-8000-000000000005', 'Abrir o Microsoft Excel', 'Inicie planilhas pelo Menu Iniciar', 0, 25, '📊'),
  ('c3c3c3c3-0000-4000-8000-000000000402', 'c1c1c1c1-0000-4000-8000-000000000005', 'Atalhos do Excel', 'Copiar células e usar Shift', 1, 30, '⌨️'),
  -- PowerPoint
  ('c3c3c3c3-0000-4000-8000-000000000501', 'c1c1c1c1-0000-4000-8000-000000000006', 'Abrir o PowerPoint', 'Inicie apresentações pelo Menu Iniciar', 0, 25, '📽️'),
  ('c3c3c3c3-0000-4000-8000-000000000502', 'c1c1c1c1-0000-4000-8000-000000000006', 'Teclado na Apresentação', 'Windows e Backspace no simulador', 1, 30, '⌨️'),
  -- Workspace
  ('c3c3c3c3-0000-4000-8000-000000000601', 'c1c1c1c1-0000-4000-8000-000000000007', 'Menu Iniciar e Navegador', 'Acesse o Edge para apps Google na nuvem', 0, 25, '☁️'),
  ('c3c3c3c3-0000-4000-8000-000000000602', 'c1c1c1c1-0000-4000-8000-000000000007', 'Planilhas e Produtividade', 'Abra o Excel e compare com Sheets', 1, 25, '📊'),
  ('c3c3c3c3-0000-4000-8000-000000000603', 'c1c1c1c1-0000-4000-8000-000000000007', 'Atalhos de Produtividade', 'Ctrl + C e tecla Windows na nuvem', 2, 30, '⌨️')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  xp_base = EXCLUDED.xp_base,
  ilustracao = EXCLUDED.ilustracao;

-- ── Vínculos sessão ↔ questão ─────────────────────────────────────────────────

INSERT INTO modo_computador_questoes (sessao_id, questao_id, ordem) VALUES
  ('c3c3c3c3-0000-4000-8000-000000000101', 'e6e6e6e6-0000-4000-8000-000000000101', 0),
  ('c3c3c3c3-0000-4000-8000-000000000102', 'e6e6e6e6-0000-4000-8000-000000000201', 0),
  ('c3c3c3c3-0000-4000-8000-000000000102', 'e6e6e6e6-0000-4000-8000-000000000202', 1),
  ('c3c3c3c3-0000-4000-8000-000000000103', 'e6e6e6e6-0000-4000-8000-000000000301', 0),
  ('c3c3c3c3-0000-4000-8000-000000000201', 'e7e7e7e7-0000-4000-8000-000000000101', 0),
  ('c3c3c3c3-0000-4000-8000-000000000202', 'e7e7e7e7-0000-4000-8000-000000000201', 0),
  ('c3c3c3c3-0000-4000-8000-000000000203', 'e7e7e7e7-0000-4000-8000-000000000301', 0),
  ('c3c3c3c3-0000-4000-8000-000000000301', 'e8e8e8e8-0000-4000-8000-000000000101', 0),
  ('c3c3c3c3-0000-4000-8000-000000000302', 'e8e8e8e8-0000-4000-8000-000000000201', 0),
  ('c3c3c3c3-0000-4000-8000-000000000302', 'e8e8e8e8-0000-4000-8000-000000000202', 1),
  ('c3c3c3c3-0000-4000-8000-000000000303', 'e8e8e8e8-0000-4000-8000-000000000301', 0),
  ('c3c3c3c3-0000-4000-8000-000000000401', 'e9e9e9e9-0000-4000-8000-000000000101', 0),
  ('c3c3c3c3-0000-4000-8000-000000000402', 'e9e9e9e9-0000-4000-8000-000000000201', 0),
  ('c3c3c3c3-0000-4000-8000-000000000402', 'e9e9e9e9-0000-4000-8000-000000000202', 1),
  ('c3c3c3c3-0000-4000-8000-000000000501', 'eaeaeaea-0000-4000-8000-000000000101', 0),
  ('c3c3c3c3-0000-4000-8000-000000000502', 'eaeaeaea-0000-4000-8000-000000000201', 0),
  ('c3c3c3c3-0000-4000-8000-000000000502', 'eaeaeaea-0000-4000-8000-000000000202', 1),
  ('c3c3c3c3-0000-4000-8000-000000000601', 'ebebebeb-0000-4000-8000-000000000101', 0),
  ('c3c3c3c3-0000-4000-8000-000000000602', 'ebebebeb-0000-4000-8000-000000000201', 0),
  ('c3c3c3c3-0000-4000-8000-000000000603', 'ebebebeb-0000-4000-8000-000000000301', 0),
  ('c3c3c3c3-0000-4000-8000-000000000603', 'ebebebeb-0000-4000-8000-000000000302', 1)
ON CONFLICT (sessao_id, questao_id) DO UPDATE SET ordem = EXCLUDED.ordem;
