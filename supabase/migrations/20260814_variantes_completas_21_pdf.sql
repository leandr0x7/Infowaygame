-- Padrão completo nas 21 questões novas do PDF:
-- para cada origem, cria as 2 formas faltantes (ME/VF ↔ lacuna ↔ blocos).
-- Total: +42 variantes (21×2).

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
  -- 001 teclado (origem lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000001', 'c7c7c7c7-0000-4000-8000-000000000001', 'multipla_escolha',
   'Em quantas partes principais o teclado costuma ser dividido?',
   'Alfanumérica, numérica e de funções — 3 partes principais.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000002', 'c7c7c7c7-0000-4000-8000-000000000001', 'ordenacao_blocos',
   'Ordene as 3 partes principais do teclado (da esquerda para a área comum de digitação até as teclas especiais):',
   'Área alfanumérica → teclado numérico → teclas de função (visão didática do material).', 3, 2, '{}'),

  -- 002 botão direito (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000003', 'c7c7c7c7-0000-4000-8000-000000000002', 'complete_lacuna',
   'O botão _____ do mouse é o padrão para selecionar e abrir arquivos.',
   'O botão esquerdo seleciona/abre; o direito abre o menu de contexto.', 2, 1, '{"gabarito":"esquerdo"}'),
  ('f7f7f7f7-0000-4000-8000-000000000004', 'c7c7c7c7-0000-4000-8000-000000000002', 'ordenacao_blocos',
   'Ordene o uso correto dos botões do mouse ao abrir um arquivo:',
   'Apontar → clicar com o esquerdo → arquivo abre; direito = menu.', 3, 2, '{}'),

  -- 003 SHIFT (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000005', 'c7c7c7c7-0000-4000-8000-000000000003', 'complete_lacuna',
   'A tecla _____ alterna maiúsculas/minúsculas e acessa símbolos da parte de cima das teclas.',
   'Shift ativa maiúsculas temporárias e caracteres superiores.', 2, 1, '{"gabarito":"SHIFT"}'),
  ('f7f7f7f7-0000-4000-8000-000000000006', 'c7c7c7c7-0000-4000-8000-000000000003', 'ordenacao_blocos',
   'Ordene os passos para digitar o símbolo @ usando Shift (teclado ABNT):',
   'Segurar Shift → pressionar a tecla do 2 → soltar Shift.', 3, 2, '{}'),

  -- 004 Alt+Enter (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000007', 'c7c7c7c7-0000-4000-8000-000000000004', 'complete_lacuna',
   'O atalho Alt + _____ abre as propriedades do item selecionado.',
   'Alt + Enter exibe Propriedades no Explorador.', 2, 1, '{"gabarito":"Enter"}'),
  ('f7f7f7f7-0000-4000-8000-000000000008', 'c7c7c7c7-0000-4000-8000-000000000004', 'ordenacao_blocos',
   'Ordene os passos para ver as propriedades de um arquivo:',
   'Selecionar o arquivo → Alt + Enter (ou botão direito → Propriedades).', 3, 2, '{}'),

  -- 005 Ctrl+Shift+Esc (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000009', 'c7c7c7c7-0000-4000-8000-000000000005', 'multipla_escolha',
   'Qual atalho abre o Gerenciador de Tarefas diretamente?',
   'Ctrl + Shift + Esc abre o Gerenciador de Tarefas.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000010', 'c7c7c7c7-0000-4000-8000-000000000005', 'ordenacao_blocos',
   'Ordene as teclas do atalho do Gerenciador de Tarefas:',
   'Ctrl → Shift → Esc.', 3, 2, '{}'),

  -- 006 áreas virtuais (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000011', 'c7c7c7c7-0000-4000-8000-000000000006', 'complete_lacuna',
   'Para criar uma nova área de trabalho virtual no Windows 11 usa-se Win + Ctrl + _____.',
   'Win + Ctrl + D cria uma área de trabalho virtual.', 2, 1, '{"gabarito":"D"}'),
  ('f7f7f7f7-0000-4000-8000-000000000012', 'c7c7c7c7-0000-4000-8000-000000000006', 'ordenacao_blocos',
   'Ordene as teclas para criar uma área de trabalho virtual:',
   'Win → Ctrl → D.', 3, 2, '{}'),

  -- 007 Zoom (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000013', 'c7c7c7c7-0000-4000-8000-000000000007', 'multipla_escolha',
   'Qual controle aumenta ou diminui a visualização da folha no Word?',
   'O Zoom muda o tamanho da visualização na tela.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000014', 'c7c7c7c7-0000-4000-8000-000000000007', 'ordenacao_blocos',
   'Ordene os passos para aumentar o Zoom no Word:',
   'Localizar o controle de Zoom → arrastar/clicar + → visualizar maior.', 3, 2, '{}'),

  -- 008 RAND (ME) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000015', 'c7c7c7c7-0000-4000-8000-000000000008', 'complete_lacuna',
   'O comando _____ gera parágrafos de texto de teste no Word.',
   '=RAND() insere texto de exemplo automaticamente.', 2, 1, '{"gabarito":"=RAND()"}'),
  ('f7f7f7f7-0000-4000-8000-000000000016', 'c7c7c7c7-0000-4000-8000-000000000008', 'ordenacao_blocos',
   'Ordene os passos para gerar texto de teste com RAND no Word:',
   'Clicar no documento → digitar =RAND() → Enter.', 3, 2, '{}'),

  -- 009 proteção senha (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000017', 'c7c7c7c7-0000-4000-8000-000000000009', 'multipla_escolha',
   'Onde ficam as opções para proteger um documento Word com senha?',
   'Nas opções de Segurança/Proteção do arquivo (Arquivo → Informações).', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000018', 'c7c7c7c7-0000-4000-8000-000000000009', 'ordenacao_blocos',
   'Ordene os passos para proteger um documento com senha:',
   'Arquivo → Informações → Proteger Documento → definir senha.', 3, 2, '{}'),

  -- 010 ponto e vírgula (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000019', 'c7c7c7c7-0000-4000-8000-000000000010', 'multipla_escolha',
   'Na fórmula do Excel em português, o ponto e vírgula (;) serve para:',
   'Separar argumentos da função ("e" / um e outro).', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000020', 'c7c7c7c7-0000-4000-8000-000000000010', 'ordenacao_blocos',
   'Ordene as partes de =SE(A1>10; "Sim"; "Não"):',
   '=SE( → teste → ; → verdadeiro → ; → falso → ).', 3, 2, '{}'),

  -- 011 miniaturas (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000021', 'c7c7c7c7-0000-4000-8000-000000000011', 'multipla_escolha',
   'Como se chama o painel lateral com as miniaturas dos slides no PowerPoint?',
   'Painel de Miniaturas.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000022', 'c7c7c7c7-0000-4000-8000-000000000011', 'ordenacao_blocos',
   'Ordene o uso do Painel de Miniaturas para reorganizar slides:',
   'Abrir o painel → clicar na miniatura → arrastar para a nova posição.', 3, 2, '{}'),

  -- 012 PPT só Windows (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000023', 'c7c7c7c7-0000-4000-8000-000000000012', 'complete_lacuna',
   'Além do Windows, o PowerPoint também existe para o sistema _____.',
   'Há versão para Mac; o PowerPoint não é exclusivo do Windows.', 2, 1, '{"gabarito":"Mac"}'),
  ('f7f7f7f7-0000-4000-8000-000000000024', 'c7c7c7c7-0000-4000-8000-000000000012', 'ordenacao_blocos',
   'Ordene os ambientes onde é possível criar apresentações do tipo PowerPoint:',
   'Windows → Mac → alternativas online (ex.: Google Apresentações).', 3, 2, '{}'),

  -- 013 2FA (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000025', 'c7c7c7c7-0000-4000-8000-000000000013', 'multipla_escolha',
   'O que significa a sigla 2FA?',
   'Two-Factor Authentication — verificação em duas etapas.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000026', 'c7c7c7c7-0000-4000-8000-000000000013', 'ordenacao_blocos',
   'Ordene as etapas típicas do login com 2FA:',
   'Digitar senha → receber código no celular/app → confirmar o código.', 3, 2, '{}'),

  -- 014 keylogger (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000027', 'c7c7c7c7-0000-4000-8000-000000000014', 'multipla_escolha',
   'Qual malware grava tudo o que o usuário digita no teclado?',
   'Keylogger.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000028', 'c7c7c7c7-0000-4000-8000-000000000014', 'ordenacao_blocos',
   'Ordene o fluxo de um ataque com keylogger:',
   'Instalar o malware → gravar teclas → enviar dados ao atacante.', 3, 2, '{}'),

  -- 015 LGPD (ME) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000029', 'c7c7c7c7-0000-4000-8000-000000000015', 'complete_lacuna',
   'A lei brasileira que regula a proteção de dados pessoais é a _____.',
   'LGPD — Lei Geral de Proteção de Dados.', 2, 1, '{"gabarito":"LGPD"}'),
  ('f7f7f7f7-0000-4000-8000-000000000030', 'c7c7c7c7-0000-4000-8000-000000000015', 'ordenacao_blocos',
   'Ordene o significado da sigla LGPD:',
   'Lei → Geral → de Proteção → de Dados.', 3, 2, '{}'),

  -- 016 Pwned (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000031', 'c7c7c7c7-0000-4000-8000-000000000016', 'multipla_escolha',
   'Qual site verifica se um e-mail apareceu em vazamentos de dados?',
   'Have I Been Pwned.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000032', 'c7c7c7c7-0000-4000-8000-000000000016', 'ordenacao_blocos',
   'Ordene os passos para checar se seu e-mail vazou:',
   'Abrir Have I Been Pwned → digitar o e-mail → ver o resultado.', 3, 2, '{}'),

  -- 017 15GB (ME) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000033', 'c7c7c7c7-0000-4000-8000-000000000017', 'complete_lacuna',
   'O armazenamento gratuito padrão de uma conta Google pessoal é de _____ GB.',
   '15 GB compartilhados entre Drive, Gmail e Fotos.', 2, 1, '{"gabarito":"15"}'),
  ('f7f7f7f7-0000-4000-8000-000000000034', 'c7c7c7c7-0000-4000-8000-000000000017', 'ordenacao_blocos',
   'Ordene os serviços que compartilham os 15 GB da conta Google:',
   'Google Drive → Gmail → Google Fotos.', 3, 2, '{}'),

  -- 018 Sheets (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000035', 'c7c7c7c7-0000-4000-8000-000000000018', 'multipla_escolha',
   'Qual app do Google é equivalente ao Excel?',
   'Google Sheets (Planilhas).', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000036', 'c7c7c7c7-0000-4000-8000-000000000018', 'ordenacao_blocos',
   'Ordene: Microsoft ↔ Google (planilha):',
   'Excel → corresponde a → Google Sheets.', 3, 2, '{}'),

  -- 019 Forms (lacuna) → ME + blocos
  ('f7f7f7f7-0000-4000-8000-000000000037', 'c7c7c7c7-0000-4000-8000-000000000019', 'multipla_escolha',
   'Qual ferramenta do Google cria formulários e pesquisas online?',
   'Google Forms.', 2, 1, '{}'),
  ('f7f7f7f7-0000-4000-8000-000000000038', 'c7c7c7c7-0000-4000-8000-000000000019', 'ordenacao_blocos',
   'Ordene os passos para criar uma pesquisa no Forms:',
   'Abrir Forms → criar perguntas → enviar o link → ver respostas.', 3, 2, '{}'),

  -- 020 histórico versões (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000039', 'c7c7c7c7-0000-4000-8000-000000000020', 'complete_lacuna',
   'O recurso que permite recuperar o texto de dias atrás no Docs é o Histórico de _____.',
   'Histórico de Versões restaura estados anteriores.', 2, 1, '{"gabarito":"Versões"}'),
  ('f7f7f7f7-0000-4000-8000-000000000040', 'c7c7c7c7-0000-4000-8000-000000000020', 'ordenacao_blocos',
   'Ordene os passos para restaurar uma versão antiga no Docs:',
   'Arquivo → Histórico de versões → escolher data → Restaurar.', 3, 2, '{}'),

  -- 021 60% empresas (VF) → lacuna + blocos
  ('f7f7f7f7-0000-4000-8000-000000000041', 'c7c7c7c7-0000-4000-8000-000000000021', 'complete_lacuna',
   'Cerca de _____ % das empresas já sofreram algum tipo de ataque cibernético.',
   'Estatísticas de conscientização citam cerca de 60%.', 2, 1, '{"gabarito":"60"}'),
  ('f7f7f7f7-0000-4000-8000-000000000042', 'c7c7c7c7-0000-4000-8000-000000000021', 'ordenacao_blocos',
   'Ordene ações básicas para reduzir risco de ataque na empresa:',
   'Senhas fortes → 2FA → atualizar sistemas → backup.', 3, 2, '{}')
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (variante_id, texto, correta, ordem)
SELECT v.variante_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- 001 ME teclado
  ('f7f7f7f7-0000-4000-8000-000000000001'::uuid, '3', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000001'::uuid, '2', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000001'::uuid, '5', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000001'::uuid, '8', false, 3),
  -- 002 blocos teclado
  ('f7f7f7f7-0000-4000-8000-000000000002'::uuid, 'Área alfanumérica', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000002'::uuid, 'Teclado numérico', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000002'::uuid, 'Teclas de função', true, 3),
  -- 003 lacuna esquerdo
  ('f7f7f7f7-0000-4000-8000-000000000003'::uuid, 'esquerdo', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000003'::uuid, 'direito', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000003'::uuid, 'do meio', false, 2),
  -- 004 blocos mouse
  ('f7f7f7f7-0000-4000-8000-000000000004'::uuid, 'Apontar o cursor no arquivo', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000004'::uuid, 'Clicar com o botão esquerdo', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000004'::uuid, 'O arquivo abre', true, 3),
  -- 005 SHIFT
  ('f7f7f7f7-0000-4000-8000-000000000005'::uuid, 'SHIFT', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000005'::uuid, 'CTRL', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000005'::uuid, 'ALT', false, 2),
  -- 006 Shift @
  ('f7f7f7f7-0000-4000-8000-000000000006'::uuid, 'Segurar a tecla Shift', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000006'::uuid, 'Pressionar a tecla do símbolo', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000006'::uuid, 'Soltar o Shift', true, 3),
  -- 007 Enter
  ('f7f7f7f7-0000-4000-8000-000000000007'::uuid, 'Enter', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000007'::uuid, 'Tab', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000007'::uuid, 'Espaço', false, 2),
  -- 008 propriedades
  ('f7f7f7f7-0000-4000-8000-000000000008'::uuid, 'Selecionar o arquivo', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000008'::uuid, 'Pressionar Alt + Enter', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000008'::uuid, 'Ver a janela de Propriedades', true, 3),
  -- 009 ME gerenciador
  ('f7f7f7f7-0000-4000-8000-000000000009'::uuid, 'Ctrl + Shift + Esc', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000009'::uuid, 'Ctrl + Alt + Del', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000009'::uuid, 'Win + L', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000009'::uuid, 'Alt + F4', false, 3),
  -- 010 teclas gerenciador
  ('f7f7f7f7-0000-4000-8000-000000000010'::uuid, 'Ctrl', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000010'::uuid, 'Shift', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000010'::uuid, 'Esc', true, 3),
  -- 011 D
  ('f7f7f7f7-0000-4000-8000-000000000011'::uuid, 'D', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000011'::uuid, 'E', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000011'::uuid, 'L', false, 2),
  -- 012 áreas virtuais
  ('f7f7f7f7-0000-4000-8000-000000000012'::uuid, 'Win', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000012'::uuid, 'Ctrl', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000012'::uuid, 'D', true, 3),
  -- 013 Zoom ME
  ('f7f7f7f7-0000-4000-8000-000000000013'::uuid, 'Zoom', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000013'::uuid, 'Régua', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000013'::uuid, 'Margens', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000013'::uuid, 'Colunas', false, 3),
  -- 014 Zoom blocos
  ('f7f7f7f7-0000-4000-8000-000000000014'::uuid, 'Localizar o controle de Zoom', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000014'::uuid, 'Aumentar o percentual', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000014'::uuid, 'Ver a folha maior na tela', true, 3),
  -- 015 RAND lacuna
  ('f7f7f7f7-0000-4000-8000-000000000015'::uuid, '=RAND()', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000015'::uuid, '=LOREM()', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000015'::uuid, '=TEXTO()', false, 2),
  -- 016 RAND blocos
  ('f7f7f7f7-0000-4000-8000-000000000016'::uuid, 'Clicar no documento', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000016'::uuid, 'Digitar =RAND()', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000016'::uuid, 'Pressionar Enter', true, 3),
  -- 017 proteção ME
  ('f7f7f7f7-0000-4000-8000-000000000017'::uuid, 'Arquivo → Informações → Proteger Documento', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000017'::uuid, 'Guia Design', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000017'::uuid, 'Guia Inserir', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000017'::uuid, 'Guia Exibir', false, 3),
  -- 018 proteção blocos
  ('f7f7f7f7-0000-4000-8000-000000000018'::uuid, 'Abrir a guia Arquivo', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000018'::uuid, 'Ir em Informações / Proteger Documento', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000018'::uuid, 'Definir a senha', true, 3),
  -- 019 ; ME
  ('f7f7f7f7-0000-4000-8000-000000000019'::uuid, 'Separar argumentos da função', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000019'::uuid, 'Indicar um intervalo (até)', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000019'::uuid, 'Multiplicar células', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000019'::uuid, 'Iniciar a fórmula', false, 3),
  -- 020 SE blocos
  ('f7f7f7f7-0000-4000-8000-000000000020'::uuid, '=SE(', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000020'::uuid, 'A1>10;', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000020'::uuid, '"Sim";"Não")', true, 3),
  -- 021 miniaturas ME
  ('f7f7f7f7-0000-4000-8000-000000000021'::uuid, 'Painel de Miniaturas', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000021'::uuid, 'Painel de Transições', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000021'::uuid, 'Painel de Notas', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000021'::uuid, 'Barra de Status', false, 3),
  -- 022 miniaturas blocos
  ('f7f7f7f7-0000-4000-8000-000000000022'::uuid, 'Abrir o Painel de Miniaturas', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000022'::uuid, 'Clicar na miniatura do slide', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000022'::uuid, 'Arrastar para a nova posição', true, 3),
  -- 023 Mac
  ('f7f7f7f7-0000-4000-8000-000000000023'::uuid, 'Mac', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000023'::uuid, 'Android TV', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000023'::uuid, 'DOS', false, 2),
  -- 024 ambientes PPT
  ('f7f7f7f7-0000-4000-8000-000000000024'::uuid, 'Windows com PowerPoint', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000024'::uuid, 'Mac com PowerPoint', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000024'::uuid, 'Alternativas online (ex.: Google Apresentações)', true, 3),
  -- 025 2FA ME
  ('f7f7f7f7-0000-4000-8000-000000000025'::uuid, 'Verificação em duas etapas (Two-Factor Auth)', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000025'::uuid, 'Firewall automático', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000025'::uuid, 'Formato de arquivo compactado', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000025'::uuid, 'Protocolo de e-mail', false, 3),
  -- 026 2FA blocos
  ('f7f7f7f7-0000-4000-8000-000000000026'::uuid, 'Digitar a senha', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000026'::uuid, 'Receber o código no celular/app', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000026'::uuid, 'Confirmar o código', true, 3),
  -- 027 keylogger ME
  ('f7f7f7f7-0000-4000-8000-000000000027'::uuid, 'Keylogger', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000027'::uuid, 'Adware', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000027'::uuid, 'Firewall', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000027'::uuid, 'Proxy', false, 3),
  -- 028 keylogger fluxo
  ('f7f7f7f7-0000-4000-8000-000000000028'::uuid, 'O malware é instalado', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000028'::uuid, 'As teclas digitadas são gravadas', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000028'::uuid, 'Os dados vão para o atacante', true, 3),
  -- 029 LGPD lacuna
  ('f7f7f7f7-0000-4000-8000-000000000029'::uuid, 'LGPD', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000029'::uuid, 'CLT', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000029'::uuid, 'CFM', false, 2),
  -- 030 LGPD blocos
  ('f7f7f7f7-0000-4000-8000-000000000030'::uuid, 'Lei', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000030'::uuid, 'Geral', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000030'::uuid, 'Proteção de Dados', true, 3),
  -- 031 Pwned ME
  ('f7f7f7f7-0000-4000-8000-000000000031'::uuid, 'Have I Been Pwned', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000031'::uuid, 'Google Translate', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000031'::uuid, 'Canva', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000031'::uuid, 'Speedtest', false, 3),
  -- 032 Pwned passos
  ('f7f7f7f7-0000-4000-8000-000000000032'::uuid, 'Abrir o site Have I Been Pwned', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000032'::uuid, 'Digitar o e-mail', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000032'::uuid, 'Conferir se houve vazamento', true, 3),
  -- 033 15 lacuna
  ('f7f7f7f7-0000-4000-8000-000000000033'::uuid, '15', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000033'::uuid, '5', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000033'::uuid, '100', false, 2),
  -- 034 15GB serviços
  ('f7f7f7f7-0000-4000-8000-000000000034'::uuid, 'Google Drive', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000034'::uuid, 'Gmail', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000034'::uuid, 'Google Fotos', true, 3),
  -- 035 Sheets ME
  ('f7f7f7f7-0000-4000-8000-000000000035'::uuid, 'Google Sheets', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000035'::uuid, 'Google Docs', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000035'::uuid, 'Google Meet', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000035'::uuid, 'Google Keep', false, 3),
  -- 036 Excel→Sheets
  ('f7f7f7f7-0000-4000-8000-000000000036'::uuid, 'Microsoft Excel', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000036'::uuid, 'equivale a', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000036'::uuid, 'Google Sheets', true, 3),
  -- 037 Forms ME
  ('f7f7f7f7-0000-4000-8000-000000000037'::uuid, 'Google Forms', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000037'::uuid, 'Google Maps', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000037'::uuid, 'Google Chrome', false, 2),
  ('f7f7f7f7-0000-4000-8000-000000000037'::uuid, 'Google Earth', false, 3),
  -- 038 Forms passos
  ('f7f7f7f7-0000-4000-8000-000000000038'::uuid, 'Abrir o Google Forms', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000038'::uuid, 'Criar as perguntas', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000038'::uuid, 'Enviar o link e ver respostas', true, 3),
  -- 039 Versões
  ('f7f7f7f7-0000-4000-8000-000000000039'::uuid, 'Versões', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000039'::uuid, 'Comentários', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000039'::uuid, 'Sugestões', false, 2),
  -- 040 histórico passos
  ('f7f7f7f7-0000-4000-8000-000000000040'::uuid, 'Abrir Arquivo', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000040'::uuid, 'Histórico de versões', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000040'::uuid, 'Escolher e restaurar a versão', true, 3),
  -- 041 60
  ('f7f7f7f7-0000-4000-8000-000000000041'::uuid, '60', true, 0),
  ('f7f7f7f7-0000-4000-8000-000000000041'::uuid, '10', false, 1),
  ('f7f7f7f7-0000-4000-8000-000000000041'::uuid, '90', false, 2),
  -- 042 proteção empresa
  ('f7f7f7f7-0000-4000-8000-000000000042'::uuid, 'Usar senhas fortes', true, 1),
  ('f7f7f7f7-0000-4000-8000-000000000042'::uuid, 'Ativar 2FA', true, 2),
  ('f7f7f7f7-0000-4000-8000-000000000042'::uuid, 'Manter sistemas atualizados e backup', true, 3)
) AS v(variante_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM variante_alternativas va
  WHERE va.variante_id = v.variante_id AND va.ordem = v.ordem
);
