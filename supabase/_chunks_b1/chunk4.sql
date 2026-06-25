-- Quiz 4 (Lição: Componentes Internos do PC)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000016', 'a4a4a4a4-0000-4000-8000-000000000004', 'Qual componente é considerado o "cérebro" do computador?', 'multipla_escolha', 0, 'A CPU (processador) executa as instruções e cálculos do computador.', '🧠', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000017', 'a4a4a4a4-0000-4000-8000-000000000004', 'A memória RAM perde seus dados quando o computador é desligado.', 'verdadeiro_falso', 1, 'A RAM é uma memória volátil: seu conteúdo é apagado ao desligar o PC.', '🧮', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000018', 'a4a4a4a4-0000-4000-8000-000000000004', 'Qual peça conecta e integra todos os componentes do computador?', 'multipla_escolha', 2, 'A placa-mãe é a base que liga CPU, memória e demais componentes.', '🔧', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000019', 'a4a4a4a4-0000-4000-8000-000000000004', 'Entre HD e SSD, qual costuma ser mais rápido?', 'multipla_escolha', 3, 'O SSD não tem partes móveis e acessa os dados muito mais rápido que o HD.', '💾', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000020', 'a4a4a4a4-0000-4000-8000-000000000004', 'A BIOS é responsável por iniciar o computador e reconhecer o hardware básico.', 'verdadeiro_falso', 4, 'A BIOS faz a checagem inicial e dá a partida no sistema (boot).', '⚡', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000016'::uuid, 'CPU (Processador)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000016'::uuid, 'Monitor', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000016'::uuid, 'Teclado', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000016'::uuid, 'Impressora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000017'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000017'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000018'::uuid, 'Placa-mãe', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000018'::uuid, 'Mouse', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000018'::uuid, 'Caixa de som', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000018'::uuid, 'Webcam', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000019'::uuid, 'SSD', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000019'::uuid, 'HD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000019'::uuid, 'Os dois têm a mesma velocidade', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000019'::uuid, 'Disquete', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000020'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000020'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);
