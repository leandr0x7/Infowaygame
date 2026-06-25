-- Quiz 12 (Lição: E-mail e Correio Eletrônico)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000058', 'a4a4a4a4-0000-4000-8000-000000000012', 'Qual é o serviço de e-mail da empresa Google?', 'multipla_escolha', 0, 'O Gmail é o serviço de e-mail do Google.', '📧', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000059', 'a4a4a4a4-0000-4000-8000-000000000012', 'O Outlook é o serviço de e-mail da Microsoft.', 'verdadeiro_falso', 1, 'O Outlook pertence à Microsoft e dá acesso a serviços como a Microsoft Store.', '📨', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000060', 'a4a4a4a4-0000-4000-8000-000000000012', 'Para enviar um arquivo junto com o e-mail, usamos o recurso de:', 'multipla_escolha', 2, 'O anexo permite enviar arquivos junto da mensagem de e-mail.', '📎', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000061', 'a4a4a4a4-0000-4000-8000-000000000012', 'O ícone usado para anexar arquivos costuma ser um clipe de papel.', 'verdadeiro_falso', 3, 'O símbolo de anexar é um clipe de papel na maioria dos serviços de e-mail.', '📌', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000062', 'a4a4a4a4-0000-4000-8000-000000000012', 'É possível enviar o mesmo e-mail para várias pessoas ao mesmo tempo.', 'verdadeiro_falso', 4, 'Basta adicionar vários endereços no campo de destinatários.', '👨‍👩‍👧', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'Gmail', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'Outlook', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'iCloud', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'Yahoo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000059'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000059'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Anexo', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Assunto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Assinatura', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Rascunho', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000061'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000061'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000062'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000062'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
