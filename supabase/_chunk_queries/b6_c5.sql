-- Quiz 39 (BOSS: Desafio Final PowerPoint)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000201', 'a4a4a4a4-0000-4000-8000-000000000039', 'Qual atalho cria um NOVO slide na apresentação?', 'multipla_escolha', 0, 'Ctrl + M insere um novo slide.', '➕', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000202', 'a4a4a4a4-0000-4000-8000-000000000039', 'A diferença entre transição e animação: transição é ENTRE slides; animação é DENTRO do slide.', 'verdadeiro_falso', 1, 'Transição ocorre na troca de slides; animação move elementos dentro do slide.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000203', 'a4a4a4a4-0000-4000-8000-000000000039', 'Para iniciar a apresentação a partir do slide atual, usamos:', 'multipla_escolha', 2, 'Shift + F5 inicia a apresentação a partir do slide selecionado.', '▶️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000204', 'a4a4a4a4-0000-4000-8000-000000000039', 'O PowerPoint permite salvar a apresentação como PDF.', 'verdadeiro_falso', 3, 'Em Salvar como (F12), é possível escolher o formato PDF.', '📄', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000205', 'a4a4a4a4-0000-4000-8000-000000000039', 'As formas (retângulos, círculos, estrelas) servem para:', 'multipla_escolha', 4, 'As formas compõem o design e podem criar destaques e animações.', '🔷', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000206', 'a4a4a4a4-0000-4000-8000-000000000039', 'Para inserir uma imagem no slide, usamos a guia Inserir.', 'verdadeiro_falso', 5, 'A guia Inserir contém o botão Imagens.', '🖼️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000207', 'a4a4a4a4-0000-4000-8000-000000000039', 'Para uma apresentação rodar sozinha, configuramos o avanço automático na guia:', 'multipla_escolha', 6, 'Na guia Transições, definimos o tempo de avanço automático dos slides.', '⏱️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + M', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + N', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + P', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000202'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000202'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'Shift + F5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'F5', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'Ctrl + F5', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'Alt + F5', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000204'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000204'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Compor o design e criar destaques', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Fazer cálculos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Enviar e-mails', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Navegar na internet', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000206'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000206'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Transições', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Inserir', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
