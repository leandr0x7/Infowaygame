-- Quiz 22 (Lição: Fontes, Estilos e Alinhamento)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000112', 'a4a4a4a4-0000-4000-8000-000000000022', 'Qual atalho aplica NEGRITO no texto selecionado?', 'multipla_escolha', 0, 'Ctrl + N aplica negrito no Word em português.', '🔤', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000113', 'a4a4a4a4-0000-4000-8000-000000000022', 'Os quatro tipos de alinhamento de texto são: esquerda, direita, centralizado e justificar.', 'verdadeiro_falso', 1, 'Esses são os quatro alinhamentos disponíveis no Word.', '↔️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000114', 'a4a4a4a4-0000-4000-8000-000000000022', 'O tamanho da letra de um documento também é chamado de:', 'multipla_escolha', 2, 'O tamanho da letra é chamado de "corpo da fonte"; o padrão é 11.', '📏', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000115', 'a4a4a4a4-0000-4000-8000-000000000022', 'O atalho Ctrl + I aplica o estilo itálico no texto.', 'verdadeiro_falso', 3, 'Ctrl + I deixa o texto em itálico.', '✍️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000116', 'a4a4a4a4-0000-4000-8000-000000000022', 'Qual atalho seleciona TODO o texto do documento?', 'multipla_escolha', 4, 'Ctrl + T seleciona todo o texto no Word em português.', '🔲', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + N', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + I', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + C', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000113'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000113'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Corpo da fonte', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Estilo da fonte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Cor da fonte', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Alinhamento', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000115'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000115'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + T', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + A', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + E', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
