-- Quiz 2 (Lição: Hardware e Software)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000006', 'a4a4a4a4-0000-4000-8000-000000000002', 'O que é HARDWARE?', 'multipla_escolha', 0, 'Hardware é a parte física do computador, ou seja, tudo que podemos tocar.', '🧩', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000007', 'a4a4a4a4-0000-4000-8000-000000000002', 'O Windows 11 é um exemplo de software.', 'verdadeiro_falso', 1, 'O sistema operacional é um software: um programa que gerencia o computador.', '🪟', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000008', 'a4a4a4a4-0000-4000-8000-000000000002', 'Qual destes é um exemplo de SOFTWARE?', 'multipla_escolha', 2, 'O Microsoft Word é um programa (software); os demais são peças físicas (hardware).', '💿', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000009', 'a4a4a4a4-0000-4000-8000-000000000002', 'O teclado é um componente de hardware.', 'verdadeiro_falso', 3, 'O teclado é físico, portanto é hardware.', '⌨️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000010', 'a4a4a4a4-0000-4000-8000-000000000002', 'Software pode ser definido como:', 'multipla_escolha', 4, 'Software é a parte lógica: os programas e instruções que comandam o hardware.', '🧠', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000006'::uuid, 'A parte física do computador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000006'::uuid, 'Os programas instalados', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000006'::uuid, 'A conexão de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000006'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000007'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000007'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000008'::uuid, 'Microsoft Word', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000008'::uuid, 'Monitor', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000008'::uuid, 'Mouse', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000008'::uuid, 'Placa-mãe', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000009'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000009'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000010'::uuid, 'A parte lógica: os programas e instruções', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000010'::uuid, 'As peças internas do gabinete', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000010'::uuid, 'Os cabos de energia', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000010'::uuid, 'A tela do monitor', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
