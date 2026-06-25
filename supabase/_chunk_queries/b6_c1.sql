-- ====================== TRILHA 6: POWERPOINT ================================
-- Quiz 35 (Lição: Interface e Guias do PowerPoint)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000181', 'a4a4a4a4-0000-4000-8000-000000000035', 'Qual a principal função do PowerPoint?', 'multipla_escolha', 0, 'O PowerPoint serve para criar, editar e exibir apresentações de slides.', '📽️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000182', 'a4a4a4a4-0000-4000-8000-000000000035', 'Cada página de uma apresentação do PowerPoint é chamada de slide.', 'verdadeiro_falso', 1, 'Cada "tela" da apresentação é um slide.', '🖼️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000183', 'a4a4a4a4-0000-4000-8000-000000000035', 'Em qual guia podemos alterar e personalizar o TEMA da apresentação?', 'multipla_escolha', 2, 'A guia Design permite mudar o tema e o plano de fundo dos slides.', '🎨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000184', 'a4a4a4a4-0000-4000-8000-000000000035', 'A ferramenta LAYOUT é usada para escolher a organização dos elementos do slide.', 'verdadeiro_falso', 3, 'O Layout define a disposição de títulos, textos e conteúdos no slide.', '📐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000185', 'a4a4a4a4-0000-4000-8000-000000000035', 'Qual é a extensão padrão de um arquivo do PowerPoint?', 'multipla_escolha', 4, 'O arquivo do PowerPoint é salvo com a extensão .pptx.', '💾', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Criar e exibir apresentações de slides', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Fazer cálculos em planilhas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Editar textos longos como livros', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Navegar na internet', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000182'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000182'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Design', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Inserir', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Exibir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000184'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000184'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.pptx', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.docx', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.xlsx', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.mp3', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
