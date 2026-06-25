-- Quiz 34 (BOSS: Desafio Final Excel)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000174', 'a4a4a4a4-0000-4000-8000-000000000034', 'Qual o resultado da fórmula =B3*C3 se B3=4 e C3=5?', 'multipla_escolha', 0, 'O asterisco multiplica: 4 x 5 = 20.', '✖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000175', 'a4a4a4a4-0000-4000-8000-000000000034', 'A função SOMA é equivalente a somar célula por célula com o sinal de mais.', 'verdadeiro_falso', 1, '=SOMA(A1:A3) equivale a =A1+A2+A3.', '➕', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000176', 'a4a4a4a4-0000-4000-8000-000000000034', 'Qual função usaríamos para classificar um aluno como "Aprovado" ou "Reprovado"?', 'multipla_escolha', 2, 'A função SE permite mostrar um texto conforme a condição da nota.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000177', 'a4a4a4a4-0000-4000-8000-000000000034', 'O Excel diferencia maiúsculas de minúsculas no nome das funções (=SOMA é diferente de =soma).', 'verdadeiro_falso', 3, 'O Excel NÃO diferencia maiúsculas/minúsculas nos nomes das funções.', '🔠', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000178', 'a4a4a4a4-0000-4000-8000-000000000034', 'Para somar apenas as vendas do produto "Camisa", qual função é a mais indicada?', 'multipla_escolha', 4, 'A SOMASE soma valores que atendem ao critério (ex.: "Camisa").', '🎯', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000179', 'a4a4a4a4-0000-4000-8000-000000000034', 'Para calcular a média de notas de B3 até E3, usamos =MÉDIA(B3:E3).', 'verdadeiro_falso', 5, 'A função MÉDIA com o intervalo B3:E3 calcula a média dessas células.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000180', 'a4a4a4a4-0000-4000-8000-000000000034', 'Quais são os 3 elementos que formam uma planilha do Excel?', 'multipla_escolha', 6, 'Uma planilha é formada por linhas, colunas e células.', '🔲', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '20', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '9', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '1', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '45', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000175'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000175'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função SE', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função SOMA', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função MÁXIMO', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função MÍNIMO', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000177'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000177'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'SOMASE', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'SOMA', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'MÉDIA', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'MÁXIMO', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000179'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000179'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Linhas, colunas e células', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Texto, imagem e vídeo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Slides, formas e animações', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Fonte, cor e tamanho', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
