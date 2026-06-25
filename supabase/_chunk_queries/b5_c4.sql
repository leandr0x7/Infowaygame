-- Quiz 31 (Lição: Criando Gráficos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000159', 'a4a4a4a4-0000-4000-8000-000000000031', 'Em qual guia ficam os ícones para adicionar gráficos no Excel?', 'multipla_escolha', 0, 'Os gráficos ficam na guia Inserir.', '📈', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000160', 'a4a4a4a4-0000-4000-8000-000000000031', 'Antes de criar um gráfico, devemos selecionar os dados da tabela.', 'verdadeiro_falso', 1, 'É preciso selecionar os dados que serão representados no gráfico.', '🖱️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000161', 'a4a4a4a4-0000-4000-8000-000000000031', 'Qual gráfico mostra os dados como "fatias" de um todo (porcentagens)?', 'multipla_escolha', 2, 'O gráfico de pizza mostra as porções de um todo em porcentagens.', '🥧', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000162', 'a4a4a4a4-0000-4000-8000-000000000031', 'O gráfico de linhas é ideal para acompanhar dados ao longo do tempo.', 'verdadeiro_falso', 3, 'O gráfico de linhas mostra bem a evolução dos dados no tempo.', '📉', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000163', 'a4a4a4a4-0000-4000-8000-000000000031', 'O que é um minigráfico (sparkline) no Excel?', 'multipla_escolha', 4, 'É um gráfico pequeno que cabe dentro de uma única célula.', '📐', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Fórmulas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Dados', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000160'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000160'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de pizza', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de linhas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de colunas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de barras', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000162'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000162'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Um gráfico pequeno que cabe em uma célula', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Um gráfico que ocupa a tela inteira', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Um tipo de fórmula', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Uma planilha extra', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
