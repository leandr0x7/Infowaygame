-- Quiz 10 (Lição: Gerenciamento de Arquivos e Pastas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000048', 'a4a4a4a4-0000-4000-8000-000000000010', 'Como se chama o programa do Windows usado para encontrar e organizar arquivos?', 'multipla_escolha', 0, 'O Explorador de Arquivos (Windows Explorer) gerencia pastas e arquivos.', '📂', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000049', 'a4a4a4a4-0000-4000-8000-000000000010', 'PNG e JPEG são tipos de arquivos de:', 'multipla_escolha', 1, 'PNG e JPEG são formatos de arquivos de imagem.', '🖼️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000050', 'a4a4a4a4-0000-4000-8000-000000000010', 'Os arquivos no Windows são organizados dentro de pastas e subpastas.', 'verdadeiro_falso', 2, 'As pastas servem para organizar e agrupar os arquivos.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000051', 'a4a4a4a4-0000-4000-8000-000000000010', 'Qual atalho exclui um arquivo de forma PERMANENTE (sem ir para a lixeira)?', 'multipla_escolha', 3, 'Shift + Delete exclui o arquivo definitivamente, sem passar pela Lixeira.', '🗑️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000052', 'a4a4a4a4-0000-4000-8000-000000000010', 'MP3 e WAV são formatos de arquivos de música/áudio.', 'verdadeiro_falso', 4, 'MP3 e WAV são formatos comuns de arquivos de som.', '🎵', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Explorador de Arquivos', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Painel de Controle', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Bloco de Notas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Calculadora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Imagem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Música', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Vídeo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000050'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000050'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Shift + Delete', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Ctrl + Delete', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Apenas Delete', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Alt + Delete', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000052'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000052'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
