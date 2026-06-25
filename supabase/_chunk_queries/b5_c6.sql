-- Quiz 33 (Lição: Funções SOMASE e CONT.SE)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000169', 'a4a4a4a4-0000-4000-8000-000000000033', 'O que faz a função CONT.SE?', 'multipla_escolha', 0, 'A função CONT.SE conta quantas células atendem a um determinado critério.', '🔢', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000170', 'a4a4a4a4-0000-4000-8000-000000000033', 'A função SOMASE soma valores que atendem a um critério específico.', 'verdadeiro_falso', 1, 'A SOMASE soma apenas os valores que satisfazem a condição informada.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000171', 'a4a4a4a4-0000-4000-8000-000000000033', 'Na função SOMASE, o que é o "critério"?', 'multipla_escolha', 2, 'O critério é a condição que define quais valores serão somados.', '🎯', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000172', 'a4a4a4a4-0000-4000-8000-000000000033', 'A fórmula =CONT.SE(A2:A7;"A") conta quantas células do intervalo contêm o valor "A".', 'verdadeiro_falso', 3, 'Ela conta quantas vezes "A" aparece no intervalo A2:A7.', '🅰️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000173', 'a4a4a4a4-0000-4000-8000-000000000033', 'Na função SOMASE/CONT.SE, o que é o "intervalo"?', 'multipla_escolha', 4, 'O intervalo é o conjunto de células onde o critério será aplicado.', '📑', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Conta as células que atendem a um critério', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Soma todos os valores sem critério', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Cria um gráfico de pizza', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Apaga as células vazias', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000170'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000170'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'A condição que define o que será somado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'A cor da célula', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'O nome da planilha', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'O tamanho da fonte', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000172'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000172'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'O conjunto de células onde o critério é aplicado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'O resultado final da soma', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'Um tipo de gráfico', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'A cor de fundo', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
