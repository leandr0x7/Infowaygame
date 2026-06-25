-- ====================== TRILHA 6: POWERPOINT ================================
-- Quiz 35 (Lição: Interface e Guias do PowerPoint)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000181', 'a4a4a4a4-0000-4000-8000-000000000035', 'Qual a principal função do PowerPoint?', 'multipla_escolha', 0, 'O PowerPoint serve para criar, editar e exibir apresentações de slides.', '📽️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000182', 'a4a4a4a4-0000-4000-8000-000000000035', 'Cada página de uma apresentação do PowerPoint é chamada de slide.', 'verdadeiro_falso', 1, 'Cada "tela" da apresentação é um slide.', '🖼️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000183', 'a4a4a4a4-0000-4000-8000-000000000035', 'Em qual guia podemos alterar e personalizar o TEMA da apresentação?', 'multipla_escolha', 2, 'A guia Design permite mudar o tema e o plano de fundo dos slides.', '🎨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000184', 'a4a4a4a4-0000-4000-8000-000000000035', 'A ferramenta LAYOUT é usada para escolher a organização dos elementos do slide.', 'verdadeiro_falso', 3, 'O Layout define a disposição de títulos, textos e conteúdos no slide.', '📐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000185', 'a4a4a4a4-0000-4000-8000-000000000035', 'Qual é a extensão padrão de um arquivo do PowerPoint?', 'multipla_escolha', 4, 'O arquivo do PowerPoint é salvo com a extensão .pptx.', '💾', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Criar e exibir apresentações de slides', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Fazer cálculos em planilhas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Editar textos longos como livros', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000181'::uuid, 'Navegar na internet', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000182'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000182'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Design', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Inserir', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000183'::uuid, 'Exibir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000184'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000184'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.pptx', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.docx', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.xlsx', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000185'::uuid, '.mp3', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 36 (Lição: Formas, Transições e Animações)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000186', 'a4a4a4a4-0000-4000-8000-000000000036', 'Qual a função da ferramenta TRANSIÇÃO?', 'multipla_escolha', 0, 'A transição é o efeito visual aplicado na passagem de um slide para outro.', '🔄', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000187', 'a4a4a4a4-0000-4000-8000-000000000036', 'As ANIMAÇÕES são aplicadas a textos, objetos e imagens dentro de um slide.', 'verdadeiro_falso', 1, 'As animações dão movimento aos elementos dentro do slide.', '✨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000188', 'a4a4a4a4-0000-4000-8000-000000000036', 'Em qual guia adicionamos as Formas no PowerPoint?', 'multipla_escolha', 2, 'As formas ficam na guia Inserir.', '🔷', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000189', 'a4a4a4a4-0000-4000-8000-000000000036', 'É possível configurar os slides para avançarem automaticamente após um tempo.', 'verdadeiro_falso', 3, 'Na guia Transições, podemos definir o avanço automático após X segundos.', '⏱️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000190', 'a4a4a4a4-0000-4000-8000-000000000036', 'Qual tecla inicia a apresentação de slides do começo (tela cheia)?', 'multipla_escolha', 4, 'A tecla F5 inicia a apresentação do começo em tela cheia.', '▶️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Criar efeitos na passagem de um slide para outro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Mudar a cor da fonte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Fazer cálculos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000186'::uuid, 'Salvar o arquivo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000187'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000187'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Design', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Transições', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000188'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000189'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000189'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'F5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'F2', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'Esc', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000190'::uuid, 'Tab', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 37 (Lição: Transformar, Mídia e SmartArt)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000191', 'a4a4a4a4-0000-4000-8000-000000000037', 'O que é uma SmartArt no PowerPoint?', 'multipla_escolha', 0, 'SmartArt é um recurso para criar diagramas e organogramas de forma visual.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000192', 'a4a4a4a4-0000-4000-8000-000000000037', 'A transição "Transformar" cria animações suaves entre slides parecidos.', 'verdadeiro_falso', 1, 'O efeito Transformar anima as mudanças de posição, tamanho e cor entre slides.', '🪄', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000193', 'a4a4a4a4-0000-4000-8000-000000000037', 'É possível transformar uma apresentação do PowerPoint em vídeo (MP4).', 'verdadeiro_falso', 2, 'Em Arquivo > Exportar > Criar um Vídeo, salvamos a apresentação como vídeo.', '🎬', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000194', 'a4a4a4a4-0000-4000-8000-000000000037', 'Para inserir um modelo 3D, qual guia devemos usar?', 'multipla_escolha', 3, 'Os modelos 3D ficam na guia Inserir.', '🧊', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000195', 'a4a4a4a4-0000-4000-8000-000000000037', 'Como adicionar uma música (áudio) à apresentação?', 'multipla_escolha', 4, 'Em Inserir > Áudio, escolhemos um arquivo de som para a apresentação.', '🎵', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Um recurso para criar diagramas e organogramas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Um tipo de vírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Uma fonte de letra', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000191'::uuid, 'Um navegador', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000192'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000192'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000193'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000193'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Design', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Transições', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000194'::uuid, 'Revisão', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Inserir > Áudio', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Design > Cor', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Revisão > Ortografia', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000195'::uuid, 'Layout > Slide', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 38 (Lição: Hiperlinks entre Slides)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000196', 'a4a4a4a4-0000-4000-8000-000000000038', 'Qual a função de um hiperlink no PowerPoint?', 'multipla_escolha', 0, 'O hiperlink permite saltar para outro slide, documento ou site ao ser clicado.', '🔗', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000197', 'a4a4a4a4-0000-4000-8000-000000000038', 'O hiperlink só pode ser usado em imagens, nunca em textos ou formas.', 'verdadeiro_falso', 1, 'O hiperlink pode ser aplicado a textos, imagens, formas e botões.', '🖱️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000198', 'a4a4a4a4-0000-4000-8000-000000000038', 'Quando é mais útil usar hiperlinks entre slides?', 'multipla_escolha', 2, 'Hiperlinks são úteis em apresentações grandes, para ir direto ao slide desejado.', '📑', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000199', 'a4a4a4a4-0000-4000-8000-000000000038', 'Um botão de ação "Ir para Página Inicial" tem o formato de uma casinha.', 'verdadeiro_falso', 3, 'O botão de ação de página inicial é representado por uma casinha.', '🏠', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000200', 'a4a4a4a4-0000-4000-8000-000000000038', 'Para criar um link que leve a outro slide, usamos a opção:', 'multipla_escolha', 4, 'Em Inserir > Link, escolhemos "Colocar neste documento" para apontar a outro slide.', '🧭', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Saltar para outro slide, documento ou site ao clicar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Mudar a cor de fundo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Apagar um slide', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000196'::uuid, 'Salvar o arquivo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000197'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000197'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Em apresentações grandes, para ir direto a um slide', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Apenas em apresentações de 1 slide', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Nunca é útil', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000198'::uuid, 'Somente para imprimir', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000199'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000199'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Inserir > Link > Colocar neste documento', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Design > Tema', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Transições > Som', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000200'::uuid, 'Revisão > Comentário', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 39 (BOSS: Desafio Final PowerPoint)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000201', 'a4a4a4a4-0000-4000-8000-000000000039', 'Qual atalho cria um NOVO slide na apresentação?', 'multipla_escolha', 0, 'Ctrl + M insere um novo slide.', '➕', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000202', 'a4a4a4a4-0000-4000-8000-000000000039', 'A diferença entre transição e animação: transição é ENTRE slides; animação é DENTRO do slide.', 'verdadeiro_falso', 1, 'Transição ocorre na troca de slides; animação move elementos dentro do slide.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000203', 'a4a4a4a4-0000-4000-8000-000000000039', 'Para iniciar a apresentação a partir do slide atual, usamos:', 'multipla_escolha', 2, 'Shift + F5 inicia a apresentação a partir do slide selecionado.', '▶️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000204', 'a4a4a4a4-0000-4000-8000-000000000039', 'O PowerPoint permite salvar a apresentação como PDF.', 'verdadeiro_falso', 3, 'Em Salvar como (F12), é possível escolher o formato PDF.', '📄', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000205', 'a4a4a4a4-0000-4000-8000-000000000039', 'As formas (retângulos, círculos, estrelas) servem para:', 'multipla_escolha', 4, 'As formas compõem o design e podem criar destaques e animações.', '🔷', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000206', 'a4a4a4a4-0000-4000-8000-000000000039', 'Para inserir uma imagem no slide, usamos a guia Inserir.', 'verdadeiro_falso', 5, 'A guia Inserir contém o botão Imagens.', '🖼️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000207', 'a4a4a4a4-0000-4000-8000-000000000039', 'Para uma apresentação rodar sozinha, configuramos o avanço automático na guia:', 'multipla_escolha', 6, 'Na guia Transições, definimos o tempo de avanço automático dos slides.', '⏱️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + M', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + N', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000201'::uuid, 'Ctrl + P', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000202'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000202'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'Shift + F5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'F5', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'Ctrl + F5', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000203'::uuid, 'Alt + F5', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000204'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000204'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Compor o design e criar destaques', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Fazer cálculos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Enviar e-mails', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000205'::uuid, 'Navegar na internet', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000206'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000206'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Transições', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Página Inicial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Revisão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000207'::uuid, 'Inserir', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

