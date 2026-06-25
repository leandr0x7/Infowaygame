-- Quiz 20 (BOSS: Desafio Final Segurança Digital)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000100', 'a4a4a4a4-0000-4000-8000-000000000020', 'Um vírus que se espalha sozinho pela rede, sem precisar de um arquivo hospedeiro, é chamado de:', 'multipla_escolha', 0, 'O worm se replica e se espalha sozinho pelas redes.', '🪱', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000101', 'a4a4a4a4-0000-4000-8000-000000000020', 'Phishing é um exemplo de engenharia social.', 'verdadeiro_falso', 1, 'O phishing manipula a vítima psicologicamente, sendo engenharia social.', '🎣', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000102', 'a4a4a4a4-0000-4000-8000-000000000020', 'Qual destas atitudes é a MAIS SEGURA?', 'multipla_escolha', 2, 'Usar senhas fortes e diferentes para cada conta é a atitude mais segura.', '🔐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000103', 'a4a4a4a4-0000-4000-8000-000000000020', 'O adware é um malware que exibe anúncios indesejados de forma insistente.', 'verdadeiro_falso', 3, 'Adware enche o sistema de propagandas indesejadas.', '📢', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000104', 'a4a4a4a4-0000-4000-8000-000000000020', 'O "sequestro de perfil" em redes sociais acontece quando:', 'multipla_escolha', 4, 'É quando um golpista invade e assume o controle da conta da vítima.', '🔓', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000105', 'a4a4a4a4-0000-4000-8000-000000000020', 'Devemos clicar em qualquer link recebido por mensagem se o remetente parecer um amigo.', 'verdadeiro_falso', 5, 'Mesmo de "amigos", links podem ser golpes; sempre desconfie e confirme.', '🚫', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000106', 'a4a4a4a4-0000-4000-8000-000000000020', 'Qual é a finalidade principal de um golpe financeiro online?', 'multipla_escolha', 6, 'Golpes financeiros visam roubar dinheiro ou dados bancários da vítima.', '💰', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Worm', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Planilha', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Firewall', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Backup', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000101'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000101'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Usar senhas fortes e diferentes para cada conta', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Usar a mesma senha em tudo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Anotar a senha em um post-it no monitor', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Compartilhar a senha com amigos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000103'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000103'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'Um golpista invade e assume o controle da conta', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'O usuário troca a foto de perfil', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'A conta ganha um selo de verificação', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'O app é atualizado', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000105'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000105'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Roubar dinheiro ou dados bancários', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Ajudar o usuário a economizar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Organizar as finanças', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Dar dinheiro de graça', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
