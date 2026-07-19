-- =============================================================================
-- seed_conteudo.sql
-- Conteúdo educacional completo (PT-BR) para o app gamificado de Informática.
-- Gerado a partir das 7 apostilas "Informática Essencial 2026" da Infoway Pro.
--
-- Estrutura: 7 trilhas -> módulos -> lições (1 quiz cada) -> questões -> alternativas.
-- Trilhas: 1=IPD, 2=Windows 11, 3=Segurança Digital, 4=Word, 5=Excel,
--          6=PowerPoint, 7=Google Workspace.
--
-- IDEMPOTENTE: seguro para rodar várias vezes (ON CONFLICT DO NOTHING e
-- NOT EXISTS para alternativas). UUIDs estáveis com prefixos a1../a2../a3../a4../a5..
--
-- Prefixos de ID:
--   trilhas   a1a1a1a1-0000-4000-8000-0000000000NN
--   modulos   a2a2a2a2-0000-4000-8000-NNNNNNNNNNNN
--   licoes    a3a3a3a3-0000-4000-8000-NNNNNNNNNNNN
--   quizzes   a4a4a4a4-0000-4000-8000-NNNNNNNNNNNN
--   questoes  a5a5a5a5-0000-4000-8000-NNNNNNNNNNNN
--
-- Aspas simples/apóstrofos no texto PT-BR são escapados dobrando ('').
-- =============================================================================

-- Desativa a trilha demo antiga para não competir na UI de aprendizado.
UPDATE trilhas SET ativo = false WHERE slug = 'informatica-basica';

-- =============================== TRILHAS =====================================
INSERT INTO trilhas (id, slug, nome, descricao, icone, ordem, ilustracao, ativo) VALUES
  ('a1a1a1a1-0000-4000-8000-000000000001', 'ipd', 'Introdução ao Processamento de Dados', 'Fundamentos da informática: hardware, software, componentes do PC e periféricos.', 'cpu', 1, '🖥️', true),
  ('a1a1a1a1-0000-4000-8000-000000000002', 'windows-11', 'Windows 11', 'O sistema operacional mais usado: janelas, arquivos, configurações, e-mail e nuvem.', 'app-window', 2, '🪟', true),
  ('a1a1a1a1-0000-4000-8000-000000000003', 'seguranca-digital', 'Introdução à segurança digital', 'Inteligência artificial, golpes na internet, engenharia social e malware.', 'shield', 3, '🔒', true),
  ('a1a1a1a1-0000-4000-8000-000000000004', 'word', 'Microsoft Word', 'Edição e formatação de textos, layout de páginas, tabelas e trabalhos acadêmicos.', 'file-text', 4, '📝', true),
  ('a1a1a1a1-0000-4000-8000-000000000005', 'excel', 'Microsoft Excel', 'Planilhas eletrônicas: fórmulas, funções, gráficos e a poderosa função SE.', 'table', 5, '📊', true),
  ('a1a1a1a1-0000-4000-8000-000000000006', 'powerpoint', 'Microsoft PowerPoint', 'Apresentações de slides com formas, transições, animações e hiperlinks.', 'presentation', 6, '📽️', true),
  ('a1a1a1a1-0000-4000-8000-000000000007', 'workspace', 'Google Workspace', 'Aplicativos Google na nuvem: Keep, Drive, Docs, Apresentações e Meet.', 'cloud', 7, '☁️', true)
ON CONFLICT (slug) DO NOTHING;

-- =============================== MÓDULOS =====================================
INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  -- Trilha 1: IPD
  ('a2a2a2a2-0000-4000-8000-000000000001', 'a1a1a1a1-0000-4000-8000-000000000001', '1. Fundamentos do Computador', 'O que é informática, hardware e software', 0, '🖥️'),
  ('a2a2a2a2-0000-4000-8000-000000000002', 'a1a1a1a1-0000-4000-8000-000000000001', '2. Por Dentro do PC', 'Componentes internos e periféricos', 1, '🔧'),
  ('a2a2a2a2-0000-4000-8000-000000000103', 'a1a1a1a1-0000-4000-8000-000000000001', '3. Armazenamento e Arquivos', 'Memória, HD, SSD, compressão e sistemas de arquivos', 2, '💾'),
  ('a2a2a2a2-0000-4000-8000-000000000104', 'a1a1a1a1-0000-4000-8000-000000000001', '4. Introdução a Redes e Internet', 'Internet, IP, modems, roteadores, Wi-Fi e DNS', 3, '🌐'),
  -- Trilha 2: Windows 11
  ('a2a2a2a2-0000-4000-8000-000000000003', 'a1a1a1a1-0000-4000-8000-000000000002', '1. Conhecendo o Windows 11', 'Interface, janelas e atalhos', 0, '🪟'),
  ('a2a2a2a2-0000-4000-8000-000000000004', 'a1a1a1a1-0000-4000-8000-000000000002', '2. Arquivos e Configurações', 'Explorador, pastas e contas de usuário', 1, '📁'),
  ('a2a2a2a2-0000-4000-8000-000000000005', 'a1a1a1a1-0000-4000-8000-000000000002', '3. Internet, E-mail e Nuvem', 'Correio eletrônico e armazenamento online', 2, '🌐'),
  -- Trilha 3: Segurança Digital
  ('a2a2a2a2-0000-4000-8000-000000000006', 'a1a1a1a1-0000-4000-8000-000000000003', '1. Inteligência Artificial', 'O que é IA e cuidados no dia a dia', 0, '🤖'),
  ('a2a2a2a2-0000-4000-8000-000000000007', 'a1a1a1a1-0000-4000-8000-000000000003', '2. Redes Sociais e Golpes', 'Engenharia social e ataques psicológicos', 1, '🎣'),
  ('a2a2a2a2-0000-4000-8000-000000000008', 'a1a1a1a1-0000-4000-8000-000000000003', '3. Malware e Proteção', 'Vírus, worms, ransomware e como se proteger', 2, '🦠'),
  -- Trilha 4: Word
  ('a2a2a2a2-0000-4000-8000-000000000009', 'a1a1a1a1-0000-4000-8000-000000000004', '1. Primeiros Passos no Word', 'Interface e formatação de texto', 0, '📝'),
  ('a2a2a2a2-0000-4000-8000-000000000010', 'a1a1a1a1-0000-4000-8000-000000000004', '2. Layout e Estrutura', 'Páginas, colunas, bordas e capitular', 1, '📐'),
  ('a2a2a2a2-0000-4000-8000-000000000011', 'a1a1a1a1-0000-4000-8000-000000000004', '3. Recursos Avançados', 'Tabelas, gráficos e trabalhos acadêmicos', 2, '🎓'),
  -- Trilha 5: Excel
  ('a2a2a2a2-0000-4000-8000-000000000012', 'a1a1a1a1-0000-4000-8000-000000000005', '1. Fundamentos do Excel', 'Interface, estrutura e operações básicas', 0, '📊'),
  ('a2a2a2a2-0000-4000-8000-000000000013', 'a1a1a1a1-0000-4000-8000-000000000005', '2. Funções Essenciais', 'SOMA, MÉDIA, MÁXIMO e MÍNIMO', 1, '➗'),
  ('a2a2a2a2-0000-4000-8000-000000000014', 'a1a1a1a1-0000-4000-8000-000000000005', '3. Gráficos e Funções Condicionais', 'Gráficos, função SE, SOMASE e CONT.SE', 2, '📈'),
  -- Trilha 6: PowerPoint
  ('a2a2a2a2-0000-4000-8000-000000000015', 'a1a1a1a1-0000-4000-8000-000000000006', '1. Criando Apresentações', 'Interface, formas, transições e animações', 0, '📽️'),
  ('a2a2a2a2-0000-4000-8000-000000000016', 'a1a1a1a1-0000-4000-8000-000000000006', '2. Recursos Avançados', 'Transformar, mídia, 3D e SmartArt', 1, '✨'),
  ('a2a2a2a2-0000-4000-8000-000000000017', 'a1a1a1a1-0000-4000-8000-000000000006', '3. Interatividade', 'Hiperlinks e navegação entre slides', 2, '🔗'),
  -- Trilha 7: Workspace
  ('a2a2a2a2-0000-4000-8000-000000000018', 'a1a1a1a1-0000-4000-8000-000000000007', '1. Conhecendo o Workspace', 'Aplicativos Google e Google Keep', 0, '☁️'),
  ('a2a2a2a2-0000-4000-8000-000000000019', 'a1a1a1a1-0000-4000-8000-000000000007', '2. Drive e Docs', 'Armazenamento e edição de texto na nuvem', 1, '📄'),
  ('a2a2a2a2-0000-4000-8000-000000000020', 'a1a1a1a1-0000-4000-8000-000000000007', '3. Apresentações e Meet', 'Slides online e reuniões por vídeo', 2, '🎥')
ON CONFLICT (id) DO NOTHING;

