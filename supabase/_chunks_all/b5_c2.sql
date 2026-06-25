-- Quiz 29 (Lição: Operações Básicas e Fórmulas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000149', 'a4a4a4a4-0000-4000-8000-000000000029', 'Qual caractere devemos digitar para INICIAR uma fórmula no Excel?', 'multipla_escolha', 0, 'Toda fórmula no Excel começa com o sinal de igual (=).', '🟰', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000150', 'a4a4a4a4-0000-4000-8000-000000000029', 'Qual sinal é usado para MULTIPLICAÇÃO no Excel?', 'multipla_escolha', 1, 'O asterisco (*) representa a multiplicação no Excel.', '✖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000151', 'a4a4a4a4-0000-4000-8000-000000000029', 'A fórmula =B3+C3 soma os valores das células B3 e C3.', 'verdadeiro_falso', 2, 'O sinal + soma os valores das células indicadas.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000152', 'a4a4a4a4-0000-4000-8000-000000000029', 'Qual sinal é usado para DIVISÃO no Excel?', 'multipla_escolha', 3, 'A barra (/) representa a divisão no Excel.', '➗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000153', 'a4a4a4a4-0000-4000-8000-000000000029', 'A formatação condicional muda a cor das células de acordo com seus valores.', 'verdadeiro_falso', 4, 'A formatação condicional destaca células conforme regras de valor.', '🎨', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'O sinal de igual (=)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'O sinal de mais (+)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'O ponto (.)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'A letra X', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Asterisco (*)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Barra (/)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Sinal de mais (+)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Letra X', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000151'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000151'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Barra (/)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Asterisco (*)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Sinal de menos (-)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Til (~)', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000153'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000153'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
