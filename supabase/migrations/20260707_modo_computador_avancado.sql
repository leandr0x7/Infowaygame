-- =============================================================================
-- Modo Computador Online — práticas avançadas (enunciados, typing, imagens)
-- Atualiza todas as questões vinculadas a modo_computador_questoes
-- =============================================================================

-- ── Windows (d5) ─────────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'Em um laboratório de informática, o professor solicita que cada aluno acesse o Menu Iniciar antes de abrir qualquer programa. Observe a área de trabalho na imagem e, no simulador abaixo, abra o Menu Iniciar sem utilizar atalhos de teclado — apenas interação na interface simulada.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_start_menu",
    "mission": "Abra o Menu Iniciar para iniciar a atividade do laboratório",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "imageCaption": "Área de trabalho do Windows — localize a barra de tarefas",
    "initialState": { "startMenuOpen": false },
    "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'A coordenação pediu que os arquivos do projeto fiquem em uma pasta dedicada no Desktop. Na imagem, o Explorador mostra a estrutura de pastas do usuário. No simulador, crie uma nova pasta na área de trabalho usando o menu de contexto (clique longo em área vazia).',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "create_folder",
    "mission": "Crie uma pasta no Desktop conforme a organização solicitada",
    "noVisualHints": true,
    "contextImage": "/simulador/explorer-pastas.svg",
    "imageCaption": "Explorador de Arquivos — pasta Projetos2024 selecionada",
    "initialState": { "folderCreated": false },
    "victory": { "all": [{ "field": "folderCreated", "equals": true }] }
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000104';

UPDATE questoes SET
  enunciado = 'Para a aula de planilhas, é necessário abrir o Microsoft Excel a partir do Menu Iniciar. Consulte a imagem do ambiente Windows e execute a abertura do Excel no simulador interativo.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_excel",
    "mission": "Abra o Microsoft Excel pelo Menu Iniciar",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-intervalo-dados.svg",
    "imageCaption": "Planilha de vendas — o Excel deve estar em execução",
    "initialState": { "startMenuOpen": false, "excelOpened": false },
    "victory": { "all": [{ "field": "excelOpened", "equals": true }] }
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000106';

UPDATE questoes SET
  enunciado = 'Na planilha exibida, a célula ativa está destacada na coluna B, linha 3. Sem consultar dicas no teclado, digite exatamente a referência dessa célula no campo de prática abaixo.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "excel_cell_ref",
    "mission": "Digite a referência da célula ativa mostrada na imagem",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-barra-formulas.svg",
    "imageCaption": "Célula B3 ativa — barra de fórmulas em destaque",
    "expectedText": "B3",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'O setor administrativo padronizou pastas com o nome DOCUMENTOS em maiúsculas. Utilizando o teclado virtual, digite a palavra completa DOCUMENTOS (use Shift para as letras maiúsculas quando necessário).',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "type_documentos",
    "mission": "Digite DOCUMENTOS no teclado virtual",
    "noVisualHints": true,
    "contextImage": "/simulador/explorer-pastas.svg",
    "imageCaption": "Organização de arquivos em pastas nomeadas",
    "expectedText": "DOCUMENTOS",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000202';

UPDATE questoes SET
  enunciado = 'Ao revisar um relatório, você precisa corrigir o nome do arquivo para RELATORIO (sem acento). Digite o termo completo no teclado. Use Backspace se errar um caractere.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "type_relatorio",
    "mission": "Digite RELATORIO corretamente",
    "noVisualHints": true,
    "contextImage": "/simulador/word-ribbon-inicio.svg",
    "imageCaption": "Documento de texto em edição",
    "expectedText": "RELATORIO",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000203';

UPDATE questoes SET
  enunciado = 'Você selecionou um trecho de texto na planilha e precisa copiá-lo para outra célula. Execute o atalho padrão do Windows para copiar (segure Control e pressione C, na ordem correta). Nenhuma tecla será destacada — memorize o atalho.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "shortcut_ctrl_c",
    "mission": "Execute o atalho Ctrl + C",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-intervalo-dados.svg",
    "imageCaption": "Intervalo de dados selecionado para cópia",
    "expectedKeys": ["Control", "C"],
    "requireOrder": true
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000204';

UPDATE questoes SET
  enunciado = 'Para abrir rapidamente o Menu Iniciar sem usar o mouse, o Windows oferece uma tecla dedicada no teclado. Pressione apenas a tecla Windows (⊞) no teclado virtual, conforme o padrão do sistema.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "press_win_key",
    "mission": "Pressione a tecla Windows",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "imageCaption": "Barra de tarefas com botão Iniciar centralizado",
    "expectedKeys": ["Meta"]
  }'::jsonb
WHERE id = 'd5d5d5d5-0000-4000-8000-000000000205';