-- =============================== LIÇÕES ======================================
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  -- IPD m01
  ('a3a3a3a3-0000-4000-8000-000000000001', 'a2a2a2a2-0000-4000-8000-000000000001', 'O que é Informática?', 'lesson', 0, '💡'),
  ('a3a3a3a3-0000-4000-8000-000000000002', 'a2a2a2a2-0000-4000-8000-000000000001', 'Hardware e Software', 'lesson', 1, '🧩'),
  ('a3a3a3a3-0000-4000-8000-000000000003', 'a2a2a2a2-0000-4000-8000-000000000001', 'Bits, Bytes e Proteção Elétrica', 'lesson', 2, '🔌'),
  -- IPD m02
  ('a3a3a3a3-0000-4000-8000-000000000004', 'a2a2a2a2-0000-4000-8000-000000000002', 'Componentes Internos do PC', 'lesson', 0, '🧠'),
  ('a3a3a3a3-0000-4000-8000-000000000005', 'a2a2a2a2-0000-4000-8000-000000000002', 'Periféricos de Entrada e Saída', 'lesson', 1, '🖱️'),
  ('a3a3a3a3-0000-4000-8000-000000000006', 'a2a2a2a2-0000-4000-8000-000000000002', 'Desafio Final: Fundamentos', 'boss', 2, '🏆'),
  -- IPD m03
  ('a3a3a3a3-0000-4000-8000-000000000207', 'a2a2a2a2-0000-4000-8000-000000000103', 'Memória vs Armazenamento', 'lesson', 0, '🧠'),
  ('a3a3a3a3-0000-4000-8000-000000000208', 'a2a2a2a2-0000-4000-8000-000000000103', 'HD vs SSD na Prática', 'lesson', 1, '⚡'),
  ('a3a3a3a3-0000-4000-8000-000000000209', 'a2a2a2a2-0000-4000-8000-000000000103', 'Compressão e Tamanho de Arquivos', 'lesson', 2, '📦'),
  ('a3a3a3a3-0000-4000-8000-000000000210', 'a2a2a2a2-0000-4000-8000-000000000103', 'Sistemas de Arquivos e Pendrives', 'lesson', 3, '🔌'),
  ('a3a3a3a3-0000-4000-8000-000000000211', 'a2a2a2a2-0000-4000-8000-000000000103', 'BOSS - Desafio de Armazenamento', 'boss', 4, '🏆'),
  -- IPD m04
  ('a3a3a3a3-0000-4000-8000-000000000212', 'a2a2a2a2-0000-4000-8000-000000000104', 'O que é a Internet e o IP?', 'lesson', 0, '🌍'),
  ('a3a3a3a3-0000-4000-8000-000000000213', 'a2a2a2a2-0000-4000-8000-000000000104', 'Modems, Roteadores e Cabos', 'lesson', 1, '📡'),
  ('a3a3a3a3-0000-4000-8000-000000000214', 'a2a2a2a2-0000-4000-8000-000000000104', 'Wi-Fi 2.4GHz vs 5GHz', 'lesson', 2, '📶'),
  ('a3a3a3a3-0000-4000-8000-000000000215', 'a2a2a2a2-0000-4000-8000-000000000104', 'Servidores DNS', 'lesson', 3, '🔍'),
  ('a3a3a3a3-0000-4000-8000-000000000216', 'a2a2a2a2-0000-4000-8000-000000000104', 'BOSS - Desafio de Redes', 'boss', 4, '🏆'),
  -- Win m03
  ('a3a3a3a3-0000-4000-8000-000000000007', 'a2a2a2a2-0000-4000-8000-000000000003', 'Introdução ao Windows 11', 'lesson', 0, '🪟'),
  ('a3a3a3a3-0000-4000-8000-000000000008', 'a2a2a2a2-0000-4000-8000-000000000003', 'Janelas, Barra de Tarefas e Área de Trabalho', 'lesson', 1, '🗔'),
  ('a3a3a3a3-0000-4000-8000-000000000009', 'a2a2a2a2-0000-4000-8000-000000000003', 'Teclas de Atalho do Windows', 'lesson', 2, '⌨️'),
  -- Win m04
  ('a3a3a3a3-0000-4000-8000-000000000010', 'a2a2a2a2-0000-4000-8000-000000000004', 'Gerenciamento de Arquivos e Pastas', 'lesson', 0, '📂'),
  ('a3a3a3a3-0000-4000-8000-000000000011', 'a2a2a2a2-0000-4000-8000-000000000004', 'Painel de Controle e Contas de Usuário', 'lesson', 1, '⚙️'),
  -- Win m05
  ('a3a3a3a3-0000-4000-8000-000000000012', 'a2a2a2a2-0000-4000-8000-000000000005', 'E-mail e Correio Eletrônico', 'lesson', 0, '📧'),
  ('a3a3a3a3-0000-4000-8000-000000000013', 'a2a2a2a2-0000-4000-8000-000000000005', 'Armazenamento em Nuvem e Extensões', 'lesson', 1, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000014', 'a2a2a2a2-0000-4000-8000-000000000005', 'Desafio Final: Windows 11', 'boss', 2, '🏆'),
  -- Seg m06
  ('a3a3a3a3-0000-4000-8000-000000000015', 'a2a2a2a2-0000-4000-8000-000000000006', 'O que é Inteligência Artificial?', 'lesson', 0, '🤖'),
  ('a3a3a3a3-0000-4000-8000-000000000016', 'a2a2a2a2-0000-4000-8000-000000000006', 'Cuidados com a IA e Deepfakes', 'lesson', 1, '🎭'),
  -- Seg m07
  ('a3a3a3a3-0000-4000-8000-000000000017', 'a2a2a2a2-0000-4000-8000-000000000007', 'Engenharia Social e Phishing', 'lesson', 0, '🎣'),
  ('a3a3a3a3-0000-4000-8000-000000000018', 'a2a2a2a2-0000-4000-8000-000000000007', 'Golpes e Ataques Psicológicos', 'lesson', 1, '🧠'),
  -- Seg m08
  ('a3a3a3a3-0000-4000-8000-000000000019', 'a2a2a2a2-0000-4000-8000-000000000008', 'Tipos de Malware', 'lesson', 0, '🦠'),
  ('a3a3a3a3-0000-4000-8000-000000000020', 'a2a2a2a2-0000-4000-8000-000000000008', 'Desafio Final: Segurança Digital', 'boss', 1, '🏆'),
  -- Word m09
  ('a3a3a3a3-0000-4000-8000-000000000021', 'a2a2a2a2-0000-4000-8000-000000000009', 'Conhecendo o Word', 'lesson', 0, '📝'),
  ('a3a3a3a3-0000-4000-8000-000000000022', 'a2a2a2a2-0000-4000-8000-000000000009', 'Fontes, Estilos e Alinhamento', 'lesson', 1, '🔤'),
  -- Word m10
  ('a3a3a3a3-0000-4000-8000-000000000023', 'a2a2a2a2-0000-4000-8000-000000000010', 'Configurar Página, Margens e Cabeçalho', 'lesson', 0, '📐'),
  ('a3a3a3a3-0000-4000-8000-000000000024', 'a2a2a2a2-0000-4000-8000-000000000010', 'Colunas, Letra Capitular e Bordas', 'lesson', 1, '📰'),
  -- Word m11
  ('a3a3a3a3-0000-4000-8000-000000000025', 'a2a2a2a2-0000-4000-8000-000000000011', 'Tabelas e Gráficos', 'lesson', 0, '📋'),
  ('a3a3a3a3-0000-4000-8000-000000000026', 'a2a2a2a2-0000-4000-8000-000000000011', 'Modelos, Currículo e Trabalho Acadêmico', 'lesson', 1, '🎓'),
  ('a3a3a3a3-0000-4000-8000-000000000027', 'a2a2a2a2-0000-4000-8000-000000000011', 'Desafio Final: Word', 'boss', 2, '🏆'),
  -- Excel m12
  ('a3a3a3a3-0000-4000-8000-000000000028', 'a2a2a2a2-0000-4000-8000-000000000012', 'Interface e Estrutura do Excel', 'lesson', 0, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000029', 'a2a2a2a2-0000-4000-8000-000000000012', 'Operações Básicas e Fórmulas', 'lesson', 1, '🧮'),
  -- Excel m13
  ('a3a3a3a3-0000-4000-8000-000000000030', 'a2a2a2a2-0000-4000-8000-000000000013', 'Funções SOMA, MÉDIA, MÁXIMO e MÍNIMO', 'lesson', 0, '➗'),
  -- Excel m14
  ('a3a3a3a3-0000-4000-8000-000000000031', 'a2a2a2a2-0000-4000-8000-000000000014', 'Criando Gráficos', 'lesson', 0, '📈'),
  ('a3a3a3a3-0000-4000-8000-000000000032', 'a2a2a2a2-0000-4000-8000-000000000014', 'A Função SE', 'lesson', 1, '🔀'),
  ('a3a3a3a3-0000-4000-8000-000000000033', 'a2a2a2a2-0000-4000-8000-000000000014', 'Funções SOMASE e CONT.SE', 'lesson', 2, '🔢'),
  ('a3a3a3a3-0000-4000-8000-000000000034', 'a2a2a2a2-0000-4000-8000-000000000014', 'Desafio Final: Excel', 'boss', 3, '🏆'),
  -- PPT m15
  ('a3a3a3a3-0000-4000-8000-000000000035', 'a2a2a2a2-0000-4000-8000-000000000015', 'Interface e Guias do PowerPoint', 'lesson', 0, '📽️'),
  ('a3a3a3a3-0000-4000-8000-000000000036', 'a2a2a2a2-0000-4000-8000-000000000015', 'Formas, Transições e Animações', 'lesson', 1, '✨'),
  -- PPT m16
  ('a3a3a3a3-0000-4000-8000-000000000037', 'a2a2a2a2-0000-4000-8000-000000000016', 'Transformar, Mídia e SmartArt', 'lesson', 0, '🎬'),
  -- PPT m17
  ('a3a3a3a3-0000-4000-8000-000000000038', 'a2a2a2a2-0000-4000-8000-000000000017', 'Hiperlinks entre Slides', 'lesson', 0, '🔗'),
  ('a3a3a3a3-0000-4000-8000-000000000039', 'a2a2a2a2-0000-4000-8000-000000000017', 'Desafio Final: PowerPoint', 'boss', 1, '🏆'),
  -- Workspace m18
  ('a3a3a3a3-0000-4000-8000-000000000040', 'a2a2a2a2-0000-4000-8000-000000000018', 'Google Workspace e Google Keep', 'lesson', 0, '☁️'),
  -- Workspace m19
  ('a3a3a3a3-0000-4000-8000-000000000041', 'a2a2a2a2-0000-4000-8000-000000000019', 'Google Drive e Google Docs', 'lesson', 0, '📄'),
  -- Workspace m20
  ('a3a3a3a3-0000-4000-8000-000000000042', 'a2a2a2a2-0000-4000-8000-000000000020', 'Google Apresentações e Meet', 'lesson', 0, '🎥'),
  ('a3a3a3a3-0000-4000-8000-000000000043', 'a2a2a2a2-0000-4000-8000-000000000020', 'Desafio Final: Workspace', 'boss', 1, '🏆')
ON CONFLICT (id) DO NOTHING;

-- =============================== QUIZZES =====================================
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000001', 'a3a3a3a3-0000-4000-8000-000000000001', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000002', 'a3a3a3a3-0000-4000-8000-000000000002', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000003', 'a3a3a3a3-0000-4000-8000-000000000003', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000004', 'a3a3a3a3-0000-4000-8000-000000000004', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000005', 'a3a3a3a3-0000-4000-8000-000000000005', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000006', 'a3a3a3a3-0000-4000-8000-000000000006', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000207', 'a3a3a3a3-0000-4000-8000-000000000207', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000208', 'a3a3a3a3-0000-4000-8000-000000000208', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000209', 'a3a3a3a3-0000-4000-8000-000000000209', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000210', 'a3a3a3a3-0000-4000-8000-000000000210', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000211', 'a3a3a3a3-0000-4000-8000-000000000211', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000212', 'a3a3a3a3-0000-4000-8000-000000000212', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000213', 'a3a3a3a3-0000-4000-8000-000000000213', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000214', 'a3a3a3a3-0000-4000-8000-000000000214', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000215', 'a3a3a3a3-0000-4000-8000-000000000215', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000216', 'a3a3a3a3-0000-4000-8000-000000000216', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000007', 'a3a3a3a3-0000-4000-8000-000000000007', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000008', 'a3a3a3a3-0000-4000-8000-000000000008', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000009', 'a3a3a3a3-0000-4000-8000-000000000009', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000010', 'a3a3a3a3-0000-4000-8000-000000000010', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000011', 'a3a3a3a3-0000-4000-8000-000000000011', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000012', 'a3a3a3a3-0000-4000-8000-000000000012', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000013', 'a3a3a3a3-0000-4000-8000-000000000013', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000014', 'a3a3a3a3-0000-4000-8000-000000000014', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000015', 'a3a3a3a3-0000-4000-8000-000000000015', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000016', 'a3a3a3a3-0000-4000-8000-000000000016', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000017', 'a3a3a3a3-0000-4000-8000-000000000017', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000018', 'a3a3a3a3-0000-4000-8000-000000000018', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000019', 'a3a3a3a3-0000-4000-8000-000000000019', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000020', 'a3a3a3a3-0000-4000-8000-000000000020', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000021', 'a3a3a3a3-0000-4000-8000-000000000021', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000022', 'a3a3a3a3-0000-4000-8000-000000000022', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000023', 'a3a3a3a3-0000-4000-8000-000000000023', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000024', 'a3a3a3a3-0000-4000-8000-000000000024', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000025', 'a3a3a3a3-0000-4000-8000-000000000025', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000026', 'a3a3a3a3-0000-4000-8000-000000000026', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000027', 'a3a3a3a3-0000-4000-8000-000000000027', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000028', 'a3a3a3a3-0000-4000-8000-000000000028', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000029', 'a3a3a3a3-0000-4000-8000-000000000029', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000030', 'a3a3a3a3-0000-4000-8000-000000000030', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000031', 'a3a3a3a3-0000-4000-8000-000000000031', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000032', 'a3a3a3a3-0000-4000-8000-000000000032', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000033', 'a3a3a3a3-0000-4000-8000-000000000033', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000034', 'a3a3a3a3-0000-4000-8000-000000000034', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000035', 'a3a3a3a3-0000-4000-8000-000000000035', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000036', 'a3a3a3a3-0000-4000-8000-000000000036', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000037', 'a3a3a3a3-0000-4000-8000-000000000037', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000038', 'a3a3a3a3-0000-4000-8000-000000000038', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000039', 'a3a3a3a3-0000-4000-8000-000000000039', 30, 8),
  ('a4a4a4a4-0000-4000-8000-000000000040', 'a3a3a3a3-0000-4000-8000-000000000040', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000041', 'a3a3a3a3-0000-4000-8000-000000000041', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000042', 'a3a3a3a3-0000-4000-8000-000000000042', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000043', 'a3a3a3a3-0000-4000-8000-000000000043', 30, 8)
ON CONFLICT (licao_id) DO NOTHING;

-- =============================== QUESTÕES & ALTERNATIVAS =====================
-- (inseridas por trilha abaixo)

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

-- ── IPD M1 expansão pedagógica (migration 20260631) ─────────────────────────
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000001001', 'a4a4a4a4-0000-4000-8000-000000000001', 'ipd', 'Ordene o fluxo básico de interação entre usuário e computador, do primeiro passo ao feedback visual na tela:', 'ordenacao_blocos', 5, 'Primeiro o usuário age na interface; o sistema processa internamente; por fim a tela mostra o resultado.', '🔄', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000001002', 'a4a4a4a4-0000-4000-8000-000000000002', 'ipd', 'Se o monitor, o mouse e o gabinete são considerados partes físicas, o sistema operacional que gerencia tudo isso é classificado como _____.', 'complete_lacuna', 5, 'O sistema operacional é software: a parte lógica que comanda o hardware físico.', '🧩', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000001003', 'a4a4a4a4-0000-4000-8000-000000000003', 'ipd', 'Durante uma queda de energia, você precisa manter o computador ligado por cerca de 10 minutos para salvar seus arquivos com segurança. Qual dispositivo foi projetado exatamente para essa função?', 'multipla_escolha', 5, 'O nobreak (UPS) possui bateria interna e mantém o PC ligado durante faltas de energia. O estabilizador apenas regula a tensão, sem fornecer energia de reserva.', '🔋', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000001001'::uuid, 'Usuário interage com a interface', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000001001'::uuid, 'O sistema processa o comando interno', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000001001'::uuid, 'A tela exibe o feedback visual', true, 3),
  ('a5a5a5a5-0000-4000-8000-000000001002'::uuid, 'Software', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000001002'::uuid, 'Hardware', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000001002'::uuid, 'Periférico', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Nobreak (UPS)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Estabilizador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Filtro de linha', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000001003'::uuid, 'Transformador', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
  ('b2b2b2b2-0000-4000-8000-000000000001', 'a5a5a5a5-0000-4000-8000-000000000001', 'complete_lacuna', 'A palavra Informática nasceu da junção de duas outras palavras do nosso dia a dia: _____ + Automática.', 'Informática = Informação + Automática. Revisite a etimologia para fixar o conceito.', 3, 3, '{"gabarito": "Informação"}'),
  ('b2b2b2b2-0000-4000-8000-000000000002', 'a5a5a5a5-0000-4000-8000-000000000015', 'ordenacao_blocos', 'Ordene as unidades de medida de informação da menor para a maior:', 'A sequência correta é: bit → byte → kilobyte → megabyte → gigabyte → terabyte.', 2, 1, '{}')
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (variante_id, texto, correta, ordem)
SELECT v.variante_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Informação', true, 0),
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Informação automática', false, 1),
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Internet', false, 2),
  ('b2b2b2b2-0000-4000-8000-000000000001'::uuid, 'Interface', false, 3),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Bit', true, 1),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Byte', true, 2),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Kilobyte', true, 3),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Megabyte', true, 4),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Gigabyte', true, 5),
  ('b2b2b2b2-0000-4000-8000-000000000002'::uuid, 'Terabyte', true, 6)
) AS v(variante_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM variante_alternativas va WHERE va.variante_id = v.variante_id AND va.ordem = v.ordem);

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

