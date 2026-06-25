-- Quiz 6 (BOSS: Desafio Final Fundamentos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000026', 'a4a4a4a4-0000-4000-8000-000000000006', 'Classifique: o mouse é hardware ou software?', 'multipla_escolha', 0, 'O mouse é uma peça física, portanto é hardware.', '🖱️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000027', 'a4a4a4a4-0000-4000-8000-000000000006', 'A CPU faz parte do software do computador.', 'verdadeiro_falso', 1, 'A CPU é hardware: um componente físico, não um programa.', '🧠', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000028', 'a4a4a4a4-0000-4000-8000-000000000006', 'Quantos bits formam 1 byte?', 'multipla_escolha', 2, 'Um byte é formado por 8 bits.', '🔢', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000029', 'a4a4a4a4-0000-4000-8000-000000000006', 'Qual a principal diferença entre o estabilizador e o nobreak?', 'multipla_escolha', 3, 'O nobreak tem bateria e mantém o PC ligado na falta de energia; o estabilizador apenas regula a tensão.', '🔋', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000030', 'a4a4a4a4-0000-4000-8000-000000000006', 'O SSD é um dispositivo de armazenamento de dados.', 'verdadeiro_falso', 4, 'O SSD guarda arquivos e o sistema operacional de forma permanente.', '💾', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000031', 'a4a4a4a4-0000-4000-8000-000000000006', 'Qual conjunto contém APENAS periféricos de entrada?', 'multipla_escolha', 5, 'Teclado, mouse e scanner enviam dados ao computador, sendo todos de entrada.', '⌨️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000032', 'a4a4a4a4-0000-4000-8000-000000000006', 'A memória RAM é uma memória de armazenamento permanente como o HD.', 'verdadeiro_falso', 6, 'A RAM é volátil (temporária); o HD/SSD é que armazena de forma permanente.', '🧮', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Hardware', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Software', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Um aplicativo', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Um sistema operacional', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000027'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000027'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '8 bits', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '2 bits', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '10 bits', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '100 bits', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'O nobreak tem bateria e segura o PC ligado na falta de energia', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'Não há diferença entre eles', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'O estabilizador tem bateria interna', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'O nobreak serve para imprimir documentos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000030'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000030'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Teclado, mouse e scanner', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Monitor, impressora e caixa de som', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Teclado, monitor e impressora', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Mouse, caixa de som e webcam', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000032'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000032'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