-- ── IPD (e6) ─────────────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'A disciplina de Introdução à Informática exige que cada aluno organize o Desktop criando uma pasta antes da primeira entrega. No simulador, crie uma nova pasta na área de trabalho. Consulte a imagem do Explorador para entender a hierarquia de diretórios.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "create_folder",
    "mission": "Crie uma pasta no Desktop",
    "noVisualHints": true,
    "contextImage": "/simulador/explorer-pastas.svg",
    "imageCaption": "Estrutura de pastas no Explorador de Arquivos",
    "initialState": { "folderCreated": false },
    "victory": { "all": [{ "field": "folderCreated", "equals": true }] }
  }'::jsonb
WHERE id = 'e6e6e6e6-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'O professor cadastrou a turma com o código TURMA2024. Digite exatamente esse identificador no teclado virtual para registrar presença no sistema simulado.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "ipd_turma_code",
    "mission": "Digite o código TURMA2024",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "expectedText": "TURMA2024",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e6e6e6e6-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'Em hardware, a sigla USB identifica a porta universal serial. Digite USB em letras maiúsculas no teclado, usando Shift quando necessário.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "ipd_usb",
    "mission": "Digite USB em maiúsculas",
    "noVisualHints": true,
    "expectedText": "USB",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e6e6e6e6-0000-4000-8000-000000000202';

UPDATE questoes SET
  enunciado = 'Antes de instalar um programa, o técnico de TI orienta abrir o Menu Iniciar para verificar aplicativos instalados. Reproduza essa ação no simulador Windows.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_start_menu",
    "mission": "Abra o Menu Iniciar",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "initialState": { "startMenuOpen": false },
    "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
  }'::jsonb
WHERE id = 'e6e6e6e6-0000-4000-8000-000000000301';

-- ── Segurança (e7) ───────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'Ao se ausentar do computador em ambiente corporativo, a política de segurança exige bloqueio imediato da sessão. Execute o atalho Windows + L no teclado virtual, na ordem correta, sem ajuda visual nas teclas.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "shortcut_win_l",
    "mission": "Execute Windows + L para bloquear",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "imageCaption": "Estação de trabalho — bloqueio obrigatório ao ausentar-se",
    "expectedKeys": ["Meta", "L"],
    "requireOrder": true
  }'::jsonb
WHERE id = 'e7e7e7e7-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'Protocolos seguros de navegação utilizam o prefixo HTTPS. Digite HTTPS no teclado para configurar o endereço do portal institucional simulado.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "seg_https",
    "mission": "Digite HTTPS",
    "noVisualHints": true,
    "expectedText": "HTTPS",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e7e7e7e7-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'Para copiar uma senha temporária exibida na tela de treinamento, utilize o atalho padrão de cópia do Windows. Pressione Control e em seguida C, sem dicas visuais no teclado.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "shortcut_ctrl_c_seg",
    "mission": "Execute Ctrl + C",
    "noVisualHints": true,
    "expectedKeys": ["Control", "C"],
    "requireOrder": true
  }'::jsonb
WHERE id = 'e7e7e7e7-0000-4000-8000-000000000301';

-- ── Word (e8) ────────────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'O trabalho de conclusão deve ser redigido no Microsoft Word. Observe a interface na imagem e abra o Word pelo Menu Iniciar no simulador.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_word",
    "mission": "Abra o Microsoft Word",
    "noVisualHints": true,
    "contextImage": "/simulador/word-ribbon-inicio.svg",
    "imageCaption": "Faixa Início do editor de textos",
    "initialState": { "startMenuOpen": false, "wordOpened": false },
    "victory": { "all": [{ "field": "wordOpened", "equals": true }] }
  }'::jsonb
WHERE id = 'e8e8e8e8-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'O documento na imagem ainda não foi salvo (indicador no título). Execute o atalho de teclado para Salvar sem usar o mouse. Memorize: Control + S.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "shortcut_ctrl_s",
    "mission": "Execute Ctrl + S para salvar",
    "noVisualHints": true,
    "contextImage": "/simulador/word-ribbon-inicio.svg",
    "imageCaption": "Documento não salvo — atalho de gravação",
    "expectedKeys": ["Control", "S"],
    "requireOrder": true
  }'::jsonb
WHERE id = 'e8e8e8e8-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'Trabalhos acadêmicos seguem normas ABNT. Digite a sigla ABNT em letras maiúsculas no teclado virtual para registrar o padrão de formatação do documento.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "word_abnt",
    "mission": "Digite ABNT",
    "noVisualHints": true,
    "contextImage": "/simulador/word-documento-abnt.svg",
    "imageCaption": "Documento com margens e formatação ABNT",
    "expectedText": "ABNT",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e8e8e8e8-0000-4000-8000-000000000202';

UPDATE questoes SET
  enunciado = 'O rodapé do trabalho deve conter a palavra REFERENCIAS (sem acento, conforme orientação do professor). Digite o termo completo no teclado.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "word_referencias",
    "mission": "Digite REFERENCIAS",
    "noVisualHints": true,
    "contextImage": "/simulador/word-documento-abnt.svg",
    "expectedText": "REFERENCIAS",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e8e8e8e8-0000-4000-8000-000000000301';

