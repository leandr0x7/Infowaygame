-- Quiz 9 (Lição: Teclas de Atalho do Windows)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000043', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho COPIA o item selecionado?', 'multipla_escolha', 0, 'Ctrl + C copia o item selecionado para a área de transferência.', '⌨️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000044', 'a4a4a4a4-0000-4000-8000-000000000009', 'O atalho Ctrl + V serve para COLAR o item copiado.', 'verdadeiro_falso', 1, 'Ctrl + V cola o conteúdo da área de transferência.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000045', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho abre o Explorador de Arquivos?', 'multipla_escolha', 2, 'Windows + E abre o Explorador de Arquivos.', '📁', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000046', 'a4a4a4a4-0000-4000-8000-000000000009', 'O atalho Alt + F4 fecha o aplicativo ativo.', 'verdadeiro_falso', 3, 'Alt + F4 fecha a janela ou programa que está em uso.', '❌', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000047', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho serve para DESFAZER a última ação?', 'multipla_escolha', 4, 'Ctrl + Z desfaz a última ação realizada.', '↩️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + C', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + V', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + X', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + Z', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000044'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000044'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + E', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + D', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + L', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + R', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000046'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000046'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + Z', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + C', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'F2', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