-- ── IPD M3: Armazenamento e Arquivos (migration 20260701) ─────────────────────
-- Quiz 207 (Lição: Memória vs Armazenamento)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002101', 'a4a4a4a4-0000-4000-8000-000000000207', 'ipd', 'Qual componente guarda os programas em execução enquanto o computador está ligado?', 'multipla_escolha', 0, 'A RAM (memória) armazena temporariamente os dados dos programas abertos. O SSD/HD guarda arquivos de forma permanente.', '🧠', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002102', 'a4a4a4a4-0000-4000-8000-000000000207', 'ipd', 'Ao desligar o computador, todo o conteúdo da memória RAM é apagado.', 'verdadeiro_falso', 1, 'A RAM é volátil: perde os dados quando a energia é cortada. Por isso salvamos documentos no disco (SSD/HD).', '⚡', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002103', 'a4a4a4a4-0000-4000-8000-000000000207', 'ipd', 'A memória RAM é classificada como memória _____ porque perde os dados ao desligar o PC.', 'complete_lacuna', 2, 'Volátil = temporária. O oposto seria memória não volátil, como SSD, HD e pen drive.', '💨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002104', 'a4a4a4a4-0000-4000-8000-000000000207', 'ipd', 'Um arquivo salvo na Área de Trabalho permanece disponível mesmo após reiniciar o computador. Onde ele fica armazenado?', 'multipla_escolha', 3, 'Arquivos salvos no disco (SSD ou HD) persistem após o desligamento. A RAM só guarda dados temporários.', '💾', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002105', 'a4a4a4a4-0000-4000-8000-000000000207', 'ipd', 'Ordene o fluxo ao abrir um programa já instalado no disco:', 'ordenacao_blocos', 4, 'O SO lê o programa do armazenamento permanente, carrega na RAM para execução e a CPU processa as instruções.', '🔄', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'Memória RAM', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'SSD ou HD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'Placa de vídeo', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'Monitor', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002102'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002102'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'volátil', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'permanente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'magnética', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'compactada', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'No SSD ou HD (armazenamento permanente)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'Somente na memória RAM', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'No processador (CPU)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'Na placa de rede', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002105'::uuid, 'Sistema operacional lê o programa do disco', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002105'::uuid, 'Programa é carregado na memória RAM', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002105'::uuid, 'CPU executa as instruções do programa', true, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 208 (Lição: HD vs SSD na Prática)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002106', 'a4a4a4a4-0000-4000-8000-000000000208', 'ipd', 'Qual tecnologia de armazenamento usa discos magnéticos giratórios e um braço de leitura?', 'multipla_escolha', 0, 'O HD (HDD) usa pratos magnéticos e partes mecânicas. O SSD usa chips de memória flash, sem partes móveis.', '💿', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002107', 'a4a4a4a4-0000-4000-8000-000000000208', 'ipd', 'O SSD não possui partes mecânicas móveis, o que o torna mais resistente a impactos que o HD.', 'verdadeiro_falso', 1, 'Sem discos girando, o SSD aguenta melhor quedas e vibrações. O HD depende de mecanismos delicados.', '🛡️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002108', 'a4a4a4a4-0000-4000-8000-000000000208', 'ipd', 'Um SSD conectado via NVMe costuma ser _____ que um SSD SATA, pois usa o barramento PCIe com maior largura de banda.', 'complete_lacuna', 2, 'NVMe aproveita o PCIe (até milhares de MB/s). SATA III limita em cerca de 550 MB/s — comum em provas de concurso.', '🚀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002109', 'a4a4a4a4-0000-4000-8000-000000000208', 'ipd', 'Em um notebook silencioso, qual dispositivo de armazenamento interno tende a produzir menos ruído?', 'multipla_escolha', 3, 'O HD emite ruído mecânico (discos e braço). O SSD é eletrônico e praticamente silencioso.', '🔇', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002110', 'a4a4a4a4-0000-4000-8000-000000000208', 'ipd', 'Ordene do mais lento ao mais rápido em tempo de boot típico:', 'ordenacao_blocos', 4, 'HD mecânico é o mais lento; SSD SATA é intermediário; SSD NVMe é o mais rápido para iniciar o sistema.', '⏱️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'HD (HDD)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'SSD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'Pen drive', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'CD-ROM', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002107'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002107'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais rápido', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais lento', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais barato', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais pesado', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'SSD', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'HD mecânico', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'Os dois produzem o mesmo ruído', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'Nenhum produz ruído', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002110'::uuid, 'HD mecânico (HDD)', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002110'::uuid, 'SSD SATA', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002110'::uuid, 'SSD NVMe', true, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 209 (Lição: Compressão e Tamanho de Arquivos)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002111', 'a4a4a4a4-0000-4000-8000-000000000209', 'ipd', 'Para enviar vários arquivos em um único pacote menor pela internet, qual formato é mais usado no Windows?', 'multipla_escolha', 0, 'Arquivos .zip (e .rar) compactam um ou mais arquivos em um único pacote, reduzindo o tamanho para transferência.', '📦', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002112', 'a4a4a4a4-0000-4000-8000-000000000209', 'ipd', 'A compressão de arquivos reduz o espaço ocupado no disco, facilitando backup e envio por e-mail.', 'verdadeiro_falso', 1, 'Algoritmos de compressão eliminam redundâncias nos dados. Arquivos já comprimidos (como .jpg) ganham pouco.', '🗜️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002113', 'a4a4a4a4-0000-4000-8000-000000000209', 'ipd', 'No sistema binário usado pela memória e pelos discos, 1024 kilobytes equivalem a 1 _____.', 'complete_lacuna', 2, '1 KB = 1024 bytes; 1 MB = 1024 KB; 1 GB = 1024 MB. Fabricantes de HD às vezes usam base 1000 (pegadinha de prova).', '📏', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002114', 'a4a4a4a4-0000-4000-8000-000000000209', 'ipd', 'Um pen drive de 32 GB mostra apenas 29,8 GB disponíveis no Windows. Qual explicação é a mais correta?', 'multipla_escolha', 3, 'Fabricantes usam 1 GB = 1000 MB (decimal). O Windows usa 1 GB = 1024 MB (binário). Soma-se o espaço do sistema de arquivos.', '🎯', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002115', 'a4a4a4a4-0000-4000-8000-000000000209', 'ipd', 'Ordene os passos para compactar uma pasta no Windows (clique direito):', 'ordenacao_blocos', 4, 'Selecione a pasta → menu Enviar para → Pasta compactada → o Windows gera o arquivo .zip.', '📁', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .zip', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .exe', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .txt', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .dll', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002112'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002112'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'megabyte', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'gigabyte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'kilobyte', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'terabyte', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, 'Diferença entre base decimal (fabricante) e binária (Windows)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, 'O pen drive está com vírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, '32 GB é menor que 29,8 GB', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, 'O Windows não reconhece pen drives', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002115'::uuid, 'Clique direito na pasta desejada', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002115'::uuid, 'Selecione "Enviar para" → "Pasta compactada"', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002115'::uuid, 'Aguarde a criação do arquivo .zip', true, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 210 (Lição: Sistemas de Arquivos e Pendrives)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002116', 'a4a4a4a4-0000-4000-8000-000000000210', 'ipd', 'Qual sistema de arquivos impede copiar um único arquivo maior que 4 GB em um pen drive?', 'multipla_escolha', 0, 'FAT32 limita cada arquivo a no máximo 4 GB (2³² bytes). NTFS e exFAT suportam arquivos muito maiores.', '⚠️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002117', 'a4a4a4a4-0000-4000-8000-000000000210', 'ipd', 'O NTFS, padrão em discos do Windows, permite armazenar arquivos individuais maiores que 4 GB.', 'verdadeiro_falso', 1, 'NTFS foi criado para substituir o FAT32 em discos modernos, suportando arquivos e partições muito grandes.', '✅', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002118', 'a4a4a4a4-0000-4000-8000-000000000210', 'ipd', 'No sistema FAT32, o tamanho máximo de um único arquivo é de _____ GB.', 'complete_lacuna', 2, '4 GB é o limite clássico do FAT32 — muito cobrado em concursos. Para vídeos 4K ou ISOs grandes, use NTFS ou exFAT.', '4️⃣', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002119', 'a4a4a4a4-0000-4000-8000-000000000210', 'ipd', 'Você precisa gravar um filme de 6 GB em um pen drive usado no Windows e no Mac. Qual formatação é a mais indicada?', 'multipla_escolha', 3, 'exFAT aceita arquivos grandes e é compatível com Windows e macOS. NTFS tem leitura limitada no Mac; FAT32 não aceita 6 GB.', '🔌', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002120', 'a4a4a4a4-0000-4000-8000-000000000210', 'ipd', 'Ordene os passos para formatar um pen drive no Windows 11:', 'ordenacao_blocos', 4, 'Conecte o pen drive → abra Este Computador → clique direito na unidade → Formatar → escolha o sistema de arquivos → Iniciar.', '🖱️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'FAT32', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'NTFS', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'exFAT', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'ReFS', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002117'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002117'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '4', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '2', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '8', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '16', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'exFAT', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'FAT32', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'NTFS sem drivers no Mac', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'CDFS', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002120'::uuid, 'Conecte o pen drive ao computador', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002120'::uuid, 'Abra Este Computador e clique direito na unidade', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002120'::uuid, 'Escolha Formatar, selecione o sistema de arquivos e clique em Iniciar', true, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 211 (BOSS: Desafio de Armazenamento)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002121', 'a4a4a4a4-0000-4000-8000-000000000211', 'ipd', 'Enquanto você edita um documento no Word, as alterações não salvas ficam principalmente na _____.', 'complete_lacuna', 0, 'Até clicar em Salvar, o conteúdo em edição reside na RAM. Ao salvar, vai para o armazenamento permanente (SSD/HD).', '📝', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002122', 'a4a4a4a4-0000-4000-8000-000000000211', 'ipd', 'Ordene as unidades de armazenamento da menor para a maior capacidade típica em um PC doméstico:', 'ordenacao_blocos', 1, 'RAM: 8–32 GB. SSD: 256 GB–2 TB. HD secundário: até vários TB. Pen drive: geralmente menor que o disco interno.', '📊', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002123', 'a4a4a4a4-0000-4000-8000-000000000211', 'ipd', 'Um técnico diz que "trocar a RAM de 8 GB para 16 GB vai acelerar a abertura de programas já instalados no SSD". Essa afirmação é:', 'multipla_escolha', 2, 'Mais RAM ajuda a manter mais programas abertos simultaneamente, mas a velocidade de abrir apps depende sobretudo do SSD/HD e da CPU.', '🧩', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002124', 'a4a4a4a4-0000-4000-8000-000000000211', 'ipd', 'Formatar um pen drive apaga todos os dados e recria a estrutura do sistema de arquivos na unidade.', 'verdadeiro_falso', 3, 'Formatação destrói a tabela de alocação e marca o espaço como livre. Dados podem ser recuperáveis com ferramentas forenses, mas para o usuário comum são perdidos.', '🗑️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002125', 'a4a4a4a4-0000-4000-8000-000000000211', 'ipd', 'Qual afirmação sobre armazenamento está INCORRETA?', 'multipla_escolha', 4, 'SSD e HD são armazenamento não volátil (permanente). RAM é volátil. Confundir os dois é a pegadinha clássica de prova.', '🏆', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'RAM', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'SSD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'BIOS', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'Cache do processador', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'Memória RAM (8–32 GB)', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'SSD interno (256 GB – 2 TB)', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'HD secundário (1–8 TB)', true, 3),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'Pen drive (8–128 GB)', true, 4),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Parcialmente correta: mais RAM ajuda multitarefa, mas não substitui um SSD rápido', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Totalmente correta: RAM é o único fator de velocidade', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Totalmente incorreta: RAM não influencia em nada', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Correta: RAM acelera o disco magnético', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000002124'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002124'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, 'A RAM é um dispositivo de armazenamento permanente como o HD', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, 'O FAT32 limita arquivos individuais a 4 GB', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, '1 MB = 1024 KB no sistema binário', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, 'SSD NVMe é mais rápido que SSD SATA', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- ── IPD M4: Introdução a Redes e Internet (migration 20260702) ───────────────
-- Quiz 212 (Lição: O que é a Internet e o IP?)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002201', 'a4a4a4a4-0000-4000-8000-000000000212', 'ipd', 'O que é a Internet, em termos técnicos?', 'multipla_escolha', 0, 'A Internet é uma rede global de computadores interconectados que trocam dados usando protocolos padronizados (como TCP/IP). Não é um único servidor nem um programa.', '🌍', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002202', 'a4a4a4a4-0000-4000-8000-000000000212', 'ipd', 'Um endereço IPv4 é formado por 32 bits, geralmente escrito em quatro grupos decimais (ex.: 192.168.1.1).', 'verdadeiro_falso', 1, 'IPv4 usa endereços de 32 bits (4 octetos). IPv6 usa 128 bits e notação hexadecimal — pegadinha comum em provas.', '🔢', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002203', 'a4a4a4a4-0000-4000-8000-000000000212', 'ipd', 'Endereços como 192.168.1.10 ou 10.0.0.5 são classificados como IP _____ porque só funcionam dentro da rede local.', 'complete_lacuna', 2, 'IPs privados (faixas 10.x, 172.16–31.x e 192.168.x) não são roteados diretamente na Internet. O roteador usa NAT para traduzir para um IP público.', '🏠', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002204', 'a4a4a4a4-0000-4000-8000-000000000212', 'ipd', 'Qual é a principal vantagem do IPv6 sobre o IPv4?', 'multipla_escolha', 3, 'IPv6 oferece cerca de 340 undecilhões de endereços (128 bits) contra ~4,3 bilhões do IPv4 (32 bits). Velocidade depende da infraestrutura, não só da versão do protocolo.', '🚀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002205', 'a4a4a4a4-0000-4000-8000-000000000212', 'ipd', 'Ordene o caminho simplificado de um pacote de dados na Internet entre dois computadores distantes:', 'ordenacao_blocos', 4, 'O pacote sai da origem, passa por roteadores intermediários que escolhem o melhor caminho, e chega ao destino final.', '🔄', 'avancado')
ON CONFLICT (id) DO NOTHING;

