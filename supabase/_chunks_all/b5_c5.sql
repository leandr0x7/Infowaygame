-- Quiz 32 (Lição: A Função SE)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000164', 'a4a4a4a4-0000-4000-8000-000000000032', 'Para que serve a função SE no Excel?', 'multipla_escolha', 0, 'A função SE exibe um resultado ou outro dependendo de uma condição.', '🔀', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000165', 'a4a4a4a4-0000-4000-8000-000000000032', 'A sintaxe correta é =SE(teste_lógico; valor_se_verdadeiro; valor_se_falso).', 'verdadeiro_falso', 1, 'Essa é exatamente a estrutura da função SE.', '🧩', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000166', 'a4a4a4a4-0000-4000-8000-000000000032', 'Quantos argumentos a função SE possui?', 'multipla_escolha', 2, 'A função SE tem 3 argumentos: teste, valor se verdadeiro e valor se falso.', '3️⃣', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000167', 'a4a4a4a4-0000-4000-8000-000000000032', 'Na fórmula =SE(F3>=7;"Aprovado";"Reprovado"), se F3 for 8, o resultado é "Aprovado".', 'verdadeiro_falso', 3, 'Como 8 é maior ou igual a 7, a condição é verdadeira e retorna "Aprovado".', '✅', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000168', 'a4a4a4a4-0000-4000-8000-000000000032', 'O que representa o primeiro argumento da função SE (o "teste lógico")?', 'multipla_escolha', 4, 'O teste lógico é a condição que será verificada (verdadeira ou falsa).', '❓', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Exibir um resultado ou outro conforme uma condição', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Somar todos os valores', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Criar um gráfico', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Mudar a cor da célula', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000165'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000165'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '3 argumentos', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '1 argumento', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '5 argumentos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '10 argumentos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000167'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000167'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'A condição que será verificada', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'A cor do texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'O nome da planilha', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'O tamanho da fonte', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
