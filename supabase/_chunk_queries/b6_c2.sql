-- Quiz 36 (Lição: Formas, Transições e Animações)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000186', 'a4a4a4a4-0000-4000-8000-000000000036', 'Qual a função da ferramenta TRANSIÇÃO?', 'multipla_escolha', 0, 'A transição é o efeito visual aplicado na passagem de um slide para outro.', '🔄', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000187', 'a4a4a4a4-0000-4000-8000-000000000036', 'As ANIMAÇÕES são aplicadas a textos, objetos e imagens dentro de um slide.', 'verdadeiro_falso', 1, 'As animações dão movimento aos elementos dentro do slide.', '✨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000188', 'a4a4a4a4-0000-4000-8000-000000000036', 'Em qual guia adicionamos as Formas no PowerPoint?', 'multipla_escolha', 2, 'As formas ficam na guia Inserir.', '🔷', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000189', 'a4a4a4a4-0000-4000-8000-000000000036', 'É possível configurar os slides para avançarem automaticamente após um tempo.', 'verdadeiro_falso', 3, 'Na guia Transições, podemos definir o avanço automático após X segundos.', '⏱️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000190', 'a4a4a4a4-0000-4000-8000-000000000036', 'Qual tecla inicia a apresentação de slides do começo (tela cheia)?', 'multipla_escolha', 4, 'A tecla F5 inicia a apresentação do começo em tela cheia.', '▶️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Criar efeitos na passagem de um slide para outro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Mudar a cor da fonte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Fazer cálculos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Salvar o arquivo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000187'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000187'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Design', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Transições', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000189'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000189'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'F5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'F2', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'Esc', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'Tab', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
