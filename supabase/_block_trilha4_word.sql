-- ========================= TRILHA 4: WORD ===================================
-- Quiz 21 (Lição: Conhecendo o Word)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000107', 'a4a4a4a4-0000-4000-8000-000000000021', 'Para que serve o Microsoft Word?', 'multipla_escolha', 0, 'O Word é um editor de texto usado para criar, formatar e aprimorar documentos.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000108', 'a4a4a4a4-0000-4000-8000-000000000021', 'No Word, as ferramentas ficam agrupadas em GUIAS (como Página Inicial e Inserir).', 'verdadeiro_falso', 1, 'As guias organizam os comandos por função no Word.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000109', 'a4a4a4a4-0000-4000-8000-000000000021', 'Qual destes é uma alternativa GRATUITA ao Microsoft Word?', 'multipla_escolha', 2, 'O LibreOffice Writer e o Google Docs são alternativas gratuitas ao Word.', '🆓', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000110', 'a4a4a4a4-0000-4000-8000-000000000021', 'Formatar um texto significa apenas digitar palavras.', 'verdadeiro_falso', 3, 'Formatar é mudar a aparência: fonte, cor, tamanho, alinhamento, etc.', '🎨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000111', 'a4a4a4a4-0000-4000-8000-000000000021', 'Qual atalho serve para SALVAR um documento no Word?', 'multipla_escolha', 4, 'Ctrl + B (ou F12) salva o documento no Word em português.', '💾', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Criar e formatar documentos de texto', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Fazer cálculos em planilhas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Editar vídeos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Navegar na internet', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000108'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000108'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'LibreOffice Writer', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'Adobe Photoshop', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'Windows 11', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'Microsoft Excel', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000110'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000110'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + B', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + P', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + C', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + W', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 22 (Lição: Fontes, Estilos e Alinhamento)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000112', 'a4a4a4a4-0000-4000-8000-000000000022', 'Qual atalho aplica NEGRITO no texto selecionado?', 'multipla_escolha', 0, 'Ctrl + N aplica negrito no Word em português.', '🔤', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000113', 'a4a4a4a4-0000-4000-8000-000000000022', 'Os quatro tipos de alinhamento de texto são: esquerda, direita, centralizado e justificar.', 'verdadeiro_falso', 1, 'Esses são os quatro alinhamentos disponíveis no Word.', '↔️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000114', 'a4a4a4a4-0000-4000-8000-000000000022', 'O tamanho da letra de um documento também é chamado de:', 'multipla_escolha', 2, 'O tamanho da letra é chamado de "corpo da fonte"; o padrão é 11.', '📏', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000115', 'a4a4a4a4-0000-4000-8000-000000000022', 'O atalho Ctrl + I aplica o estilo itálico no texto.', 'verdadeiro_falso', 3, 'Ctrl + I deixa o texto em itálico.', '✍️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000116', 'a4a4a4a4-0000-4000-8000-000000000022', 'Qual atalho seleciona TODO o texto do documento?', 'multipla_escolha', 4, 'Ctrl + T seleciona todo o texto no Word em português.', '🔲', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + N', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + I', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'Ctrl + C', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000113'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000113'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Corpo da fonte', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Estilo da fonte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Cor da fonte', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'Alinhamento', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000115'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000115'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + T', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + A', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'Ctrl + E', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 23 (Lição: Configurar Página, Margens e Cabeçalho)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000117', 'a4a4a4a4-0000-4000-8000-000000000023', 'Em qual guia ficam as opções de configuração de página, margens e orientação?', 'multipla_escolha', 0, 'As opções de página ficam na guia Layout.', '📐', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000118', 'a4a4a4a4-0000-4000-8000-000000000023', 'As duas orientações de página possíveis são Retrato e Paisagem.', 'verdadeiro_falso', 1, 'Retrato (vertical) e Paisagem (horizontal) são as orientações disponíveis.', '🖼️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000119', 'a4a4a4a4-0000-4000-8000-000000000023', 'O que são as margens de um documento?', 'multipla_escolha', 2, 'As margens são os espaços em branco ao redor do conteúdo da página.', '⬜', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000120', 'a4a4a4a4-0000-4000-8000-000000000023', 'Em qual guia encontramos as opções de Cabeçalho e Rodapé?', 'multipla_escolha', 3, 'Cabeçalho e Rodapé ficam na guia Inserir.', '📋', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000121', 'a4a4a4a4-0000-4000-8000-000000000023', 'O atalho Ctrl + P abre as opções de impressão do documento.', 'verdadeiro_falso', 4, 'Ctrl + P abre a tela de impressão no Word.', '🖨️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Layout', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'Exibir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000118'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000118'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'Os espaços em branco ao redor do conteúdo', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'A cor de fundo da página', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'O número de páginas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'O tipo de fonte usada', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Design', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'Correspondências', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000121'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000121'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 24 (Lição: Colunas, Letra Capitular e Bordas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000122', 'a4a4a4a4-0000-4000-8000-000000000024', 'O recurso de COLUNAS no Word permite organizar o texto como em:', 'multipla_escolha', 0, 'As colunas organizam o texto como em um jornal, em duas ou mais divisões.', '📰', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000123', 'a4a4a4a4-0000-4000-8000-000000000024', 'A letra capitular é uma letra maiúscula grande no início de um parágrafo, usada como decoração.', 'verdadeiro_falso', 1, 'A capitular é uma letra grande decorativa que inicia o parágrafo.', '🅰️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000124', 'a4a4a4a4-0000-4000-8000-000000000024', 'Em qual guia ficam as opções de Bordas de Página e Cor da Página?', 'multipla_escolha', 2, 'Bordas de Página e Cor da Página ficam na guia Design.', '🎨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000125', 'a4a4a4a4-0000-4000-8000-000000000024', 'Em qual guia encontramos a opção para inserir a letra capitular?', 'multipla_escolha', 3, 'A letra capitular fica na guia Inserir.', '🔡', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000126', 'a4a4a4a4-0000-4000-8000-000000000024', 'No Word só é possível usar bordas de linha simples, sem desenhos.', 'verdadeiro_falso', 4, 'O Word oferece bordas artísticas com desenhos, além das simples.', '🖌️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Um jornal', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Uma planilha', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Um vídeo', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'Um e-mail', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000123'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000123'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Design', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Referências', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Exibir', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'Design', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000126'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000126'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 25 (Lição: Tabelas e Gráficos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000127', 'a4a4a4a4-0000-4000-8000-000000000025', 'Como se chama cada "quadradinho" de uma tabela (cruzamento de linha e coluna)?', 'multipla_escolha', 0, 'Cada quadradinho da tabela é chamado de célula.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000128', 'a4a4a4a4-0000-4000-8000-000000000025', 'As tabelas são formadas por linhas (horizontais) e colunas (verticais).', 'verdadeiro_falso', 1, 'Linhas são horizontais e colunas são verticais.', '➕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000129', 'a4a4a4a4-0000-4000-8000-000000000025', 'Em qual guia encontramos a opção de inserir tabelas e gráficos?', 'multipla_escolha', 2, 'Tabelas e gráficos ficam na guia Inserir.', '➕', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000130', 'a4a4a4a4-0000-4000-8000-000000000025', 'Para que servem os gráficos em um documento?', 'multipla_escolha', 3, 'Gráficos transformam números em imagens, facilitando a interpretação dos dados.', '📊', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000131', 'a4a4a4a4-0000-4000-8000-000000000025', 'Unir duas ou mais células de uma tabela em uma só é chamado de "mesclar células".', 'verdadeiro_falso', 4, 'Mesclar células junta várias células em uma única.', '🔗', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Célula', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Linha', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Coluna', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'Margem', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000128'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000128'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'Exibir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Representar dados de forma visual e fácil de entender', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Deixar o documento mais pesado', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Substituir o texto por imagens', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'Apagar as tabelas', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000131'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000131'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 26 (Lição: Modelos, Currículo e Trabalho Acadêmico)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000132', 'a4a4a4a4-0000-4000-8000-000000000026', 'O que são os MODELOS de documento do Word?', 'multipla_escolha', 0, 'Modelos são documentos pré-formatados (cartas, currículos, etc.) prontos para editar.', '📄', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000133', 'a4a4a4a4-0000-4000-8000-000000000026', 'É possível criar um currículo no Word usando um modelo pronto.', 'verdadeiro_falso', 1, 'O Word oferece modelos de currículo prontos para personalizar.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000134', 'a4a4a4a4-0000-4000-8000-000000000026', 'Quais são as duas fontes recomendadas pelas normas da ABNT para trabalhos acadêmicos?', 'multipla_escolha', 2, 'A ABNT recomenda as fontes Arial ou Times New Roman, tamanho 12.', '🎓', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000135', 'a4a4a4a4-0000-4000-8000-000000000026', 'Em qual guia encontramos a opção de criar um Sumário automático?', 'multipla_escolha', 3, 'O Sumário fica na guia Referências.', '📑', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000136', 'a4a4a4a4-0000-4000-8000-000000000026', 'Em um currículo, é correto mentir sobre habilidades e experiências.', 'verdadeiro_falso', 4, 'Nunca minta no currículo; isso pode ser descoberto na entrevista.', '🚫', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Documentos pré-formatados prontos para editar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Um tipo de vírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Peças do computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Modelos de impressora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000133'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000133'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Arial e Times New Roman', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Comic Sans e Impact', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Algerian e Tahoma', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Courier New e Georgia', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Referências', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Inserir', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Design', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Layout', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000136'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000136'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 27 (BOSS: Desafio Final Word)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000137', 'a4a4a4a4-0000-4000-8000-000000000027', 'Qual atalho aplica SUBLINHADO no texto selecionado?', 'multipla_escolha', 0, 'Ctrl + S aplica sublinhado no Word em português.', '🔤', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000138', 'a4a4a4a4-0000-4000-8000-000000000027', 'O alinhamento JUSTIFICADO deixa o texto alinhado nas duas margens (esquerda e direita).', 'verdadeiro_falso', 1, 'Justificar alinha o texto em ambas as margens, deixando-o "reto" dos dois lados.', '↔️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000139', 'a4a4a4a4-0000-4000-8000-000000000027', 'Para inserir uma tabela de 3 colunas e 10 linhas, devemos ir à guia:', 'multipla_escolha', 2, 'Inserir > Tabela permite definir o número de colunas e linhas.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000140', 'a4a4a4a4-0000-4000-8000-000000000027', 'Segundo a ABNT, as margens superior e esquerda devem ser de 3 cm.', 'verdadeiro_falso', 3, 'A ABNT define 3 cm para margens superior e esquerda, e 2 cm para inferior e direita.', '📐', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000141', 'a4a4a4a4-0000-4000-8000-000000000027', 'Qual recurso permite criar um link clicável para um site dentro do documento?', 'multipla_escolha', 4, 'O hiperlink cria uma conexão clicável para sites, e-mails ou outras partes do documento.', '🔗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000142', 'a4a4a4a4-0000-4000-8000-000000000027', 'O atalho Ctrl + ] aumenta o tamanho da fonte do texto selecionado.', 'verdadeiro_falso', 5, 'Ctrl + ] aumenta e Ctrl + [ diminui o tamanho da fonte.', '🔠', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000143', 'a4a4a4a4-0000-4000-8000-000000000027', 'Para um documento ABNT, qual o espaçamento entre linhas recomendado?', 'multipla_escolha', 6, 'A ABNT recomenda espaçamento de 1,5 entre as linhas do texto.', '📏', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + S', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + N', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + I', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'Ctrl + P', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000138'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000138'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Layout', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Design', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000140'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000140'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Hiperlink', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Sumário', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Capitular', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'Rodapé', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000142'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000142'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '1,5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '3,0', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '0,5', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, '5,0', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

