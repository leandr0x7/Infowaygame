-- ================== TRILHA 3: SEGURANÇA DIGITAL =============================
-- Quiz 15 (Lição: O que é Inteligência Artificial?)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000075', 'a4a4a4a4-0000-4000-8000-000000000015', 'O que é Inteligência Artificial (IA)?', 'multipla_escolha', 0, 'IA é a tecnologia que permite às máquinas simular a inteligência humana, aprendendo e tomando decisões.', '🤖', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000076', 'a4a4a4a4-0000-4000-8000-000000000015', 'A IA está presente no nosso dia a dia, como em assistentes de voz e recomendações de vídeos.', 'verdadeiro_falso', 1, 'A IA já faz parte da rotina: assistentes, buscas e recomendações usam IA.', '📱', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000077', 'a4a4a4a4-0000-4000-8000-000000000015', 'Qual destas é uma Inteligência Artificial do Google?', 'multipla_escolha', 2, 'O Gemini é a IA desenvolvida pelo Google.', '✨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000078', 'a4a4a4a4-0000-4000-8000-000000000015', 'Devemos confiar 100% em tudo que uma IA responde, sem verificar.', 'verdadeiro_falso', 3, 'A IA pode errar; é importante checar as informações em fontes confiáveis.', '⚠️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000079', 'a4a4a4a4-0000-4000-8000-000000000015', 'Qual é um bom cuidado ao usar ferramentas de IA?', 'multipla_escolha', 4, 'Nunca devemos compartilhar dados pessoais e sensíveis com IAs.', '🛡️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Tecnologia que faz máquinas simularem a inteligência humana', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Um tipo de cabo de rede', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Uma marca de computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Um aplicativo de música', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000076'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000076'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Gemini', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Windows', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Excel', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Photoshop', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000078'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000078'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Não compartilhar dados pessoais e sensíveis', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Enviar suas senhas para a IA', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Acreditar em tudo sem checar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Compartilhar dados do cartão de crédito', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
