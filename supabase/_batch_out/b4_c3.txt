-- Quiz 23 (Lição: Configurar Página, Margens e Cabeçalho)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000117', 'a4a4a4a4-0000-4000-8000-000000000023', 'Em qual guia ficam as opções de configuração de página, margens e orientação?', 'multipla_escolha', 0, 'As opções de página ficam na guia Layout.', '📐', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000118', 'a4a4a4a4-0000-4000-8000-000000000023', 'As duas orientações de página possíveis são Retrato e Paisagem.', 'verdadeiro_falso', 1, 'Retrato (vertical) e Paisagem (horizontal) são as orientações disponíveis.', '🖼️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000119', 'a4a4a4a4-0000-4000-8000-000000000023', 'O que são as margens de um documento?', 'multipla_escolha', 2, 'As margens são os espaços em branco ao redor do conteúdo da página.', '⬜', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000120', 'a4a4a4a4-0000-4000-8000-000000000023', 'Em qual guia encontramos as opções de Cabeçalho e Rodapé?', 'multipla_escolha', 3, 'Cabeçalho e Rodapé ficam na guia Inserir.', '📋', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000121', 'a4a4a4a4-0000-4000-8000-000000000023', 'O atalho Ctrl + P abre as opções de impressão do documento.', 'verdadeiro_falso', 4, 'Ctrl + P abre a tela de impressão no Word.', '🖨️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Layout', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Exibir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000118'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000118'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'Os espaços em branco ao redor do conteúdo', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'A cor de fundo da página', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'O número de páginas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'O tipo de fonte usada', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Design', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Correspondências', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000121'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000121'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
