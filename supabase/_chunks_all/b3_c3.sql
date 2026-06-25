-- Quiz 17 (Lição: Engenharia Social e Phishing)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000085', 'a4a4a4a4-0000-4000-8000-000000000017', 'O que é phishing?', 'multipla_escolha', 0, 'Phishing é um golpe que usa mensagens falsas para roubar dados e senhas das vítimas.', '🎣', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000086', 'a4a4a4a4-0000-4000-8000-000000000017', 'Engenharia social é a técnica de manipular pessoas para obter informações ou acesso.', 'verdadeiro_falso', 1, 'A engenharia social explora a confiança das pessoas, não falhas técnicas.', '🧠', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000087', 'a4a4a4a4-0000-4000-8000-000000000017', 'Um golpe de phishing aplicado por SMS (mensagem de texto) é chamado de:', 'multipla_escolha', 2, 'Smishing é o phishing feito por SMS.', '📲', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000088', 'a4a4a4a4-0000-4000-8000-000000000017', 'O golpe de phishing feito por ligação telefônica é chamado de vishing.', 'verdadeiro_falso', 3, 'Vishing é o phishing por voz, feito em chamadas telefônicas.', '📞', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000089', 'a4a4a4a4-0000-4000-8000-000000000017', 'Você recebe um e-mail pedindo sua senha do banco com urgência. O que fazer?', 'multipla_escolha', 4, 'Bancos nunca pedem senha por e-mail; não responda e não clique em links.', '🚫', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Golpe que usa mensagens falsas para roubar dados', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Um programa de edição de fotos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Um tipo de pescaria esportiva', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Uma rede social', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000086'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000086'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Smishing', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Vishing', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Spam', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Spyware', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000088'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000088'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Não responder e não clicar em nenhum link', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Responder com a senha rapidamente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Clicar no link para confirmar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Encaminhar para todos os contatos', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
