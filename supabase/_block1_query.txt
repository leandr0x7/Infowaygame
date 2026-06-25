-- ========================= TRILHA 1: IPD ====================================
-- Quiz 1 (Lição: O que é Informática?)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000001', 'a4a4a4a4-0000-4000-8000-000000000001', 'O que significa a palavra "informática"?', 'multipla_escolha', 0, 'Informática vem de "informação automática": o tratamento automático da informação por computadores.', '💡', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000002', 'a4a4a4a4-0000-4000-8000-000000000001', 'A pessoa que opera o computador é chamada de usuário.', 'verdadeiro_falso', 1, 'O usuário é quem interage e utiliza o computador para realizar suas tarefas.', '👤', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000003', 'a4a4a4a4-0000-4000-8000-000000000001', 'Qual destes é um tipo de computador?', 'multipla_escolha', 2, 'Notebook, desktop, tablet e smartphone são tipos de computadores de uso pessoal.', '💻', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000004', 'a4a4a4a4-0000-4000-8000-000000000001', 'A interface é a parte do sistema com a qual o usuário interage (telas, ícones e botões).', 'verdadeiro_falso', 3, 'A interface é justamente o meio de comunicação entre o usuário e o computador.', '🖥️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000005', 'a4a4a4a4-0000-4000-8000-000000000001', 'Qual tecla do teclado serve para apagar o caractere à esquerda do cursor?', 'multipla_escolha', 4, 'A tecla Backspace apaga o caractere imediatamente à esquerda do cursor.', '⌨️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Informação automática', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Informação manual', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Forma de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Tipo de monitor', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000002'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000002'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Notebook', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Estabilizador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Cabo de força', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Tomada', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000004'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000004'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Backspace', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Caps Lock', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Enter', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Shift', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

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

-- Quiz 6 (BOSS: Desafio Final Fundamentos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000026', 'a4a4a4a4-0000-4000-8000-000000000006', 'Classifique: o mouse é hardware ou software?', 'multipla_escolha', 0, 'O mouse é uma peça física, portanto é hardware.', '🖱️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000027', 'a4a4a4a4-0000-4000-8000-000000000006', 'A CPU faz parte do software do computador.', 'verdadeiro_falso', 1, 'A CPU é hardware: um componente físico, não um programa.', '🧠', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000028', 'a4a4a4a4-0000-4000-8000-000000000006', 'Quantos bits formam 1 byte?', 'multipla_escolha', 2, 'Um byte é formado por 8 bits.', '🔢', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000029', 'a4a4a4a4-0000-4000-8000-000000000006', 'Qual a principal diferença entre o estabilizador e o nobreak?', 'multipla_escolha', 3, 'O nobreak tem bateria e mantém o PC ligado na falta de energia; o estabilizador apenas regula a tensão.', '🔋', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000030', 'a4a4a4a4-0000-4000-8000-000000000006', 'O SSD é um dispositivo de armazenamento de dados.', 'verdadeiro_falso', 4, 'O SSD guarda arquivos e o sistema operacional de forma permanente.', '💾', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000031', 'a4a4a4a4-0000-4000-8000-000000000006', 'Qual conjunto contém APENAS periféricos de entrada?', 'multipla_escolha', 5, 'Teclado, mouse e scanner enviam dados ao computador, sendo todos de entrada.', '⌨️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000032', 'a4a4a4a4-0000-4000-8000-000000000006', 'A memória RAM é uma memória de armazenamento permanente como o HD.', 'verdadeiro_falso', 6, 'A RAM é volátil (temporária); o HD/SSD é que armazena de forma permanente.', '🧮', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Hardware', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Software', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Um aplicativo', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000026'::uuid, 'Um sistema operacional', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000027'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000027'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '8 bits', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '2 bits', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '10 bits', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000028'::uuid, '100 bits', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'O nobreak tem bateria e segura o PC ligado na falta de energia', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'Não há diferença entre eles', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'O estabilizador tem bateria interna', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000029'::uuid, 'O nobreak serve para imprimir documentos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000030'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000030'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Teclado, mouse e scanner', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Monitor, impressora e caixa de som', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Teclado, monitor e impressora', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000031'::uuid, 'Mouse, caixa de som e webcam', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000032'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000032'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

