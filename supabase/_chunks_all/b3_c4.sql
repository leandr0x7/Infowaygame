-- Quiz 18 (Lição: Golpes e Ataques Psicológicos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000090', 'a4a4a4a4-0000-4000-8000-000000000018', 'O que é um perfil falso nas redes sociais?', 'multipla_escolha', 0, 'É uma conta criada com identidade falsa para enganar e aplicar golpes.', '🎭', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000091', 'a4a4a4a4-0000-4000-8000-000000000018', 'Criar senhas fortes e diferentes ajuda a proteger contra ataques a credenciais.', 'verdadeiro_falso', 1, 'Senhas fortes e únicas dificultam o roubo de contas.', '🔐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000092', 'a4a4a4a4-0000-4000-8000-000000000018', 'Golpistas costumam criar SENSO DE URGÊNCIA ("aja agora!") para:', 'multipla_escolha', 2, 'A urgência tira o tempo de pensar, fazendo a vítima agir por impulso.', '⏰', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000093', 'a4a4a4a4-0000-4000-8000-000000000018', 'Espalhar boatos e informações falsas é chamado de desinformação.', 'verdadeiro_falso', 3, 'Desinformação é a propagação de conteúdo falso, muitas vezes proposital.', '📰', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000094', 'a4a4a4a4-0000-4000-8000-000000000018', 'Um amigo manda mensagem pedindo dinheiro por um app de pagamento, com pressa. O ideal é:', 'multipla_escolha', 4, 'Confirme por outro meio (ligação), pois o perfil pode ter sido sequestrado.', '💸', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Conta com identidade falsa criada para enganar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Uma conta verificada oficial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Um jogo online', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Um filtro de fotos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000091'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000091'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Fazer a vítima agir sem pensar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Ajudar a vítima a refletir', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Dar mais segurança', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Economizar tempo da vítima', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000093'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000093'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Confirmar por outro meio antes de enviar dinheiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Enviar o dinheiro na hora', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Ignorar e bloquear o banco', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Compartilhar sua senha com o amigo', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
