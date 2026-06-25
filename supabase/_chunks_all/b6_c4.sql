-- Quiz 38 (Lição: Hiperlinks entre Slides)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000196', 'a4a4a4a4-0000-4000-8000-000000000038', 'Qual a função de um hiperlink no PowerPoint?', 'multipla_escolha', 0, 'O hiperlink permite saltar para outro slide, documento ou site ao ser clicado.', '🔗', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000197', 'a4a4a4a4-0000-4000-8000-000000000038', 'O hiperlink só pode ser usado em imagens, nunca em textos ou formas.', 'verdadeiro_falso', 1, 'O hiperlink pode ser aplicado a textos, imagens, formas e botões.', '🖱️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000198', 'a4a4a4a4-0000-4000-8000-000000000038', 'Quando é mais útil usar hiperlinks entre slides?', 'multipla_escolha', 2, 'Hiperlinks são úteis em apresentações grandes, para ir direto ao slide desejado.', '📑', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000199', 'a4a4a4a4-0000-4000-8000-000000000038', 'Um botão de ação "Ir para Página Inicial" tem o formato de uma casinha.', 'verdadeiro_falso', 3, 'O botão de ação de página inicial é representado por uma casinha.', '🏠', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000200', 'a4a4a4a4-0000-4000-8000-000000000038', 'Para criar um link que leve a outro slide, usamos a opção:', 'multipla_escolha', 4, 'Em Inserir > Link, escolhemos "Colocar neste documento" para apontar a outro slide.', '🧭', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Saltar para outro slide, documento ou site ao clicar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Mudar a cor de fundo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Apagar um slide', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Salvar o arquivo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000197'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000197'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Em apresentações grandes, para ir direto a um slide', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Apenas em apresentações de 1 slide', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Nunca é útil', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Somente para imprimir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000199'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000199'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Inserir > Link > Colocar neste documento', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Design > Tema', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Transições > Som', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Revisão > Comentário', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
