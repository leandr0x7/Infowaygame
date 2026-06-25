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
