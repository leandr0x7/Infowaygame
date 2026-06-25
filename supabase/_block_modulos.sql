INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  -- Trilha 1: IPD
  ('a2a2a2a2-0000-4000-8000-000000000001', 'a1a1a1a1-0000-4000-8000-000000000001', '1. Fundamentos do Computador', 'O que é informática, hardware e software', 0, '🖥️'),
  ('a2a2a2a2-0000-4000-8000-000000000002', 'a1a1a1a1-0000-4000-8000-000000000001', '2. Por Dentro do PC', 'Componentes internos e periféricos', 1, '🔧'),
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