-- Quiz 213 (Lição: Modems, Roteadores e Cabos)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002206', 'a4a4a4a4-0000-4000-8000-000000000213', 'ipd', 'Qual é a função principal do modem em uma conexão residencial?', 'multipla_escolha', 0, 'O modem (modulador-demodulador) converte o sinal da operadora (fibra, cabo ou DSL) em sinal que a rede doméstica pode usar. O roteador distribui essa conexão aos dispositivos.', '📡', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002207', 'a4a4a4a4-0000-4000-8000-000000000213', 'ipd', 'O roteador distribui a conexão de internet para vários dispositivos na rede local e gerencia o tráfego entre eles.', 'verdadeiro_falso', 1, 'Roteadores criam a rede local (LAN), atribuem IPs internos e encaminham pacotes. Modems apenas conectam à operadora — funções diferentes, embora muitos aparelhos combinem os dois.', '🔀', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002208', 'a4a4a4a4-0000-4000-8000-000000000213', 'ipd', 'Cabos de rede Ethernet com par trançado usam o conector padrão chamado _____.', 'complete_lacuna', 2, 'RJ45 é o conector de 8 pinos usado em cabos Ethernet (Cat5e, Cat6). RJ11 é menor e usado em telefone — pegadinha clássica de concurso.', '🔌', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002209', 'a4a4a4a4-0000-4000-8000-000000000213', 'ipd', 'Comparando fibra óptica e cabo de cobre (par trançado), qual afirmação está correta?', 'multipla_escolha', 3, 'Fibra transmite pulsos de luz, suporta velocidades muito altas e perde menos sinal em longas distâncias. Cobre é mais barato e comum em redes locais, mas sofre mais com interferência e distância.', '💡', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002210', 'a4a4a4a4-0000-4000-8000-000000000213', 'ipd', 'Ordene o fluxo da internet desde a operadora até o seu notebook conectado por Wi-Fi:', 'ordenacao_blocos', 4, 'Sinal da operadora → modem converte → roteador distribui (Wi-Fi ou cabo) → dispositivo recebe IP local e acessa a web.', '📶', 'avancado')
ON CONFLICT (id) DO NOTHING;

