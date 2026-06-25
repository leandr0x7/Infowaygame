-- Quiz 25 (Lição: Tabelas e Gráficos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000127', 'a4a4a4a4-0000-4000-8000-000000000025', 'Como se chama cada "quadradinho" de uma tabela (cruzamento de linha e coluna)?', 'multipla_escolha', 0, 'Cada quadradinho da tabela é chamado de célula.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000128', 'a4a4a4a4-0000-4000-8000-000000000025', 'As tabelas são formadas por linhas (horizontais) e colunas (verticais).', 'verdadeiro_falso', 1, 'Linhas são horizontais e colunas são verticais.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000129', 'a4a4a4a4-0000-4000-8000-000000000025', 'Em qual guia encontramos a opção de inserir tabelas e gráficos?', 'multipla_escolha', 2, 'Tabelas e gráficos ficam na guia Inserir.', '➕', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000130', 'a4a4a4a4-0000-4000-8000-000000000025', 'Para que servem os gráficos em um documento?', 'multipla_escolha', 3, 'Gráficos transformam números em imagens, facilitando a interpretação dos dados.', '📊', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000131', 'a4a4a4a4-0000-4000-8000-000000000025', 'Unir duas ou mais células de uma tabela em uma só é chamado de "mesclar células".', 'verdadeiro_falso', 4, 'Mesclar células junta várias células em uma única.', '🔗', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Célula', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Linha', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Coluna', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Margem', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000128'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000128'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Exibir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Representar dados de forma visual e fácil de entender', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Deixar o documento mais pesado', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Substituir o texto por imagens', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Apagar as tabelas', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000131'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000131'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
