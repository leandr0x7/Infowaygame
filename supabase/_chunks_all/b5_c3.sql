-- Quiz 30 (Lição: Funções SOMA, MÉDIA, MÁXIMO e MÍNIMO)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000154', 'a4a4a4a4-0000-4000-8000-000000000030', 'O que faz a função =SOMA(B2:E2)?', 'multipla_escolha', 0, 'Ela soma todos os valores das células de B2 até E2.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000155', 'a4a4a4a4-0000-4000-8000-000000000030', 'A função MÉDIA retorna a média aritmética dos valores.', 'verdadeiro_falso', 1, 'A função MÉDIA calcula a média aritmética dos números informados.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000156', 'a4a4a4a4-0000-4000-8000-000000000030', 'Qual função retorna o MAIOR valor de um intervalo?', 'multipla_escolha', 2, 'A função MÁXIMO retorna o maior valor do intervalo.', '⬆️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000157', 'a4a4a4a4-0000-4000-8000-000000000030', 'Nas fórmulas, os "dois pontos" (:) significam "até" (um intervalo de células).', 'verdadeiro_falso', 3, 'B2:E2 significa "de B2 até E2"; os dois pontos indicam intervalo.', '➡️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000158', 'a4a4a4a4-0000-4000-8000-000000000030', 'A função =MÍNIMO(B3:E3) retorna qual valor?', 'multipla_escolha', 4, 'A função MÍNIMO retorna o menor valor do intervalo.', '⬇️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Soma os valores de B2 até E2', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Multiplica B2 por E2', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Subtrai E2 de B2', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Apaga as células de B2 a E2', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000155'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000155'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'MÁXIMO', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'MÍNIMO', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'MÉDIA', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'SOMA', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000157'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000157'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'O menor valor do intervalo', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'O maior valor do intervalo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'A soma dos valores', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'A média dos valores', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