-- Quiz 214 (Lição: Wi-Fi 2.4GHz vs 5GHz)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002211', 'a4a4a4a4-0000-4000-8000-000000000214', 'ipd', 'Em uma casa com paredes grossas, qual banda Wi-Fi costuma alcançar cômodos mais distantes do roteador?', 'multipla_escolha', 0, '2,4 GHz tem ondas de menor frequência, penetram paredes melhor e alcançam mais longe. 5 GHz é mais rápido, mas o alcance é menor.', '📡', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002212', 'a4a4a4a4-0000-4000-8000-000000000214', 'ipd', 'A banda de 5 GHz tende a sofrer menos interferência de micro-ondas e Bluetooth do que a de 2,4 GHz.', 'verdadeiro_falso', 1, 'Micro-ondas, Bluetooth e muitos roteadores vizinhos operam na faixa de 2,4 GHz, congestionando o espectro. 5 GHz tem mais canais livres, mas alcance menor.', '📻', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002213', 'a4a4a4a4-0000-4000-8000-000000000214', 'ipd', 'Para streaming em 4K perto do roteador, prefira a banda de _____ GHz pela maior velocidade disponível.', 'complete_lacuna', 2, '5 GHz oferece taxas de transferência maiores e menos congestionamento. Use 2,4 GHz quando a distância ou as paredes forem o problema, não a velocidade.', '⚡', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002214', 'a4a4a4a4-0000-4000-8000-000000000214', 'ipd', 'Por que o Wi-Fi 2,4 GHz é mais lento que o 5 GHz na mesma distância próxima ao roteador?', 'multipla_escolha', 3, '2,4 GHz usa canais mais estreitos e compartilha o espectro com muitos dispositivos (micro-ondas, Bluetooth, vizinhos). 5 GHz tem banda mais larga e menos interferência.', '🐢', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002215', 'a4a4a4a4-0000-4000-8000-000000000214', 'ipd', 'Ordene os passos para diagnosticar Wi-Fi lento em casa:', 'ordenacao_blocos', 4, 'Primeiro verifique distância/obstáculos; depois teste trocar de banda (2,4 ↔ 5 GHz); por fim reinicie o roteador se o problema persistir.', '🔧', 'avancado')
ON CONFLICT (id) DO NOTHING;

-- Quiz 215 (Lição: Servidores DNS)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002216', 'a4a4a4a4-0000-4000-8000-000000000215', 'ipd', 'Qual é a função principal do serviço DNS?', 'multipla_escolha', 0, 'DNS (Domain Name System) traduz nomes de domínio legíveis (ex.: www.google.com) em endereços IP numéricos que os computadores usam para se conectar.', '🔍', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002217', 'a4a4a4a4-0000-4000-8000-000000000215', 'ipd', 'Ao digitar uma URL no navegador, o DNS é consultado para descobrir o endereço IP do servidor daquele site.', 'verdadeiro_falso', 1, 'Sem DNS, teríamos que memorizar IPs como 142.250.185.78 em vez de nomes amigáveis. O navegador consulta DNS antes de abrir a conexão HTTP/HTTPS.', '🌐', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000002218', 'a4a4a4a4-0000-4000-8000-000000000215', 'ipd', 'O DNS converte nomes de domínio em endereços _____, que identificam servidores na rede.', 'complete_lacuna', 2, 'IP é o "endereço numérico" real. DNS é a "agenda telefônica" da Internet — traduz nomes para IPs. Confundir URL com IP é pegadinha comum.', '📇', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002219', 'a4a4a4a4-0000-4000-8000-000000000215', 'ipd', 'Um site específico não abre, mas outros sites funcionam normalmente. Qual causa relacionada a DNS é mais provável?', 'multipla_escolha', 3, 'Cache DNS corrompido ou registro DNS desatualizado do site podem afetar apenas aquele domínio. Se nada abrir, o problema tende a ser conexão ou DNS geral (roteador/provedor).', '⚠️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002220', 'a4a4a4a4-0000-4000-8000-000000000215', 'ipd', 'Ordene as etapas de resolução DNS ao acessar www.exemplo.com.br:', 'ordenacao_blocos', 4, 'Navegador pede IP ao DNS → DNS retorna o endereço → navegador conecta ao servidor e carrega a página.', '🔄', 'avancado')
ON CONFLICT (id) DO NOTHING;

