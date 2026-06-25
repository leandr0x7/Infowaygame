-- ========================= TRILHA 5: EXCEL ==================================
-- Quiz 28 (Lição: Interface e Estrutura do Excel)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000144', 'a4a4a4a4-0000-4000-8000-000000000028', 'O que é o Microsoft Excel?', 'multipla_escolha', 0, 'O Excel é um software de planilha eletrônica usado para organizar e analisar dados.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000145', 'a4a4a4a4-0000-4000-8000-000000000028', 'No Excel, o cruzamento de uma linha com uma coluna é chamado de célula.', 'verdadeiro_falso', 1, 'A célula é o encontro de uma linha com uma coluna.', '🔲', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000146', 'a4a4a4a4-0000-4000-8000-000000000028', 'No Excel, as colunas são identificadas por:', 'multipla_escolha', 2, 'As colunas são rotuladas por letras (A, B, C...) e as linhas por números.', '🔠', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000147', 'a4a4a4a4-0000-4000-8000-000000000028', 'As linhas do Excel são identificadas por números (1, 2, 3...).', 'verdadeiro_falso', 3, 'As linhas são numeradas sequencialmente.', '🔢', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000148', 'a4a4a4a4-0000-4000-8000-000000000028', 'O conjunto de planilhas que formam um arquivo do Excel é chamado de:', 'multipla_escolha', 4, 'O arquivo do Excel é a "Pasta de Trabalho", que contém várias planilhas.', '📁', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um software de planilha eletrônica', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um editor de texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um navegador de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um jogo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000145'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000145'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Letras (A, B, C...)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Números (1, 2, 3...)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Símbolos (#, @, $...)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Cores', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000147'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000147'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Pasta de Trabalho', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Documento', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Slide', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Célula', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
