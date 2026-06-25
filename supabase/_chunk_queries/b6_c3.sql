-- Quiz 37 (Lição: Transformar, Mídia e SmartArt)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000191', 'a4a4a4a4-0000-4000-8000-000000000037', 'O que é uma SmartArt no PowerPoint?', 'multipla_escolha', 0, 'SmartArt é um recurso para criar diagramas e organogramas de forma visual.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000192', 'a4a4a4a4-0000-4000-8000-000000000037', 'A transição "Transformar" cria animações suaves entre slides parecidos.', 'verdadeiro_falso', 1, 'O efeito Transformar anima as mudanças de posição, tamanho e cor entre slides.', '🪄', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000193', 'a4a4a4a4-0000-4000-8000-000000000037', 'É possível transformar uma apresentação do PowerPoint em vídeo (MP4).', 'verdadeiro_falso', 2, 'Em Arquivo > Exportar > Criar um Vídeo, salvamos a apresentação como vídeo.', '🎬', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000194', 'a4a4a4a4-0000-4000-8000-000000000037', 'Para inserir um modelo 3D, qual guia devemos usar?', 'multipla_escolha', 3, 'Os modelos 3D ficam na guia Inserir.', '🧊', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000195', 'a4a4a4a4-0000-4000-8000-000000000037', 'Como adicionar uma música (áudio) à apresentação?', 'multipla_escolha', 4, 'Em Inserir > Áudio, escolhemos um arquivo de som para a apresentação.', '🎵', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Um recurso para criar diagramas e organogramas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Um tipo de vírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Uma fonte de letra', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Um navegador', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000192'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000192'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000193'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000193'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Design', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Transições', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Inserir > Áudio', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Design > Cor', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Revisão > Ortografia', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Layout > Slide', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