-- Quiz 216 (Lição: BOSS - Desafio de Redes)
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000002221', 'a4a4a4a4-0000-4000-8000-000000000216', 'ipd', 'O endereço 172.16.50.2 é um IP _____ usado apenas dentro de redes locais corporativas ou domésticas.', 'complete_lacuna', 0, 'A faixa 172.16.0.0 a 172.31.255.255 é privada (RFC 1918), assim como 10.x.x.x e 192.168.x.x. Não é visível diretamente na Internet pública.', '🏢', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002222', 'a4a4a4a4-0000-4000-8000-000000000216', 'ipd', 'Ordene a jornada completa ao abrir https://www.gov.br no navegador de um PC em casa:', 'ordenacao_blocos', 1, 'DNS traduz o domínio → pacote passa pelo roteador (NAT) → trafega pela Internet → servidor responde → navegador renderiza a página.', '🗺️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002223', 'a4a4a4a4-0000-4000-8000-000000000216', 'ipd', 'Um aluno afirma: "Modem e roteador são sempre a mesma coisa — basta um aparelho para tudo". Essa afirmação é:', 'multipla_escolha', 2, 'São funções distintas: modem conecta à operadora; roteador distribui na LAN. Muitos equipamentos combinam ambos (modem-roteador), mas conceitualmente são papéis diferentes — pegadinha de prova.', '🧩', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000002224', 'a4a4a4a4-0000-4000-8000-000000000216', 'ipd', 'O IP público identifica seu roteador na Internet, enquanto endereços 192.168.x.x são privados e não roteáveis globalmente.', 'verdadeiro_falso', 3, 'NAT no roteador traduz IPs privados (192.168.x.x) para um IP público compartilhado. Vários dispositivos em casa usam o mesmo IP público visto de fora.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000002225', 'a4a4a4a4-0000-4000-8000-000000000216', 'ipd', 'Qual afirmação sobre redes e Internet está INCORRETA?', 'multipla_escolha', 4, 'DNS traduz nomes em IPs — não "traduz IP em URL". IPv6 tem MAIS endereços que IPv4, não menos. 5 GHz não alcança mais longe que 2,4 GHz. Pegadinhas clássicas de concurso.', '🏆', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- L12 Q1
  ('a5a5a5a5-0000-4000-8000-000000002201'::uuid, 'Rede global de computadores interconectados', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002201'::uuid, 'Um único servidor da Google', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002201'::uuid, 'Um programa instalado no Windows', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002201'::uuid, 'Um tipo de cabo de rede', false, 3),
  -- L12 Q2
  ('a5a5a5a5-0000-4000-8000-000000002202'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002202'::uuid, 'Falso', false, 1),
  -- L12 Q3
  ('a5a5a5a5-0000-4000-8000-000000002203'::uuid, 'privado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002203'::uuid, 'público', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002203'::uuid, 'dinâmico', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002203'::uuid, 'estático', false, 3),
  -- L12 Q4
  ('a5a5a5a5-0000-4000-8000-000000002204'::uuid, 'Espaço de endereçamento muito maior (128 bits)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002204'::uuid, 'Velocidade garantida de 1 Gbps em todo lugar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002204'::uuid, 'Substitui completamente o DNS', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002204'::uuid, 'Usa apenas endereços privados 192.168.x.x', false, 3),
  -- L12 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002205'::uuid, 'Pacote sai do computador de origem', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002205'::uuid, 'Roteadores intermediários encaminham o pacote', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002205'::uuid, 'Pacote chega ao computador de destino', true, 3),
  -- L13 Q1
  ('a5a5a5a5-0000-4000-8000-000000002206'::uuid, 'Converter o sinal da operadora para a rede doméstica', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002206'::uuid, 'Distribuir Wi-Fi para vários celulares', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002206'::uuid, 'Armazenar sites visitados no disco', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002206'::uuid, 'Traduzir nomes de domínio em IP', false, 3),
  -- L13 Q2
  ('a5a5a5a5-0000-4000-8000-000000002207'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002207'::uuid, 'Falso', false, 1),
  -- L13 Q3
  ('a5a5a5a5-0000-4000-8000-000000002208'::uuid, 'RJ45', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002208'::uuid, 'RJ11', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002208'::uuid, 'USB-A', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002208'::uuid, 'HDMI', false, 3),
  -- L13 Q4
  ('a5a5a5a5-0000-4000-8000-000000002209'::uuid, 'Fibra transmite luz e mantém velocidade em longas distâncias', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002209'::uuid, 'Cobre sempre é mais rápido que fibra', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002209'::uuid, 'Fibra usa sinais elétricos como o par trançado', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002209'::uuid, 'Par trançado não sofre interferência eletromagnética', false, 3),
  -- L13 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002210'::uuid, 'Sinal chega da operadora (fibra/cabo/telefone)', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002210'::uuid, 'Modem converte o sinal da operadora', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002210'::uuid, 'Roteador distribui internet ao notebook via Wi-Fi', true, 3),
  -- L14 Q1
  ('a5a5a5a5-0000-4000-8000-000000002211'::uuid, '2,4 GHz', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002211'::uuid, '5 GHz', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002211'::uuid, 'As duas bandas têm o mesmo alcance', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002211'::uuid, 'Nenhuma atravessa paredes', false, 3),
  -- L14 Q2
  ('a5a5a5a5-0000-4000-8000-000000002212'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002212'::uuid, 'Falso', false, 1),
  -- L14 Q3
  ('a5a5a5a5-0000-4000-8000-000000002213'::uuid, '5', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002213'::uuid, '2,4', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002213'::uuid, '1', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002213'::uuid, '10', false, 3),
  -- L14 Q4
  ('a5a5a5a5-0000-4000-8000-000000002214'::uuid, 'Canais mais estreitos e muito congestionamento na faixa de 2,4 GHz', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002214'::uuid, '2,4 GHz usa fibra óptica internamente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002214'::uuid, '5 GHz não suporta streaming', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002214'::uuid, '2,4 GHz só funciona com cabo RJ45', false, 3),
  -- L14 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002215'::uuid, 'Verifique distância e obstáculos entre dispositivo e roteador', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002215'::uuid, 'Teste trocar de banda (2,4 GHz ↔ 5 GHz)', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002215'::uuid, 'Reinicie o roteador se o problema continuar', true, 3),
  -- L15 Q1
  ('a5a5a5a5-0000-4000-8000-000000002216'::uuid, 'Traduzir nomes de domínio (URL) em endereços IP', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002216'::uuid, 'Compactar arquivos para download', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002216'::uuid, 'Criptografar senhas do Wi-Fi', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002216'::uuid, 'Medir a velocidade da internet', false, 3),
  -- L15 Q2
  ('a5a5a5a5-0000-4000-8000-000000002217'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002217'::uuid, 'Falso', false, 1),
  -- L15 Q3
  ('a5a5a5a5-0000-4000-8000-000000002218'::uuid, 'IP', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002218'::uuid, 'URL', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002218'::uuid, 'HTML', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002218'::uuid, 'HTTP', false, 3),
  -- L15 Q4
  ('a5a5a5a5-0000-4000-8000-000000002219'::uuid, 'Cache DNS corrompido ou registro DNS desatualizado daquele site', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002219'::uuid, 'O cabo RJ45 está desconectado do roteador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002219'::uuid, 'O SSD do computador está cheio', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002219'::uuid, 'O monitor está em resolução errada', false, 3),
  -- L15 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002220'::uuid, 'Navegador consulta o servidor DNS', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002220'::uuid, 'DNS retorna o endereço IP do servidor', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002220'::uuid, 'Navegador conecta ao IP e carrega a página', true, 3),
  -- L16 BOSS Q1
  ('a5a5a5a5-0000-4000-8000-000000002221'::uuid, 'privado', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002221'::uuid, 'público', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002221'::uuid, 'loopback', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002221'::uuid, 'multicast', false, 3),
  -- L16 BOSS Q2 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002222'::uuid, 'DNS resolve www.gov.br para um endereço IP', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002222'::uuid, 'Pacote passa pelo roteador (NAT/IP público)', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002222'::uuid, 'Pacote trafega pela Internet até o servidor', true, 3),
  ('a5a5a5a5-0000-4000-8000-000000002222'::uuid, 'Servidor responde e o navegador exibe a página', true, 4),
  -- L16 BOSS Q3
  ('a5a5a5a5-0000-4000-8000-000000002223'::uuid, 'Incorreta: são funções diferentes, embora existam aparelhos combinados', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002223'::uuid, 'Correta: modem e roteador são sinônimos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002223'::uuid, 'Correta: só o roteador conecta à operadora', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002223'::uuid, 'Correta: o modem distribui Wi-Fi na casa', false, 3),
  -- L16 BOSS Q4
  ('a5a5a5a5-0000-4000-8000-000000002224'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002224'::uuid, 'Falso', false, 1),
  -- L16 BOSS Q5 (resposta = afirmação INCORRETA)
  ('a5a5a5a5-0000-4000-8000-000000002225'::uuid, 'O DNS traduz endereços IP em nomes de domínio para o navegador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002225'::uuid, 'IPv6 possui mais endereços disponíveis que IPv4', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002225'::uuid, '2,4 GHz alcança distâncias maiores que 5 GHz em geral', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002225'::uuid, '192.168.0.1 é um endereço IP privado típico de roteadores', false, 3)
) AS v(questao_id, texto, correta, ordem)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- ===================== TRILHA 2: WINDOWS 11 =================================
-- Quiz 7 (Lição: Introdução ao Windows 11)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000033', 'a4a4a4a4-0000-4000-8000-000000000007', 'O Windows 11 é um exemplo de qual tipo de programa?', 'multipla_escolha', 0, 'O Windows 11 é um sistema operacional, o software que gerencia todo o computador.', '🪟', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000034', 'a4a4a4a4-0000-4000-8000-000000000007', 'No Windows 11, o Menu Iniciar fica centralizado por padrão.', 'verdadeiro_falso', 1, 'O Windows 11 trouxe o Menu Iniciar centralizado na barra de tarefas.', '🎯', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000035', 'a4a4a4a4-0000-4000-8000-000000000007', 'Qual versão do Windows introduziu o Menu Iniciar pela primeira vez?', 'multipla_escolha', 2, 'O Windows 95 foi o primeiro a trazer o Menu Iniciar.', '🕘', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000036', 'a4a4a4a4-0000-4000-8000-000000000007', 'Qual é o navegador de internet que já vem instalado no Windows 11?', 'multipla_escolha', 3, 'O Microsoft Edge é o navegador padrão do Windows.', '🌐', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000037', 'a4a4a4a4-0000-4000-8000-000000000007', 'A loja de aplicativos do Windows 11 se chama Microsoft Store.', 'verdadeiro_falso', 4, 'A Microsoft Store é a loja oficial de apps e jogos do Windows.', '🛒', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Sistema operacional', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Navegador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Planilha', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000034'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000034'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 95', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 11', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows XP', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 10', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Microsoft Edge', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Google Chrome', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Mozilla Firefox', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Safari', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000037'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000037'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 8 (Lição: Janelas, Barra de Tarefas e Área de Trabalho)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000038', 'a4a4a4a4-0000-4000-8000-000000000008', 'Qual botão da janela a faz desaparecer da tela, mas mantém o programa aberto na barra de tarefas?', 'multipla_escolha', 0, 'O botão Minimizar esconde a janela sem fechar o programa.', '🗕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000039', 'a4a4a4a4-0000-4000-8000-000000000008', 'Usar vários programas ao mesmo tempo no Windows é chamado de multitarefa.', 'verdadeiro_falso', 1, 'Multitarefa é a capacidade de executar vários programas simultaneamente.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000040', 'a4a4a4a4-0000-4000-8000-000000000008', 'Para que serve a Lixeira na Área de Trabalho?', 'multipla_escolha', 2, 'A Lixeira guarda arquivos apagados, permitindo restaurá-los depois.', '🗑️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000041', 'a4a4a4a4-0000-4000-8000-000000000008', 'A Barra de Tarefas do Windows 11 fica na parte inferior da tela com os ícones centralizados.', 'verdadeiro_falso', 3, 'A barra de tarefas fica embaixo e, no Windows 11, traz os ícones ao centro.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000042', 'a4a4a4a4-0000-4000-8000-000000000008', 'Pela barra de títulos de uma janela é possível:', 'multipla_escolha', 4, 'Clicando e arrastando a barra de títulos, movemos a janela pela tela.', '🗔', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Minimizar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Fechar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Maximizar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Restaurar', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000039'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000039'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Guardar arquivos apagados para poder restaurá-los', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Instalar novos programas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Navegar na internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Aumentar a memória RAM', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000041'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000041'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Mover a janela pela tela', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Apagar o arquivo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Imprimir o documento', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Desligar o computador', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 9 (Lição: Teclas de Atalho do Windows)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000043', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho COPIA o item selecionado?', 'multipla_escolha', 0, 'Ctrl + C copia o item selecionado para a área de transferência.', '⌨️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000044', 'a4a4a4a4-0000-4000-8000-000000000009', 'O atalho Ctrl + V serve para COLAR o item copiado.', 'verdadeiro_falso', 1, 'Ctrl + V cola o conteúdo da área de transferência.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000045', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho abre o Explorador de Arquivos?', 'multipla_escolha', 2, 'Windows + E abre o Explorador de Arquivos.', '📁', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000046', 'a4a4a4a4-0000-4000-8000-000000000009', 'O atalho Alt + F4 fecha o aplicativo ativo.', 'verdadeiro_falso', 3, 'Alt + F4 fecha a janela ou programa que está em uso.', '❌', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000047', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho serve para DESFAZER a última ação?', 'multipla_escolha', 4, 'Ctrl + Z desfaz a última ação realizada.', '↩️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + C', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + V', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + X', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + Z', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000044'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000044'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + E', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + D', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + L', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + R', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000046'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000046'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + Z', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + C', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'F2', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 10 (Lição: Gerenciamento de Arquivos e Pastas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000048', 'a4a4a4a4-0000-4000-8000-000000000010', 'Como se chama o programa do Windows usado para encontrar e organizar arquivos?', 'multipla_escolha', 0, 'O Explorador de Arquivos (Windows Explorer) gerencia pastas e arquivos.', '📂', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000049', 'a4a4a4a4-0000-4000-8000-000000000010', 'PNG e JPEG são tipos de arquivos de:', 'multipla_escolha', 1, 'PNG e JPEG são formatos de arquivos de imagem.', '🖼️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000050', 'a4a4a4a4-0000-4000-8000-000000000010', 'Os arquivos no Windows são organizados dentro de pastas e subpastas.', 'verdadeiro_falso', 2, 'As pastas servem para organizar e agrupar os arquivos.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000051', 'a4a4a4a4-0000-4000-8000-000000000010', 'Qual atalho exclui um arquivo de forma PERMANENTE (sem ir para a lixeira)?', 'multipla_escolha', 3, 'Shift + Delete exclui o arquivo definitivamente, sem passar pela Lixeira.', '🗑️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000052', 'a4a4a4a4-0000-4000-8000-000000000010', 'MP3 e WAV são formatos de arquivos de música/áudio.', 'verdadeiro_falso', 4, 'MP3 e WAV são formatos comuns de arquivos de som.', '🎵', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Explorador de Arquivos', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Painel de Controle', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Bloco de Notas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Calculadora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Imagem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Música', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Vídeo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000050'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000050'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Shift + Delete', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Ctrl + Delete', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Apenas Delete', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Alt + Delete', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000052'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000052'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 11 (Lição: Painel de Controle e Contas de Usuário)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000053', 'a4a4a4a4-0000-4000-8000-000000000011', 'Para que serve o Painel de Controle do Windows?', 'multipla_escolha', 0, 'O Painel de Controle permite configurar e personalizar o sistema.', '⚙️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000054', 'a4a4a4a4-0000-4000-8000-000000000011', 'Quais são os dois tipos de conta de usuário no Windows 11?', 'multipla_escolha', 1, 'As contas são: Usuário Padrão e Administrador.', '👥', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000055', 'a4a4a4a4-0000-4000-8000-000000000011', 'A conta de Administrador tem mais permissões que a conta de Usuário Padrão.', 'verdadeiro_falso', 2, 'O Administrador pode instalar programas e gerenciar outras contas.', '🔑', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000056', 'a4a4a4a4-0000-4000-8000-000000000011', 'O que é um software livre?', 'multipla_escolha', 3, 'Software livre pode ser executado, copiado, modificado e redistribuído livremente.', '🆓', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000057', 'a4a4a4a4-0000-4000-8000-000000000011', 'Para desinstalar um programa, usamos a opção "Desinstalar um programa" do Painel de Controle.', 'verdadeiro_falso', 4, 'Pelo Painel de Controle é possível desinstalar programas com segurança.', '🧹', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Configurar e personalizar o sistema', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Navegar na internet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Editar fotos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Criar apresentações', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Usuário Padrão e Administrador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Básica e Avançada', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Visitante e Convidado', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Local e Global', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000055'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000055'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que pode ser usado, copiado e modificado livremente', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que custa muito caro', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que só funciona no Mac', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000057'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000057'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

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

-- Quiz 13 (Lição: Armazenamento em Nuvem e Extensões)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000063', 'a4a4a4a4-0000-4000-8000-000000000013', 'O que é armazenamento em nuvem?', 'multipla_escolha', 0, 'É guardar arquivos em servidores remotos, acessíveis pela internet.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000064', 'a4a4a4a4-0000-4000-8000-000000000013', 'O Google Drive é um serviço de armazenamento em nuvem.', 'verdadeiro_falso', 1, 'O Google Drive guarda arquivos na nuvem, acessíveis de qualquer dispositivo.', '📁', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000065', 'a4a4a4a4-0000-4000-8000-000000000013', 'Qual destes NÃO é um serviço de armazenamento em nuvem?', 'multipla_escolha', 2, 'O Paint é um programa de desenho, não um serviço de nuvem.', '🖌️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000066', 'a4a4a4a4-0000-4000-8000-000000000013', 'Para acessar arquivos na nuvem é necessário ter conexão com a internet.', 'verdadeiro_falso', 3, 'A nuvem depende da internet para acessar e sincronizar os arquivos.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000067', 'a4a4a4a4-0000-4000-8000-000000000013', 'O que são extensões do Google Chrome?', 'multipla_escolha', 4, 'Extensões são pequenos programas que adicionam recursos ao navegador.', '🧩', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Guardar arquivos em servidores acessíveis pela internet', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Guardar arquivos apenas no HD do PC', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Imprimir documentos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000064'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000064'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'Paint', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'OneDrive', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'Dropbox', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'iCloud', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000066'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000066'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Pequenos programas que adicionam funções ao navegador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Tipos de cabo de internet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Peças do computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Modelos de impressora', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 14 (BOSS: Desafio Final Windows 11)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000068', 'a4a4a4a4-0000-4000-8000-000000000014', 'Em que ano o Windows 11 foi lançado?', 'multipla_escolha', 0, 'O Windows 11 foi lançado em 2021.', '📅', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000069', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual atalho RECORTA o item selecionado?', 'multipla_escolha', 1, 'Ctrl + X recorta (move) o item selecionado.', '✂️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000070', 'a4a4a4a4-0000-4000-8000-000000000014', 'O atalho Windows + D exibe a Área de Trabalho minimizando as janelas.', 'verdadeiro_falso', 2, 'Windows + D mostra a área de trabalho rapidamente.', '🖥️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000071', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual a melhor forma de armazenar arquivos para acessá-los de qualquer dispositivo?', 'multipla_escolha', 3, 'A nuvem permite acesso de qualquer lugar com internet.', '☁️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000072', 'a4a4a4a4-0000-4000-8000-000000000014', 'EXE, DLL e SYS são exemplos de arquivos do sistema.', 'verdadeiro_falso', 4, 'Esses formatos fazem parte do funcionamento do sistema operacional.', '🛠️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000073', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual atalho serve para RENOMEAR um arquivo selecionado?', 'multipla_escolha', 5, 'A tecla F2 renomeia o item selecionado.', '✏️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000074', 'a4a4a4a4-0000-4000-8000-000000000014', 'Apenas a conta de Administrador pode excluir outras contas de usuário.', 'verdadeiro_falso', 6, 'Somente o Administrador tem permissão para gerenciar e excluir contas.', '🔐', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2021', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2015', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2001', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2010', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + X', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + C', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + V', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + A', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000070'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000070'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Na nuvem (Google Drive, OneDrive)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas em um caderno', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas no Bloco de Notas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas imprimindo tudo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000072'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000072'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'F2', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'F5', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'Ctrl + R', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'Alt + Tab', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000074'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000074'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- ================== TRILHA 3: SEGURANÇA DIGITAL =============================
-- Quiz 15 (Lição: O que é Inteligência Artificial?)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000075', 'a4a4a4a4-0000-4000-8000-000000000015', 'O que é Inteligência Artificial (IA)?', 'multipla_escolha', 0, 'IA é a tecnologia que permite às máquinas simular a inteligência humana, aprendendo e tomando decisões.', '🤖', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000076', 'a4a4a4a4-0000-4000-8000-000000000015', 'A IA está presente no nosso dia a dia, como em assistentes de voz e recomendações de vídeos.', 'verdadeiro_falso', 1, 'A IA já faz parte da rotina: assistentes, buscas e recomendações usam IA.', '📱', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000077', 'a4a4a4a4-0000-4000-8000-000000000015', 'Qual destas é uma Inteligência Artificial do Google?', 'multipla_escolha', 2, 'O Gemini é a IA desenvolvida pelo Google.', '✨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000078', 'a4a4a4a4-0000-4000-8000-000000000015', 'Devemos confiar 100% em tudo que uma IA responde, sem verificar.', 'verdadeiro_falso', 3, 'A IA pode errar; é importante checar as informações em fontes confiáveis.', '⚠️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000079', 'a4a4a4a4-0000-4000-8000-000000000015', 'Qual é um bom cuidado ao usar ferramentas de IA?', 'multipla_escolha', 4, 'Nunca devemos compartilhar dados pessoais e sensíveis com IAs.', '🛡️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Tecnologia que faz máquinas simularem a inteligência humana', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Um tipo de cabo de rede', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Uma marca de computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000075'::uuid, 'Um aplicativo de música', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000076'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000076'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Gemini', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Windows', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Excel', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000077'::uuid, 'Photoshop', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000078'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000078'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Não compartilhar dados pessoais e sensíveis', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Enviar suas senhas para a IA', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Acreditar em tudo sem checar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000079'::uuid, 'Compartilhar dados do cartão de crédito', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 16 (Lição: Cuidados com a IA e Deepfakes)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000080', 'a4a4a4a4-0000-4000-8000-000000000016', 'O que é um deepfake?', 'multipla_escolha', 0, 'Deepfake é um vídeo ou imagem falsa criada por IA que imita uma pessoa real.', '🎭', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000081', 'a4a4a4a4-0000-4000-8000-000000000016', 'Deepfakes podem ser usados para enganar pessoas e espalhar notícias falsas.', 'verdadeiro_falso', 1, 'Deepfakes são uma ameaça por permitir golpes e desinformação convincentes.', '🚨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000082', 'a4a4a4a4-0000-4000-8000-000000000016', 'Ao ver um vídeo suspeito de uma celebridade pedindo dinheiro, o que devemos fazer?', 'multipla_escolha', 2, 'Devemos desconfiar e checar em fontes oficiais, pois pode ser um deepfake.', '🔍', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000083', 'a4a4a4a4-0000-4000-8000-000000000016', 'A IA só traz benefícios e nunca pode ser usada para o mal.', 'verdadeiro_falso', 3, 'A IA pode ser usada para o bem ou para golpes; por isso precisamos ter cuidado.', '⚖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000084', 'a4a4a4a4-0000-4000-8000-000000000016', 'Qual destas é uma desvantagem do uso indevido da IA?', 'multipla_escolha', 4, 'A criação de deepfakes e notícias falsas é um risco do uso indevido da IA.', '⚠️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Vídeo ou imagem falsa criada por IA imitando uma pessoa', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Um tipo de antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Uma rede social nova', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Um modelo de celular', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000081'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000081'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Desconfiar e checar em fontes oficiais', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Enviar dinheiro imediatamente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Compartilhar com todos os amigos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Clicar em todos os links do vídeo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000083'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000083'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Criação de deepfakes e notícias falsas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Ajudar em pesquisas escolares', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Traduzir textos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Organizar a agenda', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 17 (Lição: Engenharia Social e Phishing)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000085', 'a4a4a4a4-0000-4000-8000-000000000017', 'O que é phishing?', 'multipla_escolha', 0, 'Phishing é um golpe que usa mensagens falsas para roubar dados e senhas das vítimas.', '🎣', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000086', 'a4a4a4a4-0000-4000-8000-000000000017', 'Engenharia social é a técnica de manipular pessoas para obter informações ou acesso.', 'verdadeiro_falso', 1, 'A engenharia social explora a confiança das pessoas, não falhas técnicas.', '🧠', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000087', 'a4a4a4a4-0000-4000-8000-000000000017', 'Um golpe de phishing aplicado por SMS (mensagem de texto) é chamado de:', 'multipla_escolha', 2, 'Smishing é o phishing feito por SMS.', '📲', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000088', 'a4a4a4a4-0000-4000-8000-000000000017', 'O golpe de phishing feito por ligação telefônica é chamado de vishing.', 'verdadeiro_falso', 3, 'Vishing é o phishing por voz, feito em chamadas telefônicas.', '📞', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000089', 'a4a4a4a4-0000-4000-8000-000000000017', 'Você recebe um e-mail pedindo sua senha do banco com urgência. O que fazer?', 'multipla_escolha', 4, 'Bancos nunca pedem senha por e-mail; não responda e não clique em links.', '🚫', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Golpe que usa mensagens falsas para roubar dados', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Um programa de edição de fotos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Um tipo de pescaria esportiva', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000085'::uuid, 'Uma rede social', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000086'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000086'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Smishing', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Vishing', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Spam', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000087'::uuid, 'Spyware', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000088'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000088'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Não responder e não clicar em nenhum link', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Responder com a senha rapidamente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Clicar no link para confirmar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000089'::uuid, 'Encaminhar para todos os contatos', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 18 (Lição: Golpes e Ataques Psicológicos)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000090', 'a4a4a4a4-0000-4000-8000-000000000018', 'O que é um perfil falso nas redes sociais?', 'multipla_escolha', 0, 'É uma conta criada com identidade falsa para enganar e aplicar golpes.', '🎭', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000091', 'a4a4a4a4-0000-4000-8000-000000000018', 'Criar senhas fortes e diferentes ajuda a proteger contra ataques a credenciais.', 'verdadeiro_falso', 1, 'Senhas fortes e únicas dificultam o roubo de contas.', '🔐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000092', 'a4a4a4a4-0000-4000-8000-000000000018', 'Golpistas costumam criar SENSO DE URGÊNCIA ("aja agora!") para:', 'multipla_escolha', 2, 'A urgência tira o tempo de pensar, fazendo a vítima agir por impulso.', '⏰', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000093', 'a4a4a4a4-0000-4000-8000-000000000018', 'Espalhar boatos e informações falsas é chamado de desinformação.', 'verdadeiro_falso', 3, 'Desinformação é a propagação de conteúdo falso, muitas vezes proposital.', '📰', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000094', 'a4a4a4a4-0000-4000-8000-000000000018', 'Um amigo manda mensagem pedindo dinheiro por um app de pagamento, com pressa. O ideal é:', 'multipla_escolha', 4, 'Confirme por outro meio (ligação), pois o perfil pode ter sido sequestrado.', '💸', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Conta com identidade falsa criada para enganar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Uma conta verificada oficial', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Um jogo online', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000090'::uuid, 'Um filtro de fotos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000091'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000091'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Fazer a vítima agir sem pensar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Ajudar a vítima a refletir', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Dar mais segurança', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000092'::uuid, 'Economizar tempo da vítima', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000093'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000093'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Confirmar por outro meio antes de enviar dinheiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Enviar o dinheiro na hora', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Ignorar e bloquear o banco', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000094'::uuid, 'Compartilhar sua senha com o amigo', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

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

-- Quiz 20 (BOSS: Desafio Final Segurança Digital)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000100', 'a4a4a4a4-0000-4000-8000-000000000020', 'Um vírus que se espalha sozinho pela rede, sem precisar de um arquivo hospedeiro, é chamado de:', 'multipla_escolha', 0, 'O worm se replica e se espalha sozinho pelas redes.', '🪱', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000101', 'a4a4a4a4-0000-4000-8000-000000000020', 'Phishing é um exemplo de engenharia social.', 'verdadeiro_falso', 1, 'O phishing manipula a vítima psicologicamente, sendo engenharia social.', '🎣', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000102', 'a4a4a4a4-0000-4000-8000-000000000020', 'Qual destas atitudes é a MAIS SEGURA?', 'multipla_escolha', 2, 'Usar senhas fortes e diferentes para cada conta é a atitude mais segura.', '🔐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000103', 'a4a4a4a4-0000-4000-8000-000000000020', 'O adware é um malware que exibe anúncios indesejados de forma insistente.', 'verdadeiro_falso', 3, 'Adware enche o sistema de propagandas indesejadas.', '📢', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000104', 'a4a4a4a4-0000-4000-8000-000000000020', 'O "sequestro de perfil" em redes sociais acontece quando:', 'multipla_escolha', 4, 'É quando um golpista invade e assume o controle da conta da vítima.', '🔓', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000105', 'a4a4a4a4-0000-4000-8000-000000000020', 'Devemos clicar em qualquer link recebido por mensagem se o remetente parecer um amigo.', 'verdadeiro_falso', 5, 'Mesmo de "amigos", links podem ser golpes; sempre desconfie e confirme.', '🚫', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000106', 'a4a4a4a4-0000-4000-8000-000000000020', 'Qual é a finalidade principal de um golpe financeiro online?', 'multipla_escolha', 6, 'Golpes financeiros visam roubar dinheiro ou dados bancários da vítima.', '💰', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Worm', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Planilha', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Firewall', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000100'::uuid, 'Backup', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000101'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000101'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Usar senhas fortes e diferentes para cada conta', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Usar a mesma senha em tudo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Anotar a senha em um post-it no monitor', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000102'::uuid, 'Compartilhar a senha com amigos', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000103'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000103'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'Um golpista invade e assume o controle da conta', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'O usuário troca a foto de perfil', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'A conta ganha um selo de verificação', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000104'::uuid, 'O app é atualizado', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000105'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000105'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Roubar dinheiro ou dados bancários', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Ajudar o usuário a economizar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Organizar as finanças', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000106'::uuid, 'Dar dinheiro de graça', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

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

-- ===================== TRILHA 7: GOOGLE WORKSPACE ===========================
-- Quiz 40 (Lição: Google Workspace e Google Keep)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000208', 'a4a4a4a4-0000-4000-8000-000000000040', 'O que é o Google Workspace?', 'multipla_escolha', 0, 'O Google Workspace é o conjunto de aplicativos do Google integrados na nuvem.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000209', 'a4a4a4a4-0000-4000-8000-000000000040', 'Os aplicativos do Google Workspace ficam integrados na nuvem e salvam automaticamente.', 'verdadeiro_falso', 1, 'Por estarem na nuvem, as alterações são salvas automaticamente.', '💾', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000210', 'a4a4a4a4-0000-4000-8000-000000000040', 'Para que serve o Google Keep?', 'multipla_escolha', 2, 'O Google Keep é focado na criação de anotações, lembretes e listas de tarefas.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000211', 'a4a4a4a4-0000-4000-8000-000000000040', 'Qual destes é um aplicativo do Google Workspace?', 'multipla_escolha', 3, 'Gmail, Drive, Meet e Agenda fazem parte do Google Workspace.', '📧', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000212', 'a4a4a4a4-0000-4000-8000-000000000040', 'No Google Keep é possível adicionar imagens e cores para personalizar as notas.', 'verdadeiro_falso', 4, 'O Keep permite personalizar notas com cores, imagens e temas.', '🎨', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'O conjunto de aplicativos do Google na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Um tipo de computador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Um antivírus', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Uma rede social', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000209'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000209'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Criar anotações, lembretes e listas de tarefas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Fazer cálculos complexos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Editar vídeos profissionais', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Jogar online', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Gmail', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Microsoft Word', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Adobe Photoshop', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Paint', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000212'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000212'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 41 (Lição: Google Drive e Google Docs)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000213', 'a4a4a4a4-0000-4000-8000-000000000041', 'O que é o Google Drive?', 'multipla_escolha', 0, 'O Google Drive é um serviço de armazenamento de arquivos na nuvem.', '📁', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000214', 'a4a4a4a4-0000-4000-8000-000000000041', 'O Google Docs é uma alternativa gratuita ao Microsoft Word.', 'verdadeiro_falso', 1, 'O Google Docs é um editor de texto online, gratuito, semelhante ao Word.', '📄', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000215', 'a4a4a4a4-0000-4000-8000-000000000041', 'No Google Drive, como compartilhamos uma pasta com colegas?', 'multipla_escolha', 2, 'Clicamos com o botão direito na pasta e escolhemos "Compartilhar", por e-mail ou link.', '🔗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000216', 'a4a4a4a4-0000-4000-8000-000000000041', 'Para enviar um arquivo do computador para o Drive, usamos a opção "Upload de arquivo".', 'verdadeiro_falso', 3, 'O upload envia arquivos do computador para a nuvem do Drive.', '⬆️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000217', 'a4a4a4a4-0000-4000-8000-000000000041', 'Uma vantagem do Google Docs em relação ao Word é que:', 'multipla_escolha', 4, 'No Docs não é preciso salvar manualmente: tudo é salvo automaticamente na nuvem.', '✨', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um serviço de armazenamento de arquivos na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um editor de vídeo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um antivírus', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000213'::uuid, 'Um jogo online', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000214'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000214'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Botão direito na pasta > Compartilhar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Apagando a pasta', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Imprimindo a pasta', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000215'::uuid, 'Desligando o computador', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000216'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000216'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Os arquivos são salvos automaticamente na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Ele funciona sem energia elétrica', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Ele não precisa de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000217'::uuid, 'Ele imprime sozinho', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 42 (Lição: Google Apresentações e Meet)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000218', 'a4a4a4a4-0000-4000-8000-000000000042', 'O Google Apresentações é uma alternativa a qual programa?', 'multipla_escolha', 0, 'O Google Apresentações é uma alternativa gratuita ao PowerPoint.', '📽️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000219', 'a4a4a4a4-0000-4000-8000-000000000042', 'O Google Meet serve para fazer chamadas de vídeo e reuniões online.', 'verdadeiro_falso', 1, 'O Meet é a ferramenta de videochamadas e reuniões do Google.', '🎥', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000220', 'a4a4a4a4-0000-4000-8000-000000000042', 'Qual recurso do Google Meet permite mostrar a sua tela aos participantes?', 'multipla_escolha', 2, 'O compartilhamento de tela exibe seu conteúdo aos demais participantes.', '🖥️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000221', 'a4a4a4a4-0000-4000-8000-000000000042', 'No Google Meet, podemos entrar em uma reunião através de um link enviado por outra pessoa.', 'verdadeiro_falso', 3, 'Basta clicar no link da reunião para participar da chamada.', '🔗', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000222', 'a4a4a4a4-0000-4000-8000-000000000042', 'Em qual guia do Google Apresentações inserimos formas, imagens e tabelas?', 'multipla_escolha', 4, 'Na guia Inserir adicionamos formas, imagens, tabelas e outros elementos.', '➕', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'PowerPoint', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'Excel', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'Paint', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000218'::uuid, 'Calculadora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000219'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000219'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Compartilhamento de tela', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Bloqueio de teclado', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Formatação condicional', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000220'::uuid, 'Letra capitular', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000221'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000221'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Inserir', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Arquivo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Ajuda', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000222'::uuid, 'Ver', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 43 (BOSS: Desafio Final Workspace)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000223', 'a4a4a4a4-0000-4000-8000-000000000043', 'Qual aplicativo do Google usamos para localizar um endereço/mapa?', 'multipla_escolha', 0, 'O Google Maps é usado para localizar endereços e mapas.', '🗺️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000224', 'a4a4a4a4-0000-4000-8000-000000000043', 'Todos os aplicativos do Workspace funcionam integrados na nuvem.', 'verdadeiro_falso', 1, 'A integração na nuvem é a principal característica do Workspace.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000225', 'a4a4a4a4-0000-4000-8000-000000000043', 'Para criar uma reunião online com a turma, qual ferramenta é a ideal?', 'multipla_escolha', 2, 'O Google Meet é a ferramenta para videochamadas e reuniões online.', '🎥', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000226', 'a4a4a4a4-0000-4000-8000-000000000043', 'O Google Docs, o Apresentações e o Drive precisam de internet para funcionar plenamente.', 'verdadeiro_falso', 3, 'Por serem serviços na nuvem, dependem da conexão com a internet.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000227', 'a4a4a4a4-0000-4000-8000-000000000043', 'Qual a melhor forma de fazer um trabalho em grupo no Drive?', 'multipla_escolha', 4, 'Compartilhar a pasta/arquivo como editor permite que vários colegas colaborem.', '👥', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000228', 'a4a4a4a4-0000-4000-8000-000000000043', 'O Google Keep é o aplicativo indicado para criar listas de tarefas e lembretes.', 'verdadeiro_falso', 5, 'O Keep é focado em anotações, listas e lembretes.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000229', 'a4a4a4a4-0000-4000-8000-000000000043', 'Para acessar os aplicativos do Google, clicamos em qual elemento ao lado do perfil?', 'multipla_escolha', 6, 'Clicamos no ícone de "pontinhos" (menu de apps) ao lado do perfil Google.', '⠿', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Maps', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Meet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Keep', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Docs', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000224'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000224'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Meet', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Docs', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Keep', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Drive', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000226'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000226'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Compartilhar a pasta como editor com os colegas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Enviar tudo por carta', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Imprimir e entregar à mão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Manter o arquivo só no seu PC', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000228'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000228'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No ícone de pontinhos (menu de apps)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No botão de desligar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'Na tecla Delete', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No botão de imprimir', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- =============================================================================
-- RESUMO: 7 trilhas | 20 módulos | 43 lições | 43 quizzes | 229 questões.
-- =============================================================================

-- Backfill: garante a 1ª lição de cada trilha disponível para alunos já
-- cadastrados (idempotente — ON CONFLICT DO NOTHING preserva o progresso).
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT id FROM profiles WHERE role = 'student' AND turma_id IS NOT NULL LOOP
    PERFORM inicializar_progresso_aluno(r.id);
  END LOOP;
END$$;

