-- Quiz 24 (Lição: Colunas, Letra Capitular e Bordas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000122', 'a4a4a4a4-0000-4000-8000-000000000024', 'O recurso de COLUNAS no Word permite organizar o texto como em:', 'multipla_escolha', 0, 'As colunas organizam o texto como em um jornal, em duas ou mais divisões.', '📰', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000123', 'a4a4a4a4-0000-4000-8000-000000000024', 'A letra capitular é uma letra maiúscula grande no início de um parágrafo, usada como decoração.', 'verdadeiro_falso', 1, 'A capitular é uma letra grande decorativa que inicia o parágrafo.', '🅰️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000124', 'a4a4a4a4-0000-4000-8000-000000000024', 'Em qual guia ficam as opções de Bordas de Página e Cor da Página?', 'multipla_escolha', 2, 'Bordas de Página e Cor da Página ficam na guia Design.', '🎨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000125', 'a4a4a4a4-0000-4000-8000-000000000024', 'Em qual guia encontramos a opção para inserir a letra capitular?', 'multipla_escolha', 3, 'A letra capitular fica na guia Inserir.', '🔡', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000126', 'a4a4a4a4-0000-4000-8000-000000000024', 'No Word só é possível usar bordas de linha simples, sem desenhos.', 'verdadeiro_falso', 4, 'O Word oferece bordas artísticas com desenhos, além das simples.', '🖌️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Um jornal', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Uma planilha', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Um vídeo', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Um e-mail', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000123'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000123'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Design', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Referências', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Exibir', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Design', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000126'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000126'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
