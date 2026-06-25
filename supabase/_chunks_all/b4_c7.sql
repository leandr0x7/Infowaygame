-- Quiz 27 (BOSS: Desafio Final Word)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000137', 'a4a4a4a4-0000-4000-8000-000000000027', 'Qual atalho aplica SUBLINHADO no texto selecionado?', 'multipla_escolha', 0, 'Ctrl + S aplica sublinhado no Word em português.', '🔤', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000138', 'a4a4a4a4-0000-4000-8000-000000000027', 'O alinhamento JUSTIFICADO deixa o texto alinhado nas duas margens (esquerda e direita).', 'verdadeiro_falso', 1, 'Justificar alinha o texto em ambas as margens, deixando-o "reto" dos dois lados.', '↔️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000139', 'a4a4a4a4-0000-4000-8000-000000000027', 'Para inserir uma tabela de 3 colunas e 10 linhas, devemos ir à guia:', 'multipla_escolha', 2, 'Inserir > Tabela permite definir o número de colunas e linhas.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000140', 'a4a4a4a4-0000-4000-8000-000000000027', 'Segundo a ABNT, as margens superior e esquerda devem ser de 3 cm.', 'verdadeiro_falso', 3, 'A ABNT define 3 cm para margens superior e esquerda, e 2 cm para inferior e direita.', '📐', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000141', 'a4a4a4a4-0000-4000-8000-000000000027', 'Qual recurso permite criar um link clicável para um site dentro do documento?', 'multipla_escolha', 4, 'O hiperlink cria uma conexão clicável para sites, e-mails ou outras partes do documento.', '🔗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000142', 'a4a4a4a4-0000-4000-8000-000000000027', 'O atalho Ctrl + ] aumenta o tamanho da fonte do texto selecionado.', 'verdadeiro_falso', 5, 'Ctrl + ] aumenta e Ctrl + [ diminui o tamanho da fonte.', '🔠', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000143', 'a4a4a4a4-0000-4000-8000-000000000027', 'Para um documento ABNT, qual o espaçamento entre linhas recomendado?', 'multipla_escolha', 6, 'A ABNT recomenda espaçamento de 1,5 entre as linhas do texto.', '📏', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + S', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + N', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + I', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + P', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000138'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000138'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Design', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000140'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000140'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Hiperlink', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Sumário', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Capitular', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Rodapé', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000142'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000142'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '1,5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '3,0', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '0,5', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '5,0', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
