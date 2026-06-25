-- ========================= TRILHA 5: EXCEL ==================================
-- Quiz 28 (Lição: Interface e Estrutura do Excel)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000144', 'a4a4a4a4-0000-4000-8000-000000000028', 'O que é o Microsoft Excel?', 'multipla_escolha', 0, 'O Excel é um software de planilha eletrônica usado para organizar e analisar dados.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000145', 'a4a4a4a4-0000-4000-8000-000000000028', 'No Excel, o cruzamento de uma linha com uma coluna é chamado de célula.', 'verdadeiro_falso', 1, 'A célula é o encontro de uma linha com uma coluna.', '🔲', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000146', 'a4a4a4a4-0000-4000-8000-000000000028', 'No Excel, as colunas são identificadas por:', 'multipla_escolha', 2, 'As colunas são rotuladas por letras (A, B, C...) e as linhas por números.', '🔠', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000147', 'a4a4a4a4-0000-4000-8000-000000000028', 'As linhas do Excel são identificadas por números (1, 2, 3...).', 'verdadeiro_falso', 3, 'As linhas são numeradas sequencialmente.', '🔢', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000148', 'a4a4a4a4-0000-4000-8000-000000000028', 'O conjunto de planilhas que formam um arquivo do Excel é chamado de:', 'multipla_escolha', 4, 'O arquivo do Excel é a "Pasta de Trabalho", que contém várias planilhas.', '📁', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um software de planilha eletrônica', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um editor de texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um navegador de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000144'::uuid, 'Um jogo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000145'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000145'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Letras (A, B, C...)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Números (1, 2, 3...)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Símbolos (#, @, $...)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000146'::uuid, 'Cores', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000147'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000147'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Pasta de Trabalho', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Documento', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Slide', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000148'::uuid, 'Célula', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 29 (Lição: Operações Básicas e Fórmulas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000149', 'a4a4a4a4-0000-4000-8000-000000000029', 'Qual caractere devemos digitar para INICIAR uma fórmula no Excel?', 'multipla_escolha', 0, 'Toda fórmula no Excel começa com o sinal de igual (=).', '🟰', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000150', 'a4a4a4a4-0000-4000-8000-000000000029', 'Qual sinal é usado para MULTIPLICAÇÃO no Excel?', 'multipla_escolha', 1, 'O asterisco (*) representa a multiplicação no Excel.', '✖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000151', 'a4a4a4a4-0000-4000-8000-000000000029', 'A fórmula =B3+C3 soma os valores das células B3 e C3.', 'verdadeiro_falso', 2, 'O sinal + soma os valores das células indicadas.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000152', 'a4a4a4a4-0000-4000-8000-000000000029', 'Qual sinal é usado para DIVISÃO no Excel?', 'multipla_escolha', 3, 'A barra (/) representa a divisão no Excel.', '➗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000153', 'a4a4a4a4-0000-4000-8000-000000000029', 'A formatação condicional muda a cor das células de acordo com seus valores.', 'verdadeiro_falso', 4, 'A formatação condicional destaca células conforme regras de valor.', '🎨', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'O sinal de igual (=)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'O sinal de mais (+)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'O ponto (.)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000149'::uuid, 'A letra X', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Asterisco (*)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Barra (/)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Sinal de mais (+)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000150'::uuid, 'Letra X', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000151'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000151'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Barra (/)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Asterisco (*)', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Sinal de menos (-)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000152'::uuid, 'Til (~)', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000153'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000153'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 30 (Lição: Funções SOMA, MÉDIA, MÁXIMO e MÍNIMO)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000154', 'a4a4a4a4-0000-4000-8000-000000000030', 'O que faz a função =SOMA(B2:E2)?', 'multipla_escolha', 0, 'Ela soma todos os valores das células de B2 até E2.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000155', 'a4a4a4a4-0000-4000-8000-000000000030', 'A função MÉDIA retorna a média aritmética dos valores.', 'verdadeiro_falso', 1, 'A função MÉDIA calcula a média aritmética dos números informados.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000156', 'a4a4a4a4-0000-4000-8000-000000000030', 'Qual função retorna o MAIOR valor de um intervalo?', 'multipla_escolha', 2, 'A função MÁXIMO retorna o maior valor do intervalo.', '⬆️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000157', 'a4a4a4a4-0000-4000-8000-000000000030', 'Nas fórmulas, os "dois pontos" (:) significam "até" (um intervalo de células).', 'verdadeiro_falso', 3, 'B2:E2 significa "de B2 até E2"; os dois pontos indicam intervalo.', '➡️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000158', 'a4a4a4a4-0000-4000-8000-000000000030', 'A função =MÍNIMO(B3:E3) retorna qual valor?', 'multipla_escolha', 4, 'A função MÍNIMO retorna o menor valor do intervalo.', '⬇️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Soma os valores de B2 até E2', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Multiplica B2 por E2', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Subtrai E2 de B2', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000154'::uuid, 'Apaga as células de B2 a E2', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000155'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000155'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'MÁXIMO', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'MÍNIMO', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'MÉDIA', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000156'::uuid, 'SOMA', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000157'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000157'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'O menor valor do intervalo', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'O maior valor do intervalo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'A soma dos valores', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000158'::uuid, 'A média dos valores', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 31 (Lição: Criando Gráficos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000159', 'a4a4a4a4-0000-4000-8000-000000000031', 'Em qual guia ficam os ícones para adicionar gráficos no Excel?', 'multipla_escolha', 0, 'Os gráficos ficam na guia Inserir.', '📈', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000160', 'a4a4a4a4-0000-4000-8000-000000000031', 'Antes de criar um gráfico, devemos selecionar os dados da tabela.', 'verdadeiro_falso', 1, 'É preciso selecionar os dados que serão representados no gráfico.', '🖱️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000161', 'a4a4a4a4-0000-4000-8000-000000000031', 'Qual gráfico mostra os dados como "fatias" de um todo (porcentagens)?', 'multipla_escolha', 2, 'O gráfico de pizza mostra as porções de um todo em porcentagens.', '🥧', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000162', 'a4a4a4a4-0000-4000-8000-000000000031', 'O gráfico de linhas é ideal para acompanhar dados ao longo do tempo.', 'verdadeiro_falso', 3, 'O gráfico de linhas mostra bem a evolução dos dados no tempo.', '📉', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000163', 'a4a4a4a4-0000-4000-8000-000000000031', 'O que é um minigráfico (sparkline) no Excel?', 'multipla_escolha', 4, 'É um gráfico pequeno que cabe dentro de uma única célula.', '📐', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Fórmulas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000159'::uuid, 'Dados', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000160'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000160'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de pizza', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de linhas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de colunas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000161'::uuid, 'Gráfico de barras', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000162'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000162'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Um gráfico pequeno que cabe em uma célula', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Um gráfico que ocupa a tela inteira', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Um tipo de fórmula', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000163'::uuid, 'Uma planilha extra', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 32 (Lição: A Função SE)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000164', 'a4a4a4a4-0000-4000-8000-000000000032', 'Para que serve a função SE no Excel?', 'multipla_escolha', 0, 'A função SE exibe um resultado ou outro dependendo de uma condição.', '🔀', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000165', 'a4a4a4a4-0000-4000-8000-000000000032', 'A sintaxe correta é =SE(teste_lógico; valor_se_verdadeiro; valor_se_falso).', 'verdadeiro_falso', 1, 'Essa é exatamente a estrutura da função SE.', '🧩', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000166', 'a4a4a4a4-0000-4000-8000-000000000032', 'Quantos argumentos a função SE possui?', 'multipla_escolha', 2, 'A função SE tem 3 argumentos: teste, valor se verdadeiro e valor se falso.', '3️⃣', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000167', 'a4a4a4a4-0000-4000-8000-000000000032', 'Na fórmula =SE(F3>=7;"Aprovado";"Reprovado"), se F3 for 8, o resultado é "Aprovado".', 'verdadeiro_falso', 3, 'Como 8 é maior ou igual a 7, a condição é verdadeira e retorna "Aprovado".', '✅', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000168', 'a4a4a4a4-0000-4000-8000-000000000032', 'O que representa o primeiro argumento da função SE (o "teste lógico")?', 'multipla_escolha', 4, 'O teste lógico é a condição que será verificada (verdadeira ou falsa).', '❓', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Exibir um resultado ou outro conforme uma condição', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Somar todos os valores', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Criar um gráfico', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000164'::uuid, 'Mudar a cor da célula', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000165'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000165'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '3 argumentos', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '1 argumento', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '5 argumentos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000166'::uuid, '10 argumentos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000167'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000167'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'A condição que será verificada', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'A cor do texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'O nome da planilha', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000168'::uuid, 'O tamanho da fonte', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 33 (Lição: Funções SOMASE e CONT.SE)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000169', 'a4a4a4a4-0000-4000-8000-000000000033', 'O que faz a função CONT.SE?', 'multipla_escolha', 0, 'A função CONT.SE conta quantas células atendem a um determinado critério.', '🔢', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000170', 'a4a4a4a4-0000-4000-8000-000000000033', 'A função SOMASE soma valores que atendem a um critério específico.', 'verdadeiro_falso', 1, 'A SOMASE soma apenas os valores que satisfazem a condição informada.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000171', 'a4a4a4a4-0000-4000-8000-000000000033', 'Na função SOMASE, o que é o "critério"?', 'multipla_escolha', 2, 'O critério é a condição que define quais valores serão somados.', '🎯', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000172', 'a4a4a4a4-0000-4000-8000-000000000033', 'A fórmula =CONT.SE(A2:A7;"A") conta quantas células do intervalo contêm o valor "A".', 'verdadeiro_falso', 3, 'Ela conta quantas vezes "A" aparece no intervalo A2:A7.', '🅰️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000173', 'a4a4a4a4-0000-4000-8000-000000000033', 'Na função SOMASE/CONT.SE, o que é o "intervalo"?', 'multipla_escolha', 4, 'O intervalo é o conjunto de células onde o critério será aplicado.', '📑', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Conta as células que atendem a um critério', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Soma todos os valores sem critério', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Cria um gráfico de pizza', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000169'::uuid, 'Apaga as células vazias', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000170'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000170'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'A condição que define o que será somado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'A cor da célula', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'O nome da planilha', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000171'::uuid, 'O tamanho da fonte', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000172'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000172'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'O conjunto de células onde o critério é aplicado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'O resultado final da soma', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'Um tipo de gráfico', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000173'::uuid, 'A cor de fundo', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 34 (BOSS: Desafio Final Excel)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000174', 'a4a4a4a4-0000-4000-8000-000000000034', 'Qual o resultado da fórmula =B3*C3 se B3=4 e C3=5?', 'multipla_escolha', 0, 'O asterisco multiplica: 4 x 5 = 20.', '✖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000175', 'a4a4a4a4-0000-4000-8000-000000000034', 'A função SOMA é equivalente a somar célula por célula com o sinal de mais.', 'verdadeiro_falso', 1, '=SOMA(A1:A3) equivale a =A1+A2+A3.', '➕', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000176', 'a4a4a4a4-0000-4000-8000-000000000034', 'Qual função usaríamos para classificar um aluno como "Aprovado" ou "Reprovado"?', 'multipla_escolha', 2, 'A função SE permite mostrar um texto conforme a condição da nota.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000177', 'a4a4a4a4-0000-4000-8000-000000000034', 'O Excel diferencia maiúsculas de minúsculas no nome das funções (=SOMA é diferente de =soma).', 'verdadeiro_falso', 3, 'O Excel NÃO diferencia maiúsculas/minúsculas nos nomes das funções.', '🔠', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000178', 'a4a4a4a4-0000-4000-8000-000000000034', 'Para somar apenas as vendas do produto "Camisa", qual função é a mais indicada?', 'multipla_escolha', 4, 'A SOMASE soma valores que atendem ao critério (ex.: "Camisa").', '🎯', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000179', 'a4a4a4a4-0000-4000-8000-000000000034', 'Para calcular a média de notas de B3 até E3, usamos =MÉDIA(B3:E3).', 'verdadeiro_falso', 5, 'A função MÉDIA com o intervalo B3:E3 calcula a média dessas células.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000180', 'a4a4a4a4-0000-4000-8000-000000000034', 'Quais são os 3 elementos que formam uma planilha do Excel?', 'multipla_escolha', 6, 'Uma planilha é formada por linhas, colunas e células.', '🔲', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '20', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '9', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '1', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000174'::uuid, '45', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000175'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000175'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função SE', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função SOMA', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função MÁXIMO', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000176'::uuid, 'Função MÍNIMO', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000177'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000177'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'SOMASE', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'SOMA', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'MÉDIA', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000178'::uuid, 'MÁXIMO', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000179'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000179'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Linhas, colunas e células', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Texto, imagem e vídeo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Slides, formas e animações', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000180'::uuid, 'Fonte, cor e tamanho', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

