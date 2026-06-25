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

-- Quiz 16 (Lição: Cuidados com a IA e Deepfakes)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000080', 'a4a4a4a4-0000-4000-8000-000000000016', 'O que é um deepfake?', 'multipla_escolha', 0, 'Deepfake é um vídeo ou imagem falsa criada por IA que imita uma pessoa real.', '🎭', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000081', 'a4a4a4a4-0000-4000-8000-000000000016', 'Deepfakes podem ser usados para enganar pessoas e espalhar notícias falsas.', 'verdadeiro_falso', 1, 'Deepfakes são uma ameaça por permitir golpes e desinformação convincentes.', '🚨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000082', 'a4a4a4a4-0000-4000-8000-000000000016', 'Ao ver um vídeo suspeito de uma celebridade pedindo dinheiro, o que devemos fazer?', 'multipla_escolha', 2, 'Devemos desconfiar e checar em fontes oficiais, pois pode ser um deepfake.', '🔍', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000083', 'a4a4a4a4-0000-4000-8000-000000000016', 'A IA só traz benefícios e nunca pode ser usada para o mal.', 'verdadeiro_falso', 3, 'A IA pode ser usada para o bem ou para golpes; por isso precisamos ter cuidado.', '⚖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000084', 'a4a4a4a4-0000-4000-8000-000000000016', 'Qual destas é uma desvantagem do uso indevido da IA?', 'multipla_escolha', 4, 'A criação de deepfakes e notícias falsas é um risco do uso indevido da IA.', '⚠️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Vídeo ou imagem falsa criada por IA imitando uma pessoa', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Um tipo de antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Uma rede social nova', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Um modelo de celular', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000081'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000081'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Desconfiar e checar em fontes oficiais', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Enviar dinheiro imediatamente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Compartilhar com todos os amigos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Clicar em todos os links do vídeo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000083'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000083'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Criação de deepfakes e notícias falsas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Ajudar em pesquisas escolares', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Traduzir textos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Organizar a agenda', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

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

-- Quiz 19 (Lição: Tipos de Malware)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000095', 'a4a4a4a4-0000-4000-8000-000000000019', 'O que é um malware?', 'multipla_escolha', 0, 'Malware é qualquer software malicioso criado para danificar ou invadir sistemas.', '🦠', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000096', 'a4a4a4a4-0000-4000-8000-000000000019', 'O ransomware "sequestra" arquivos e exige pagamento de resgate para liberá-los.', 'verdadeiro_falso', 1, 'O ransomware criptografa os arquivos e cobra resgate para devolvê-los.', '🔒', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000097', 'a4a4a4a4-0000-4000-8000-000000000019', 'Qual malware se disfarça de programa legítimo para enganar o usuário?', 'multipla_escolha', 2, 'O Trojan (Cavalo de Troia) se passa por um programa útil para invadir o PC.', '🐴', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000098', 'a4a4a4a4-0000-4000-8000-000000000019', 'O spyware é um malware que espiona e rouba informações do usuário.', 'verdadeiro_falso', 3, 'Spyware monitora e coleta dados sem o conhecimento da vítima.', '🕵️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000099', 'a4a4a4a4-0000-4000-8000-000000000019', 'Qual é uma boa forma de se proteger contra malwares?', 'multipla_escolha', 4, 'Manter um antivírus atualizado e evitar links suspeitos protege o computador.', '🛡️', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000095'::uuid, 'Software malicioso criado para danificar ou invadir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000095'::uuid, 'Um programa antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000095'::uuid, 'Um tipo de hardware', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000095'::uuid, 'Uma rede social', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000096'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000096'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000097'::uuid, 'Trojan (Cavalo de Troia)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000097'::uuid, 'Antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000097'::uuid, 'Firewall', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000097'::uuid, 'Backup', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000098'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000098'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000099'::uuid, 'Usar antivírus atualizado e evitar links suspeitos', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000099'::uuid, 'Clicar em todos os anúncios', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000099'::uuid, 'Baixar programas de sites desconhecidos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000099'::uuid, 'Desligar o antivírus', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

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

