-- Quiz 5 (Lição: Periféricos de Entrada e Saída)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000021', 'a4a4a4a4-0000-4000-8000-000000000005', 'Qual destes é um periférico de ENTRADA de dados?', 'multipla_escolha', 0, 'O teclado envia dados PARA o computador, sendo um periférico de entrada.', '🖱️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000022', 'a4a4a4a4-0000-4000-8000-000000000005', 'O monitor é um periférico de saída.', 'verdadeiro_falso', 1, 'O monitor exibe informações ao usuário, sendo periférico de saída.', '🖥️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000023', 'a4a4a4a4-0000-4000-8000-000000000005', 'Qual destes é um periférico de SAÍDA?', 'multipla_escolha', 2, 'A impressora recebe dados do PC e os imprime: é periférico de saída.', '🖨️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000024', 'a4a4a4a4-0000-4000-8000-000000000005', 'A webcam é um periférico de entrada, pois captura imagem e envia ao computador.', 'verdadeiro_falso', 3, 'A webcam captura dados (imagem) e os envia ao PC: é entrada.', '📷', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000025', 'a4a4a4a4-0000-4000-8000-000000000005', 'Qual profissional da área de TI é responsável por criar programas e sistemas?', 'multipla_escolha', 4, 'O programador (desenvolvedor) escreve códigos para criar softwares.', '👨‍💻', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000021'::uuid, 'Teclado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000021'::uuid, 'Monitor', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000021'::uuid, 'Impressora', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000021'::uuid, 'Caixa de som', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000022'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000022'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000023'::uuid, 'Impressora', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000023'::uuid, 'Teclado', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000023'::uuid, 'Mouse', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000023'::uuid, 'Scanner', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000024'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000024'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000025'::uuid, 'Programador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000025'::uuid, 'Digitador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000025'::uuid, 'Operador de caixa', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000025'::uuid, 'Recepcionista', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
