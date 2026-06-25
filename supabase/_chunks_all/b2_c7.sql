-- Quiz 13 (Lição: Armazenamento em Nuvem e Extensões)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000063', 'a4a4a4a4-0000-4000-8000-000000000013', 'O que é armazenamento em nuvem?', 'multipla_escolha', 0, 'É guardar arquivos em servidores remotos, acessíveis pela internet.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000064', 'a4a4a4a4-0000-4000-8000-000000000013', 'O Google Drive é um serviço de armazenamento em nuvem.', 'verdadeiro_falso', 1, 'O Google Drive guarda arquivos na nuvem, acessíveis de qualquer dispositivo.', '📁', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000065', 'a4a4a4a4-0000-4000-8000-000000000013', 'Qual destes NÃO é um serviço de armazenamento em nuvem?', 'multipla_escolha', 2, 'O Paint é um programa de desenho, não um serviço de nuvem.', '🖌️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000066', 'a4a4a4a4-0000-4000-8000-000000000013', 'Para acessar arquivos na nuvem é necessário ter conexão com a internet.', 'verdadeiro_falso', 3, 'A nuvem depende da internet para acessar e sincronizar os arquivos.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000067', 'a4a4a4a4-0000-4000-8000-000000000013', 'O que são extensões do Google Chrome?', 'multipla_escolha', 4, 'Extensões são pequenos programas que adicionam recursos ao navegador.', '🧩', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Guardar arquivos em servidores acessíveis pela internet', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Guardar arquivos apenas no HD do PC', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Imprimir documentos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000064'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000064'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'Paint', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'OneDrive', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'Dropbox', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'iCloud', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000066'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000066'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Pequenos programas que adicionam funções ao navegador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Tipos de cabo de internet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Peças do computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Modelos de impressora', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