-- ── Excel (e9) ───────────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'A planilha de controle de estoque será editada no Excel. Com base na imagem da interface de planilha, abra o Microsoft Excel pelo Menu Iniciar no simulador.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_excel",
    "mission": "Abra o Microsoft Excel",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-intervalo-dados.svg",
    "initialState": { "startMenuOpen": false, "excelOpened": false },
    "victory": { "all": [{ "field": "excelOpened", "equals": true }] }
  }'::jsonb
WHERE id = 'e9e9e9e9-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'Na planilha de vendas, o intervalo A1:A10 contém os valores do primeiro trimestre. Digite a fórmula completa de SOMA para esse intervalo, exatamente como deve aparecer na barra de fórmulas (incluindo = e parênteses).',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "excel_soma_formula",
    "mission": "Digite a fórmula SOMA para A1:A10",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-intervalo-dados.svg",
    "imageCaption": "Intervalo A1:A10 selecionado para totalização",
    "expectedText": "=SOMA(A1:A10)",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e9e9e9e9-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'O gestor pediu para verificar o valor na célula B3 da planilha exibida. Digite somente a referência da célula ativa, sem espaços adicionais.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "excel_b3_ref",
    "mission": "Digite a referência B3",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-barra-formulas.svg",
    "expectedText": "B3",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'e9e9e9e9-0000-4000-8000-000000000202';

-- ── PowerPoint (ea) ────────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'A apresentação do seminário será montada no PowerPoint. Abra o aplicativo pelo Menu Iniciar no simulador, consultando a área de trabalho na imagem de contexto.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_powerpoint",
    "mission": "Abra o Microsoft PowerPoint",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "initialState": { "startMenuOpen": false, "powerpointOpened": false },
    "victory": { "all": [{ "field": "powerpointOpened", "equals": true }] }
  }'::jsonb
WHERE id = 'eaeaeaea-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'Cada apresentação deve ser identificada pelo código SLIDES2024 no cabeçalho interno. Digite esse código no teclado virtual.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "ppt_slides_code",
    "mission": "Digite SLIDES2024",
    "noVisualHints": true,
    "expectedText": "SLIDES2024",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'eaeaeaea-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'Para desfazer a última formatação aplicada ao slide, o atalho padrão é Control + Z. Execute-o no teclado na ordem correta, sem destaque visual nas teclas.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "shortcut_ctrl_z",
    "mission": "Execute Ctrl + Z",
    "noVisualHints": true,
    "expectedKeys": ["Control", "Z"],
    "requireOrder": true
  }'::jsonb
WHERE id = 'eaeaeaea-0000-4000-8000-000000000202';

-- ── Workspace (eb) ─────────────────────────────────────────────────────────────

UPDATE questoes SET
  enunciado = 'No ambiente de produtividade em nuvem, o primeiro passo no computador local é acessar o Menu Iniciar para abrir o navegador ou aplicativos. Reproduza a abertura do Menu Iniciar no simulador.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_start_menu",
    "mission": "Abra o Menu Iniciar",
    "noVisualHints": true,
    "contextImage": "/simulador/windows-desktop-context.svg",
    "initialState": { "startMenuOpen": false },
    "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
  }'::jsonb
WHERE id = 'ebebebeb-0000-4000-8000-000000000101';

UPDATE questoes SET
  enunciado = 'A planilha compartilhada na nuvem será editada localmente no Excel antes do upload. Abra o Excel pelo Menu Iniciar conforme a imagem de referência.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "scenarioId": "open_excel",
    "mission": "Abra o Excel para editar arquivo na nuvem",
    "noVisualHints": true,
    "contextImage": "/simulador/excel-intervalo-dados.svg",
    "initialState": { "startMenuOpen": false, "excelOpened": false },
    "victory": { "all": [{ "field": "excelOpened", "equals": true }] }
  }'::jsonb
WHERE id = 'ebebebeb-0000-4000-8000-000000000201';

UPDATE questoes SET
  enunciado = 'Para colar um link do Google Drive em um documento, primeiro copie o endereço com Control + C. Execute o atalho de cópia no teclado virtual.',
  dificuldade = 'intermediario',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "shortcut",
    "scenarioId": "workspace_ctrl_c",
    "mission": "Execute Ctrl + C",
    "noVisualHints": true,
    "expectedKeys": ["Control", "C"],
    "requireOrder": true
  }'::jsonb
WHERE id = 'ebebebeb-0000-4000-8000-000000000301';

UPDATE questoes SET
  enunciado = 'Serviços em nuvem exigem conexão segura. Digite a palavra CLOUD no teclado para registrar o ambiente de armazenamento configurado na turma.',
  dificuldade = 'avancado',
  configuracao_pratica = '{
    "mode": "keyboard",
    "practiceKind": "typing",
    "scenarioId": "workspace_cloud",
    "mission": "Digite CLOUD",
    "noVisualHints": true,
    "expectedText": "CLOUD",
    "showTypedBuffer": true,
    "caseSensitive": true
  }'::jsonb
WHERE id = 'ebebebeb-0000-4000-8000-000000000302';
