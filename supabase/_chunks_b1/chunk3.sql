-- Quiz 3 (Lição: Bits, Bytes e Proteção Elétrica)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000011', 'a4a4a4a4-0000-4000-8000-000000000003', 'Qual é a menor unidade de informação de um computador?', 'multipla_escolha', 0, 'O bit é a menor unidade e assume apenas dois valores: 0 ou 1.', '🔢', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000012', 'a4a4a4a4-0000-4000-8000-000000000003', 'Um byte é formado por 8 bits.', 'verdadeiro_falso', 1, 'Cada byte é composto por um conjunto de 8 bits.', '🧮', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000013', 'a4a4a4a4-0000-4000-8000-000000000003', 'Qual dispositivo protege o computador contra variações de energia (sobe e desce de tensão)?', 'multipla_escolha', 2, 'O estabilizador regula a tensão, protegendo contra picos e quedas de energia.', '🔌', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000014', 'a4a4a4a4-0000-4000-8000-000000000003', 'O nobreak mantém o computador ligado por alguns minutos mesmo quando falta energia.', 'verdadeiro_falso', 3, 'O nobreak possui bateria interna que alimenta o PC durante quedas de energia.', '🔋', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000015', 'a4a4a4a4-0000-4000-8000-000000000003', 'Coloque em ordem crescente de tamanho:', 'multipla_escolha', 4, 'A ordem correta é: bit, byte, kilobyte, megabyte, gigabyte.', '📏', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000011'::uuid, 'O bit', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000011'::uuid, 'O byte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000011'::uuid, 'O gigabyte', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000011'::uuid, 'O megabyte', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000012'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000012'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000013'::uuid, 'Estabilizador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000013'::uuid, 'Mouse', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000013'::uuid, 'Monitor', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000013'::uuid, 'Pen drive', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000014'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000014'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000015'::uuid, 'Bit, byte, kilobyte, megabyte, gigabyte', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000015'::uuid, 'Byte, bit, megabyte, kilobyte, gigabyte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000015'::uuid, 'Gigabyte, megabyte, kilobyte, byte, bit', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000015'::uuid, 'Kilobyte, bit, byte, gigabyte, megabyte', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
