-- Aproveitamento do PDF "perguntas para o jogo":
-- 21 questões NOVAS nas trilhas + 25 VARIANTES (lacuna/blocos) de temas já existentes.
-- Idempotente (ON CONFLICT / NOT EXISTS).

-- ═══════════════════════════════════════════════════════════════════════════
-- A) 21 QUESTÕES NOVAS
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  -- IPD
  ('c7c7c7c7-0000-4000-8000-000000000001', 'a4a4a4a4-0000-4000-8000-000000000005', 'ipd',
   'O teclado pode ser dividido em _____ partes principais.',
   'complete_lacuna', 5,
   'O teclado costuma ser dividido em 3 partes principais: alfanumérica, numérica e de funções.',
   '⌨️', 'basico'),
  ('c7c7c7c7-0000-4000-8000-000000000002', 'a4a4a4a4-0000-4000-8000-000000000005', 'ipd',
   'O botão direito do mouse é o botão padrão para selecionar e abrir arquivos.',
   'verdadeiro_falso', 6,
   'Falso. O botão esquerdo é o padrão para selecionar e abrir; o direito abre o menu de contexto.',
   '🖱️', 'basico'),
  ('c7c7c7c7-0000-4000-8000-000000000003', 'a4a4a4a4-0000-4000-8000-000000000005', 'ipd',
   'A tecla SHIFT é usada para alternar entre letras maiúsculas e minúsculas ou acessar caracteres superiores das teclas.',
   'verdadeiro_falso', 7,
   'Verdadeiro. O Shift ativa maiúsculas temporariamente e os símbolos da parte de cima das teclas.',
   '⌨️', 'basico'),

  -- Windows
  ('c7c7c7c7-0000-4000-8000-000000000004', 'a4a4a4a4-0000-4000-8000-000000000009', 'windows',
   'O atalho ALT + ENTER exibe as propriedades de um item selecionado.',
   'verdadeiro_falso', 5,
   'Verdadeiro. Alt + Enter abre a janela de Propriedades do item selecionado no Explorador.',
   '📋', 'avancado'),
  ('c7c7c7c7-0000-4000-8000-000000000005', 'a4a4a4a4-0000-4000-8000-000000000009', 'windows',
   'O atalho para abrir o Gerenciador de Tarefas é Ctrl + Shift + _____.',
   'complete_lacuna', 6,
   'Ctrl + Shift + Esc abre o Gerenciador de Tarefas diretamente.',
   '🧰', 'intermediario'),
  ('c7c7c7c7-0000-4000-8000-000000000006', 'a4a4a4a4-0000-4000-8000-000000000008', 'windows',
   'No Windows 11, é possível criar múltiplas áreas de trabalho virtuais usando Win + Ctrl + D.',
   'verdadeiro_falso', 5,
   'Verdadeiro. Win + Ctrl + D cria uma nova área de trabalho virtual.',
   '🖥️', 'avancado'),

  -- Word
  ('c7c7c7c7-0000-4000-8000-000000000007', 'a4a4a4a4-0000-4000-8000-000000000021', 'word',
   'O controle de _____ permite aumentar ou diminuir a visualização da folha.',
   'complete_lacuna', 5,
   'O Zoom controla o tamanho da visualização do documento na tela.',
   '🔍', 'basico'),
  ('c7c7c7c7-0000-4000-8000-000000000008', 'a4a4a4a4-0000-4000-8000-000000000021', 'word',
   'Qual comando gera automaticamente parágrafos de texto para teste?',
   'multipla_escolha', 6,
   'O comando =RAND() insere parágrafos de texto de exemplo no Word.',
   '📝', 'intermediario'),
  ('c7c7c7c7-0000-4000-8000-000000000009', 'a4a4a4a4-0000-4000-8000-000000000026', 'word',
   'Para proteger um documento com senha, acessamos as opções de _____ do arquivo.',
   'complete_lacuna', 5,
   'A proteção por senha fica nas opções de Segurança/Proteção do arquivo (Arquivo → Informações).',
   '🔒', 'avancado'),

  -- Excel
  ('c7c7c7c7-0000-4000-8000-000000000010', 'a4a4a4a4-0000-4000-8000-000000000029', 'excel',
   'O símbolo de "ponto e vírgula" (;) em uma fórmula significa _____.',
   'complete_lacuna', 5,
   'Na versão em português do Excel, o ponto e vírgula separa argumentos ("e" / um e outro).',
   '➗', 'intermediario'),

  -- PowerPoint
  ('c7c7c7c7-0000-4000-8000-000000000011', 'a4a4a4a4-0000-4000-8000-000000000035', 'powerpoint',
   'O painel lateral que mostra miniaturas dos slides chama-se Painel de _____.',
   'complete_lacuna', 5,
   'O Painel de Miniaturas fica à esquerda e ajuda a navegar e reorganizar os slides.',
   '🖼️', 'basico'),
  ('c7c7c7c7-0000-4000-8000-000000000012', 'a4a4a4a4-0000-4000-8000-000000000035', 'powerpoint',
   'O PowerPoint só funciona no sistema operacional Windows.',
   'verdadeiro_falso', 6,
   'Falso. Existe versão para Mac e alternativas; o conceito de apresentação não é exclusivo do Windows.',
   '💻', 'intermediario'),

  -- Segurança
  ('c7c7c7c7-0000-4000-8000-000000000013', 'a4a4a4a4-0000-4000-8000-000000000018', 'seguranca_informacao',
   'A verificação em duas etapas é conhecida pela sigla _____.',
   'complete_lacuna', 5,
   '2FA (Two-Factor Authentication) adiciona uma segunda camada além da senha.',
   '🔐', 'intermediario'),
  ('c7c7c7c7-0000-4000-8000-000000000014', 'a4a4a4a4-0000-4000-8000-000000000019', 'seguranca_informacao',
   'O malware que grava tudo o que o usuário digita no teclado chama-se _____.',
   'complete_lacuna', 5,
   'O keylogger registra teclas digitadas para roubar senhas e dados.',
   '🕵️', 'avancado'),
  ('c7c7c7c7-0000-4000-8000-000000000015', 'a4a4a4a4-0000-4000-8000-000000000020', 'seguranca_informacao',
   'Qual lei brasileira regula a proteção de dados pessoais?',
   'multipla_escolha', 7,
   'A LGPD (Lei Geral de Proteção de Dados) regula o tratamento de dados pessoais no Brasil.',
   '⚖️', 'avancado'),
  ('c7c7c7c7-0000-4000-8000-000000000016', 'a4a4a4a4-0000-4000-8000-000000000018', 'seguranca_informacao',
   'O site usado para verificar se seu e-mail foi exposto em vazamentos de dados chama-se "Have I Been _____".',
   'complete_lacuna', 6,
   'Have I Been Pwned permite checar se um e-mail apareceu em vazamentos conhecidos.',
   '🌐', 'avancado'),

  -- Workspace
  ('c7c7c7c7-0000-4000-8000-000000000017', 'a4a4a4a4-0000-4000-8000-000000000041', 'workspace',
   'Qual o limite de armazenamento gratuito padrão em uma conta Google pessoal?',
   'multipla_escolha', 5,
   'Contas Google pessoais costumam ter 15 GB compartilhados entre Drive, Gmail e Fotos.',
   '☁️', 'intermediario'),
  ('c7c7c7c7-0000-4000-8000-000000000018', 'a4a4a4a4-0000-4000-8000-000000000041', 'workspace',
   'O aplicativo de planilhas do Google chama-se Google _____.',
   'complete_lacuna', 6,
   'Google Sheets (Planilhas) é a planilha eletrônica do Workspace.',
   '📊', 'basico'),
  ('c7c7c7c7-0000-4000-8000-000000000019', 'a4a4a4a4-0000-4000-8000-000000000040', 'workspace',
   'Para criar formulários e pesquisas online, usamos o Google _____.',
   'complete_lacuna', 5,
   'Google Forms cria formulários, quizzes e pesquisas com respostas na nuvem.',
   '📋', 'basico'),
  ('c7c7c7c7-0000-4000-8000-000000000020', 'a4a4a4a4-0000-4000-8000-000000000041', 'workspace',
   'O "Histórico de Versões" permite recuperar o que foi escrito em um documento dias atrás.',
   'verdadeiro_falso', 7,
   'Verdadeiro. O histórico de versões do Docs permite restaurar estados anteriores do arquivo.',
   '⏪', 'intermediario'),
  ('c7c7c7c7-0000-4000-8000-000000000021', 'a4a4a4a4-0000-4000-8000-000000000020', 'seguranca_informacao',
   'Cerca de 60% das empresas já sofreram algum tipo de ataque cibernético.',
   'verdadeiro_falso', 8,
   'Verdadeiro segundo estatísticas amplamente citadas em materiais de conscientização — a maioria das organizações já enfrentou incidentes.',
   '📉', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- 001 lacuna teclado
  ('c7c7c7c7-0000-4000-8000-000000000001'::uuid, '3', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000001'::uuid, '2', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000001'::uuid, '5', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000001'::uuid, '10', false, 3),
  -- 002 VF botão direito
  ('c7c7c7c7-0000-4000-8000-000000000002'::uuid, 'Verdadeiro', false, 0),
  ('c7c7c7c7-0000-4000-8000-000000000002'::uuid, 'Falso', true, 1),
  -- 003 VF SHIFT
  ('c7c7c7c7-0000-4000-8000-000000000003'::uuid, 'Verdadeiro', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000003'::uuid, 'Falso', false, 1),
  -- 004 VF Alt+Enter
  ('c7c7c7c7-0000-4000-8000-000000000004'::uuid, 'Verdadeiro', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000004'::uuid, 'Falso', false, 1),
  -- 005 lacuna Esc
  ('c7c7c7c7-0000-4000-8000-000000000005'::uuid, 'Esc', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000005'::uuid, 'Del', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000005'::uuid, 'Tab', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000005'::uuid, 'Enter', false, 3),
  -- 006 VF áreas virtuais
  ('c7c7c7c7-0000-4000-8000-000000000006'::uuid, 'Verdadeiro', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000006'::uuid, 'Falso', false, 1),
  -- 007 Zoom
  ('c7c7c7c7-0000-4000-8000-000000000007'::uuid, 'Zoom', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000007'::uuid, 'Régua', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000007'::uuid, 'Margem', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000007'::uuid, 'Layout', false, 3),
  -- 008 RAND
  ('c7c7c7c7-0000-4000-8000-000000000008'::uuid, '=RAND()', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000008'::uuid, '=TEXTO()', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000008'::uuid, '=WORD()', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000008'::uuid, '=TESTE()', false, 3),
  -- 009 proteção
  ('c7c7c7c7-0000-4000-8000-000000000009'::uuid, 'Segurança', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000009'::uuid, 'Design', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000009'::uuid, 'Revisão', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000009'::uuid, 'Exibir', false, 3),
  -- 010 ;
  ('c7c7c7c7-0000-4000-8000-000000000010'::uuid, 'e', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000010'::uuid, 'até', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000010'::uuid, 'dividir', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000010'::uuid, 'multiplicar', false, 3),
  -- 011 miniaturas
  ('c7c7c7c7-0000-4000-8000-000000000011'::uuid, 'Miniaturas', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000011'::uuid, 'Transições', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000011'::uuid, 'Animações', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000011'::uuid, 'Notas', false, 3),
  -- 012 PPT só Windows
  ('c7c7c7c7-0000-4000-8000-000000000012'::uuid, 'Verdadeiro', false, 0),
  ('c7c7c7c7-0000-4000-8000-000000000012'::uuid, 'Falso', true, 1),
  -- 013 2FA
  ('c7c7c7c7-0000-4000-8000-000000000013'::uuid, '2FA', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000013'::uuid, 'VPN', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000013'::uuid, 'HTTP', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000013'::uuid, 'PDF', false, 3),
  -- 014 keylogger
  ('c7c7c7c7-0000-4000-8000-000000000014'::uuid, 'Keylogger', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000014'::uuid, 'Firewall', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000014'::uuid, 'Cookie', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000014'::uuid, 'Spam', false, 3),
  -- 015 LGPD
  ('c7c7c7c7-0000-4000-8000-000000000015'::uuid, 'LGPD (Lei Geral de Proteção de Dados)', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000015'::uuid, 'Código Penal', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000015'::uuid, 'Lei do Software', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000015'::uuid, 'Marco Civil da Internet', false, 3),
  -- 016 Pwned
  ('c7c7c7c7-0000-4000-8000-000000000016'::uuid, 'Pwned', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000016'::uuid, 'Hacked', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000016'::uuid, 'Stolen', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000016'::uuid, 'Leaked', false, 3),
  -- 017 15GB
  ('c7c7c7c7-0000-4000-8000-000000000017'::uuid, '15 GB', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000017'::uuid, '5 GB', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000017'::uuid, '50 GB', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000017'::uuid, 'Ilimitado', false, 3),
  -- 018 Sheets
  ('c7c7c7c7-0000-4000-8000-000000000018'::uuid, 'Sheets', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000018'::uuid, 'Docs', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000018'::uuid, 'Slides', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000018'::uuid, 'Keep', false, 3),
  -- 019 Forms
  ('c7c7c7c7-0000-4000-8000-000000000019'::uuid, 'Forms', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000019'::uuid, 'Meet', false, 1),
  ('c7c7c7c7-0000-4000-8000-000000000019'::uuid, 'Maps', false, 2),
  ('c7c7c7c7-0000-4000-8000-000000000019'::uuid, 'Chrome', false, 3),
  -- 020 histórico
  ('c7c7c7c7-0000-4000-8000-000000000020'::uuid, 'Verdadeiro', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000020'::uuid, 'Falso', false, 1),
  -- 021 60%
  ('c7c7c7c7-0000-4000-8000-000000000021'::uuid, 'Verdadeiro', true, 0),
  ('c7c7c7c7-0000-4000-8000-000000000021'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- ═══════════════════════════════════════════════════════════════════════════
-- B) 25 VARIANTES (mesmo tema → lacuna / ordenação de blocos)
-- ═══════════════════════════════════════════════════════════════════════════

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
  ('d7d7d7d7-0000-4000-8000-000000000001', 'a5a5a5a5-0000-4000-8000-000000000006', 'complete_lacuna',
   'A parte física do computador (gabinete, teclado, monitor) é chamada de _____.',
   'Hardware é a parte física; software é a parte lógica.', 2, 2, '{"gabarito":"Hardware"}'),
  ('d7d7d7d7-0000-4000-8000-000000000002', 'a5a5a5a5-0000-4000-8000-000000000018', 'complete_lacuna',
   'A peça principal onde todos os componentes são instalados chama-se _____.',
   'A placa-mãe conecta e integra CPU, memória e demais componentes.', 2, 2, '{"gabarito":"Placa-mãe"}'),
  ('d7d7d7d7-0000-4000-8000-000000000003', 'a5a5a5a5-0000-4000-8000-000000000021', 'complete_lacuna',
   'O periférico usado principalmente para selecionar itens na tela é o _____.',
   'O mouse é o periférico de entrada padrão para apontar e selecionar.', 2, 2, '{"gabarito":"Mouse"}'),
  ('d7d7d7d7-0000-4000-8000-000000000004', 'a5a5a5a5-0000-4000-8000-000000000016', 'complete_lacuna',
   'A sigla CPU significa Central _____ Unit (Unidade Central de Processamento).',
   'CPU = Central Processing Unit, o "cérebro" do computador.', 3, 2, '{"gabarito":"Processing"}'),
  ('d7d7d7d7-0000-4000-8000-000000000005', 'a5a5a5a5-0000-4000-8000-000000000013', 'complete_lacuna',
   'O dispositivo com bateria que mantém o PC ligado na falta de energia é o _____.',
   'O nobreak (UPS) fornece energia de reserva; o estabilizador só regula a tensão.', 2, 2, '{"gabarito":"Nobreak"}'),
  ('d7d7d7d7-0000-4000-8000-000000000006', 'a5a5a5a5-0000-4000-8000-000000000040', 'ordenacao_blocos',
   'Ordene os passos para apagar um arquivo usando a Lixeira:',
   'Selecionar → arrastar/Delete → Lixeira → esvaziar (se quiser permanente).', 3, 2, '{}'),
  ('d7d7d7d7-0000-4000-8000-000000000007', 'a5a5a5a5-0000-4000-8000-000000000038', 'complete_lacuna',
   'O botão que esconde a janela na barra de tarefas (sem fechar o programa) é o _____.',
   'Minimizar esconde; maximizar amplia; fechar encerra.', 2, 2, '{"gabarito":"Minimizar"}'),
  ('d7d7d7d7-0000-4000-8000-000000000008', 'a5a5a5a5-0000-4000-8000-000000000047', 'complete_lacuna',
   'O atalho para desfazer a última ação no Windows é Ctrl + _____.',
   'Ctrl + Z desfaz a última ação na maioria dos programas.', 2, 2, '{"gabarito":"Z"}'),
  ('d7d7d7d7-0000-4000-8000-000000000009', 'a5a5a5a5-0000-4000-8000-000000000051', 'complete_lacuna',
   'Para excluir um arquivo permanentemente sem passar pela lixeira, usa-se _____.',
   'Shift + Delete remove direto, sem enviar à Lixeira.', 3, 2, '{"gabarito":"Shift + Delete"}'),
  ('d7d7d7d7-0000-4000-8000-000000000010', 'a5a5a5a5-0000-4000-8000-000000000063', 'complete_lacuna',
   'A computação que permite acessar arquivos de qualquer lugar com internet é a computação em _____.',
   'Nuvem (cloud) armazena e sincroniza arquivos online.', 2, 2, '{"gabarito":"nuvem"}'),
  ('d7d7d7d7-0000-4000-8000-000000000011', 'a5a5a5a5-0000-4000-8000-000000000107', 'complete_lacuna',
   'O Microsoft Word serve para criar e editar _____, não planilhas.',
   'Word = textos/documentos; planilhas são do Excel.', 2, 2, '{"gabarito":"textos"}'),
  ('d7d7d7d7-0000-4000-8000-000000000012', 'a5a5a5a5-0000-4000-8000-000000000113', 'complete_lacuna',
   'Para centralizar um título, usamos o alinhamento _____.',
   'Alinhamento centralizado (Centro) deixa o título no meio da linha.', 2, 2, '{"gabarito":"centralizado"}'),
  ('d7d7d7d7-0000-4000-8000-000000000013', 'a5a5a5a5-0000-4000-8000-000000000141', 'complete_lacuna',
   'Links clicáveis para sites ou e-mails dentro do documento são chamados de _____.',
   'Hiperlinks conectam o texto a páginas, e-mails ou outras partes do documento.', 2, 2, '{"gabarito":"Hiperlinks"}'),
  ('d7d7d7d7-0000-4000-8000-000000000014', 'a5a5a5a5-0000-4000-8000-000000000145', 'complete_lacuna',
   'No Excel, o cruzamento de uma linha com uma coluna forma uma _____.',
   'Célula = encontro de linha e coluna (ex.: B3).', 2, 2, '{"gabarito":"célula"}'),
  ('d7d7d7d7-0000-4000-8000-000000000015', 'a5a5a5a5-0000-4000-8000-000000000149', 'complete_lacuna',
   'Toda fórmula no Excel deve começar com o sinal _____.',
   'O sinal de igual (=) inicia qualquer fórmula.', 2, 2, '{"gabarito":"="}'),
  ('d7d7d7d7-0000-4000-8000-000000000016', 'a5a5a5a5-0000-4000-8000-000000000154', 'ordenacao_blocos',
   'Ordene as partes da fórmula para somar o intervalo A1 até A10:',
   'A ordem correta é = SOMA ( A1:A10 ).', 3, 2, '{}'),
  ('d7d7d7d7-0000-4000-8000-000000000017', 'a5a5a5a5-0000-4000-8000-000000000156', 'complete_lacuna',
   'A função que retorna o maior valor de uma lista é _____.',
   'MÁXIMO (ou MAX) devolve o maior número do intervalo.', 2, 2, '{"gabarito":"MÁXIMO"}'),
  ('d7d7d7d7-0000-4000-8000-000000000018', 'a5a5a5a5-0000-4000-8000-000000000131', 'complete_lacuna',
   'Para unir várias células em uma só usamos o comando _____ e Centralizar.',
   'Mesclar e Centralizar combina células adjacentes.', 2, 2, '{"gabarito":"Mesclar"}'),
  ('d7d7d7d7-0000-4000-8000-000000000019', 'a5a5a5a5-0000-4000-8000-000000000181', 'complete_lacuna',
   'Cada "página" de uma apresentação do PowerPoint é chamada de _____.',
   'Slide é a unidade básica de uma apresentação.', 2, 2, '{"gabarito":"Slide"}'),
  ('d7d7d7d7-0000-4000-8000-000000000020', 'a5a5a5a5-0000-4000-8000-000000000206', 'ordenacao_blocos',
   'Ordene os passos para inserir uma imagem em um slide:',
   'Abrir o slide → guia Inserir → Imagens → escolher o arquivo.', 3, 2, '{}'),
  ('d7d7d7d7-0000-4000-8000-000000000021', 'a5a5a5a5-0000-4000-8000-000000000195', 'complete_lacuna',
   'Para música de fundo tocar em vários slides, marque "Executar entre _____".',
   'A opção "Executar entre slides" mantém o áudio durante a apresentação.', 3, 2, '{"gabarito":"slides"}'),
  ('d7d7d7d7-0000-4000-8000-000000000022', 'a5a5a5a5-0000-4000-8000-000000000095', 'complete_lacuna',
   'Programas maliciosos criados para causar danos são chamados genericamente de _____.',
   'Malware é o termo guarda-chuva para vírus, trojans, ransomware etc.', 2, 2, '{"gabarito":"Malware"}'),
  ('d7d7d7d7-0000-4000-8000-000000000023', 'a5a5a5a5-0000-4000-8000-000000000091', 'ordenacao_blocos',
   'Ordene as características de uma senha forte (da mais básica à completa):',
   'Longa → misturar letras → números → símbolos.', 3, 2, '{}'),
  ('d7d7d7d7-0000-4000-8000-000000000024', 'a5a5a5a5-0000-4000-8000-000000000093', 'complete_lacuna',
   'Informações falsas compartilhadas para manipular opiniões são chamadas de Fake _____.',
   'Fake News / desinformação espalham mentiras para influenciar pessoas.', 2, 2, '{"gabarito":"News"}'),
  ('d7d7d7d7-0000-4000-8000-000000000025', 'a5a5a5a5-0000-4000-8000-000000000215', 'ordenacao_blocos',
   'Ordene os passos para compartilhar uma pasta no Google Drive:',
   'Abrir Drive → selecionar pasta → Compartilhar → definir permissão → enviar.', 3, 2, '{}')
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (variante_id, texto, correta, ordem)
SELECT v.variante_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- 001 Hardware
  ('d7d7d7d7-0000-4000-8000-000000000001'::uuid, 'Hardware', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000001'::uuid, 'Software', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000001'::uuid, 'Firmware', false, 2),
  -- 002 Placa-mãe
  ('d7d7d7d7-0000-4000-8000-000000000002'::uuid, 'Placa-mãe', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000002'::uuid, 'Fonte', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000002'::uuid, 'Gabinete', false, 2),
  -- 003 Mouse
  ('d7d7d7d7-0000-4000-8000-000000000003'::uuid, 'Mouse', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000003'::uuid, 'Monitor', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000003'::uuid, 'Impressora', false, 2),
  -- 004 Processing
  ('d7d7d7d7-0000-4000-8000-000000000004'::uuid, 'Processing', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000004'::uuid, 'Personal', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000004'::uuid, 'Power', false, 2),
  -- 005 Nobreak
  ('d7d7d7d7-0000-4000-8000-000000000005'::uuid, 'Nobreak', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000005'::uuid, 'Estabilizador', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000005'::uuid, 'Filtro de linha', false, 2),
  -- 006 Lixeira blocos
  ('d7d7d7d7-0000-4000-8000-000000000006'::uuid, 'Selecionar o arquivo', true, 1),
  ('d7d7d7d7-0000-4000-8000-000000000006'::uuid, 'Enviar para a Lixeira (Delete)', true, 2),
  ('d7d7d7d7-0000-4000-8000-000000000006'::uuid, 'Esvaziar a Lixeira se quiser apagar de vez', true, 3),
  -- 007 Minimizar
  ('d7d7d7d7-0000-4000-8000-000000000007'::uuid, 'Minimizar', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000007'::uuid, 'Maximizar', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000007'::uuid, 'Fechar', false, 2),
  -- 008 Z
  ('d7d7d7d7-0000-4000-8000-000000000008'::uuid, 'Z', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000008'::uuid, 'Y', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000008'::uuid, 'X', false, 2),
  -- 009 Shift+Delete
  ('d7d7d7d7-0000-4000-8000-000000000009'::uuid, 'Shift + Delete', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000009'::uuid, 'Ctrl + Delete', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000009'::uuid, 'Alt + Delete', false, 2),
  -- 010 nuvem
  ('d7d7d7d7-0000-4000-8000-000000000010'::uuid, 'nuvem', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000010'::uuid, 'rede local', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000010'::uuid, 'pen drive', false, 2),
  -- 011 textos
  ('d7d7d7d7-0000-4000-8000-000000000011'::uuid, 'textos', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000011'::uuid, 'planilhas', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000011'::uuid, 'bancos de dados', false, 2),
  -- 012 centralizado
  ('d7d7d7d7-0000-4000-8000-000000000012'::uuid, 'centralizado', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000012'::uuid, 'justificado', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000012'::uuid, 'à direita', false, 2),
  -- 013 Hiperlinks
  ('d7d7d7d7-0000-4000-8000-000000000013'::uuid, 'Hiperlinks', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000013'::uuid, 'Marcadores', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000013'::uuid, 'Notas de rodapé', false, 2),
  -- 014 célula
  ('d7d7d7d7-0000-4000-8000-000000000014'::uuid, 'célula', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000014'::uuid, 'planilha', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000014'::uuid, 'aba', false, 2),
  -- 015 =
  ('d7d7d7d7-0000-4000-8000-000000000015'::uuid, '=', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000015'::uuid, '+', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000015'::uuid, '*', false, 2),
  -- 016 SOMA blocos
  ('d7d7d7d7-0000-4000-8000-000000000016'::uuid, '=', true, 1),
  ('d7d7d7d7-0000-4000-8000-000000000016'::uuid, 'SOMA', true, 2),
  ('d7d7d7d7-0000-4000-8000-000000000016'::uuid, '(A1:A10)', true, 3),
  -- 017 MÁXIMO
  ('d7d7d7d7-0000-4000-8000-000000000017'::uuid, 'MÁXIMO', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000017'::uuid, 'MÍNIMO', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000017'::uuid, 'MÉDIA', false, 2),
  -- 018 Mesclar
  ('d7d7d7d7-0000-4000-8000-000000000018'::uuid, 'Mesclar', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000018'::uuid, 'Dividir', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000018'::uuid, 'Ocultar', false, 2),
  -- 019 Slide
  ('d7d7d7d7-0000-4000-8000-000000000019'::uuid, 'Slide', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000019'::uuid, 'Folha', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000019'::uuid, 'Página Inicial', false, 2),
  -- 020 inserir imagem
  ('d7d7d7d7-0000-4000-8000-000000000020'::uuid, 'Abrir o slide desejado', true, 1),
  ('d7d7d7d7-0000-4000-8000-000000000020'::uuid, 'Ir à guia Inserir', true, 2),
  ('d7d7d7d7-0000-4000-8000-000000000020'::uuid, 'Escolher Imagens e selecionar o arquivo', true, 3),
  -- 021 slides
  ('d7d7d7d7-0000-4000-8000-000000000021'::uuid, 'slides', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000021'::uuid, 'notas', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000021'::uuid, 'temas', false, 2),
  -- 022 Malware
  ('d7d7d7d7-0000-4000-8000-000000000022'::uuid, 'Malware', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000022'::uuid, 'Firmware', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000022'::uuid, 'Freeware', false, 2),
  -- 023 senha forte
  ('d7d7d7d7-0000-4000-8000-000000000023'::uuid, 'Ser longa', true, 1),
  ('d7d7d7d7-0000-4000-8000-000000000023'::uuid, 'Misturar letras maiúsculas e minúsculas', true, 2),
  ('d7d7d7d7-0000-4000-8000-000000000023'::uuid, 'Incluir números', true, 3),
  ('d7d7d7d7-0000-4000-8000-000000000023'::uuid, 'Incluir símbolos', true, 4),
  -- 024 News
  ('d7d7d7d7-0000-4000-8000-000000000024'::uuid, 'News', true, 0),
  ('d7d7d7d7-0000-4000-8000-000000000024'::uuid, 'Mail', false, 1),
  ('d7d7d7d7-0000-4000-8000-000000000024'::uuid, 'Link', false, 2),
  -- 025 Drive compartilhar
  ('d7d7d7d7-0000-4000-8000-000000000025'::uuid, 'Abrir o Google Drive', true, 1),
  ('d7d7d7d7-0000-4000-8000-000000000025'::uuid, 'Selecionar a pasta', true, 2),
  ('d7d7d7d7-0000-4000-8000-000000000025'::uuid, 'Clicar em Compartilhar e definir permissão', true, 3)
) AS v(variante_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM variante_alternativas va
  WHERE va.variante_id = v.variante_id AND va.ordem = v.ordem
);
