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
