-- ===================== TRILHA 7: GOOGLE WORKSPACE ===========================
-- Quiz 40 (Lição: Google Workspace e Google Keep)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000208', 'a4a4a4a4-0000-4000-8000-000000000040', 'O que é o Google Workspace?', 'multipla_escolha', 0, 'O Google Workspace é o conjunto de aplicativos do Google integrados na nuvem.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000209', 'a4a4a4a4-0000-4000-8000-000000000040', 'Os aplicativos do Google Workspace ficam integrados na nuvem e salvam automaticamente.', 'verdadeiro_falso', 1, 'Por estarem na nuvem, as alterações são salvas automaticamente.', '💾', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000210', 'a4a4a4a4-0000-4000-8000-000000000040', 'Para que serve o Google Keep?', 'multipla_escolha', 2, 'O Google Keep é focado na criação de anotações, lembretes e listas de tarefas.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000211', 'a4a4a4a4-0000-4000-8000-000000000040', 'Qual destes é um aplicativo do Google Workspace?', 'multipla_escolha', 3, 'Gmail, Drive, Meet e Agenda fazem parte do Google Workspace.', '📧', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000212', 'a4a4a4a4-0000-4000-8000-000000000040', 'No Google Keep é possível adicionar imagens e cores para personalizar as notas.', 'verdadeiro_falso', 4, 'O Keep permite personalizar notas com cores, imagens e temas.', '🎨', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'O conjunto de aplicativos do Google na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Um tipo de computador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Um antivírus', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Uma rede social', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000209'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000209'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Criar anotações, lembretes e listas de tarefas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Fazer cálculos complexos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Editar vídeos profissionais', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Jogar online', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Gmail', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Microsoft Word', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Adobe Photoshop', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Paint', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000212'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000212'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 41 (Lição: Google Drive e Google Docs)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000213', 'a4a4a4a4-0000-4000-8000-000000000041', 'O que é o Google Drive?', 'multipla_escolha', 0, 'O Google Drive é um serviço de armazenamento de arquivos na nuvem.', '📁', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000214', 'a4a4a4a4-0000-4000-8000-000000000041', 'O Google Docs é uma alternativa gratuita ao Microsoft Word.', 'verdadeiro_falso', 1, 'O Google Docs é um editor de texto online, gratuito, semelhante ao Word.', '📄', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000215', 'a4a4a4a4-0000-4000-8000-000000000041', 'No Google Drive, como compartilhamos uma pasta com colegas?', 'multipla_escolha', 2, 'Clicamos com o botão direito na pasta e escolhemos "Compartilhar", por e-mail ou link.', '🔗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000216', 'a4a4a4a4-0000-4000-8000-000000000041', 'Para enviar um arquivo do computador para o Drive, usamos a opção "Upload de arquivo".', 'verdadeiro_falso', 3, 'O upload envia arquivos do computador para a nuvem do Drive.', '⬆️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000217', 'a4a4a4a4-0000-4000-8000-000000000041', 'Uma vantagem do Google Docs em relação ao Word é que:', 'multipla_escolha', 4, 'No Docs não é preciso salvar manualmente: tudo é salvo automaticamente na nuvem.', '✨', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um serviço de armazenamento de arquivos na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um editor de vídeo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um antivírus', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um jogo online', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000214'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000214'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Botão direito na pasta > Compartilhar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Apagando a pasta', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Imprimindo a pasta', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Desligando o computador', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000216'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000216'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Os arquivos são salvos automaticamente na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Ele funciona sem energia elétrica', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Ele não precisa de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Ele imprime sozinho', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 42 (Lição: Google Apresentações e Meet)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000218', 'a4a4a4a4-0000-4000-8000-000000000042', 'O Google Apresentações é uma alternativa a qual programa?', 'multipla_escolha', 0, 'O Google Apresentações é uma alternativa gratuita ao PowerPoint.', '📽️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000219', 'a4a4a4a4-0000-4000-8000-000000000042', 'O Google Meet serve para fazer chamadas de vídeo e reuniões online.', 'verdadeiro_falso', 1, 'O Meet é a ferramenta de videochamadas e reuniões do Google.', '🎥', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000220', 'a4a4a4a4-0000-4000-8000-000000000042', 'Qual recurso do Google Meet permite mostrar a sua tela aos participantes?', 'multipla_escolha', 2, 'O compartilhamento de tela exibe seu conteúdo aos demais participantes.', '🖥️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000221', 'a4a4a4a4-0000-4000-8000-000000000042', 'No Google Meet, podemos entrar em uma reunião através de um link enviado por outra pessoa.', 'verdadeiro_falso', 3, 'Basta clicar no link da reunião para participar da chamada.', '🔗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000222', 'a4a4a4a4-0000-4000-8000-000000000042', 'Em qual guia do Google Apresentações inserimos formas, imagens e tabelas?', 'multipla_escolha', 4, 'Na guia Inserir adicionamos formas, imagens, tabelas e outros elementos.', '➕', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'PowerPoint', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'Excel', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'Paint', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'Calculadora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000219'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000219'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Compartilhamento de tela', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Bloqueio de teclado', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Formatação condicional', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Letra capitular', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000221'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000221'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Arquivo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Ajuda', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Ver', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 43 (BOSS: Desafio Final Workspace)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000223', 'a4a4a4a4-0000-4000-8000-000000000043', 'Qual aplicativo do Google usamos para localizar um endereço/mapa?', 'multipla_escolha', 0, 'O Google Maps é usado para localizar endereços e mapas.', '🗺️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000224', 'a4a4a4a4-0000-4000-8000-000000000043', 'Todos os aplicativos do Workspace funcionam integrados na nuvem.', 'verdadeiro_falso', 1, 'A integração na nuvem é a principal característica do Workspace.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000225', 'a4a4a4a4-0000-4000-8000-000000000043', 'Para criar uma reunião online com a turma, qual ferramenta é a ideal?', 'multipla_escolha', 2, 'O Google Meet é a ferramenta para videochamadas e reuniões online.', '🎥', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000226', 'a4a4a4a4-0000-4000-8000-000000000043', 'O Google Docs, o Apresentações e o Drive precisam de internet para funcionar plenamente.', 'verdadeiro_falso', 3, 'Por serem serviços na nuvem, dependem da conexão com a internet.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000227', 'a4a4a4a4-0000-4000-8000-000000000043', 'Qual a melhor forma de fazer um trabalho em grupo no Drive?', 'multipla_escolha', 4, 'Compartilhar a pasta/arquivo como editor permite que vários colegas colaborem.', '👥', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000228', 'a4a4a4a4-0000-4000-8000-000000000043', 'O Google Keep é o aplicativo indicado para criar listas de tarefas e lembretes.', 'verdadeiro_falso', 5, 'O Keep é focado em anotações, listas e lembretes.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000229', 'a4a4a4a4-0000-4000-8000-000000000043', 'Para acessar os aplicativos do Google, clicamos em qual elemento ao lado do perfil?', 'multipla_escolha', 6, 'Clicamos no ícone de "pontinhos" (menu de apps) ao lado do perfil Google.', '⠿', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Maps', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Meet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Keep', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Docs', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000224'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000224'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Meet', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Docs', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Keep', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Drive', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000226'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000226'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Compartilhar a pasta como editor com os colegas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Enviar tudo por carta', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Imprimir e entregar à mão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Manter o arquivo só no seu PC', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000228'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000228'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No ícone de pontinhos (menu de apps)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No botão de desligar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'Na tecla Delete', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No botão de imprimir', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

