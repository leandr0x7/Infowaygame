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
