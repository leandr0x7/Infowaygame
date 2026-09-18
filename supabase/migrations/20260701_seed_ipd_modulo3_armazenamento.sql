-- =============================================================================
-- IPD Módulo 3: Armazenamento e Arquivos
-- 5 lições × 5 questões = 25 questões (L7–L11)
-- Idempotente: ON CONFLICT DO UPDATE / NOT EXISTS
--
-- UUID map:
--   modulo   a2a2a2a2-...000103
--   licoes   a3a3a3a3-...000207 – ...000211
--   quizzes  a4a4a4a4-...000207 – ...000211
--   questoes a5a5a5a5-...002101 – ...002125
-- =============================================================================

-- ── Módulo ────────────────────────────────────────────────────────────────────
INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao)
SELECT
  'a2a2a2a2-0000-4000-8000-000000000103'::uuid,
  t.id,
  '3. Armazenamento e Arquivos',
  'Memória, HD, SSD, compressão e sistemas de arquivos',
  2,
  '💾'
FROM trilhas t
WHERE t.slug = 'ipd'
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Lições ────────────────────────────────────────────────────────────────────
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  ('a3a3a3a3-0000-4000-8000-000000000207', 'a2a2a2a2-0000-4000-8000-000000000103', 'Memória vs Armazenamento', 'lesson', 0, '🧠'),
  ('a3a3a3a3-0000-4000-8000-000000000208', 'a2a2a2a2-0000-4000-8000-000000000103', 'HD vs SSD na Prática', 'lesson', 1, '⚡'),
  ('a3a3a3a3-0000-4000-8000-000000000209', 'a2a2a2a2-0000-4000-8000-000000000103', 'Compressão e Tamanho de Arquivos', 'lesson', 2, '📦'),
  ('a3a3a3a3-0000-4000-8000-000000000210', 'a2a2a2a2-0000-4000-8000-000000000103', 'Sistemas de Arquivos e Pendrives', 'lesson', 3, '🔌'),
  ('a3a3a3a3-0000-4000-8000-000000000211', 'a2a2a2a2-0000-4000-8000-000000000103', 'BOSS - Desafio de Armazenamento', 'boss', 4, '🏆')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Quizzes ───────────────────────────────────────────────────────────────────
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000207', 'a3a3a3a3-0000-4000-8000-000000000207', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000208', 'a3a3a3a3-0000-4000-8000-000000000208', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000209', 'a3a3a3a3-0000-4000-8000-000000000209', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000210', 'a3a3a3a3-0000-4000-8000-000000000210', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000211', 'a3a3a3a3-0000-4000-8000-000000000211', 30, 8)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- ── Questões ──────────────────────────────────────────────────────────────────
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade)
VALUES
  -- L7: Memória vs Armazenamento
  (
    'a5a5a5a5-0000-4000-8000-000000002101',
    'a4a4a4a4-0000-4000-8000-000000000207',
    'ipd',
    'Qual componente guarda os programas em execução enquanto o computador está ligado?',
    'multipla_escolha',
    0,
    'A RAM (memória) armazena temporariamente os dados dos programas abertos. O SSD/HD guarda arquivos de forma permanente.',
    '🧠',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002102',
    'a4a4a4a4-0000-4000-8000-000000000207',
    'ipd',
    'Ao desligar o computador, todo o conteúdo da memória RAM é apagado.',
    'verdadeiro_falso',
    1,
    'A RAM é volátil: perde os dados quando a energia é cortada. Por isso salvamos documentos no disco (SSD/HD).',
    '⚡',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002103',
    'a4a4a4a4-0000-4000-8000-000000000207',
    'ipd',
    'A memória RAM é classificada como memória _____ porque perde os dados ao desligar o PC.',
    'complete_lacuna',
    2,
    'Volátil = temporária. O oposto seria memória não volátil, como SSD, HD e pen drive.',
    '💨',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002104',
    'a4a4a4a4-0000-4000-8000-000000000207',
    'ipd',
    'Um arquivo salvo na Área de Trabalho permanece disponível mesmo após reiniciar o computador. Onde ele fica armazenado?',
    'multipla_escolha',
    3,
    'Arquivos salvos no disco (SSD ou HD) persistem após o desligamento. A RAM só guarda dados temporários.',
    '💾',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002105',
    'a4a4a4a4-0000-4000-8000-000000000207',
    'ipd',
    'Ordene o fluxo ao abrir um programa já instalado no disco:',
    'ordenacao_blocos',
    4,
    'O SO lê o programa do armazenamento permanente, carrega na RAM para execução e a CPU processa as instruções.',
    '🔄',
    'avancado'
  ),
  -- L8: HD vs SSD na Prática
  (
    'a5a5a5a5-0000-4000-8000-000000002106',
    'a4a4a4a4-0000-4000-8000-000000000208',
    'ipd',
    'Qual tecnologia de armazenamento usa discos magnéticos giratórios e um braço de leitura?',
    'multipla_escolha',
    0,
    'O HD (HDD) usa pratos magnéticos e partes mecânicas. O SSD usa chips de memória flash, sem partes móveis.',
    '💿',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002107',
    'a4a4a4a4-0000-4000-8000-000000000208',
    'ipd',
    'O SSD não possui partes mecânicas móveis, o que o torna mais resistente a impactos que o HD.',
    'verdadeiro_falso',
    1,
    'Sem discos girando, o SSD aguenta melhor quedas e vibrações. O HD depende de mecanismos delicados.',
    '🛡️',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002108',
    'a4a4a4a4-0000-4000-8000-000000000208',
    'ipd',
    'Um SSD conectado via NVMe costuma ser _____ que um SSD SATA, pois usa o barramento PCIe com maior largura de banda.',
    'complete_lacuna',
    2,
    'NVMe aproveita o PCIe (até milhares de MB/s). SATA III limita em cerca de 550 MB/s — comum em provas de concurso.',
    '🚀',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002109',
    'a4a4a4a4-0000-4000-8000-000000000208',
    'ipd',
    'Em um notebook silencioso, qual dispositivo de armazenamento interno tende a produzir menos ruído?',
    'multipla_escolha',
    3,
    'O HD emite ruído mecânico (discos e braço). O SSD é eletrônico e praticamente silencioso.',
    '🔇',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002110',
    'a4a4a4a4-0000-4000-8000-000000000208',
    'ipd',
    'Ordene do mais lento ao mais rápido em tempo de boot típico:',
    'ordenacao_blocos',
    4,
    'HD mecânico é o mais lento; SSD SATA é intermediário; SSD NVMe é o mais rápido para iniciar o sistema.',
    '⏱️',
    'avancado'
  ),
  -- L9: Compressão e Tamanho de Arquivos
  (
    'a5a5a5a5-0000-4000-8000-000000002111',
    'a4a4a4a4-0000-4000-8000-000000000209',
    'ipd',
    'Para enviar vários arquivos em um único pacote menor pela internet, qual formato é mais usado no Windows?',
    'multipla_escolha',
    0,
    'Arquivos .zip (e .rar) compactam um ou mais arquivos em um único pacote, reduzindo o tamanho para transferência.',
    '📦',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002112',
    'a4a4a4a4-0000-4000-8000-000000000209',
    'ipd',
    'A compressão de arquivos reduz o espaço ocupado no disco, facilitando backup e envio por e-mail.',
    'verdadeiro_falso',
    1,
    'Algoritmos de compressão eliminam redundâncias nos dados. Arquivos já comprimidos (como .jpg) ganham pouco.',
    '🗜️',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002113',
    'a4a4a4a4-0000-4000-8000-000000000209',
    'ipd',
    'No sistema binário usado pela memória e pelos discos, 1024 kilobytes equivalem a 1 _____.',
    'complete_lacuna',
    2,
    '1 KB = 1024 bytes; 1 MB = 1024 KB; 1 GB = 1024 MB. Fabricantes de HD às vezes usam base 1000 (pegadinha de prova).',
    '📏',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002114',
    'a4a4a4a4-0000-4000-8000-000000000209',
    'ipd',
    'Um pen drive de 32 GB mostra apenas 29,8 GB disponíveis no Windows. Qual explicação é a mais correta?',
    'multipla_escolha',
    3,
    'Fabricantes usam 1 GB = 1000 MB (decimal). O Windows usa 1 GB = 1024 MB (binário). Soma-se o espaço do sistema de arquivos.',
    '🎯',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002115',
    'a4a4a4a4-0000-4000-8000-000000000209',
    'ipd',
    'Ordene os passos para compactar uma pasta no Windows (clique direito):',
    'ordenacao_blocos',
    4,
    'Selecione a pasta → menu Enviar para → Pasta compactada → o Windows gera o arquivo .zip.',
    '📁',
    'intermediario'
  ),
  -- L10: Sistemas de Arquivos e Pendrives
  (
    'a5a5a5a5-0000-4000-8000-000000002116',
    'a4a4a4a4-0000-4000-8000-000000000210',
    'ipd',
    'Qual sistema de arquivos impede copiar um único arquivo maior que 4 GB em um pen drive?',
    'multipla_escolha',
    0,
    'FAT32 limita cada arquivo a no máximo 4 GB (2³² bytes). NTFS e exFAT suportam arquivos muito maiores.',
    '⚠️',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002117',
    'a4a4a4a4-0000-4000-8000-000000000210',
    'ipd',
    'O NTFS, padrão em discos do Windows, permite armazenar arquivos individuais maiores que 4 GB.',
    'verdadeiro_falso',
    1,
    'NTFS foi criado para substituir o FAT32 em discos modernos, suportando arquivos e partições muito grandes.',
    '✅',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002118',
    'a4a4a4a4-0000-4000-8000-000000000210',
    'ipd',
    'No sistema FAT32, o tamanho máximo de um único arquivo é de _____ GB.',
    'complete_lacuna',
    2,
    '4 GB é o limite clássico do FAT32 — muito cobrado em concursos. Para vídeos 4K ou ISOs grandes, use NTFS ou exFAT.',
    '4️⃣',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002119',
    'a4a4a4a4-0000-4000-8000-000000000210',
    'ipd',
    'Você precisa gravar um filme de 6 GB em um pen drive usado no Windows e no Mac. Qual formatação é a mais indicada?',
    'multipla_escolha',
    3,
    'exFAT aceita arquivos grandes e é compatível com Windows e macOS. NTFS tem leitura limitada no Mac; FAT32 não aceita 6 GB.',
    '🔌',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002120',
    'a4a4a4a4-0000-4000-8000-000000000210',
    'ipd',
    'Ordene os passos para formatar um pen drive no Windows 11:',
    'ordenacao_blocos',
    4,
    'Conecte o pen drive → abra Este Computador → clique direito na unidade → Formatar → escolha o sistema de arquivos → Iniciar.',
    '🖱️',
    'avancado'
  ),
  -- L11 BOSS: Desafio de Armazenamento
  (
    'a5a5a5a5-0000-4000-8000-000000002121',
    'a4a4a4a4-0000-4000-8000-000000000211',
    'ipd',
    'Enquanto você edita um documento no Word, as alterações não salvas ficam principalmente na _____.',
    'complete_lacuna',
    0,
    'Até clicar em Salvar, o conteúdo em edição reside na RAM. Ao salvar, vai para o armazenamento permanente (SSD/HD).',
    '📝',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002122',
    'a4a4a4a4-0000-4000-8000-000000000211',
    'ipd',
    'Ordene as unidades de armazenamento da menor para a maior capacidade típica em um PC doméstico:',
    'ordenacao_blocos',
    1,
    'Pelas capacidades típicas dos blocos: RAM 8–32 GB, pen drive 8–128 GB, SSD interno 256 GB–2 TB, HD secundário 1–8 TB.',
    '📊',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002123',
    'a4a4a4a4-0000-4000-8000-000000000211',
    'ipd',
    'Um técnico diz que "trocar a RAM de 8 GB para 16 GB vai acelerar a abertura de programas já instalados no SSD". Essa afirmação é:',
    'multipla_escolha',
    2,
    'Mais RAM ajuda a manter mais programas abertos simultaneamente, mas a velocidade de abrir apps depende sobretudo do SSD/HD e da CPU.',
    '🧩',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002124',
    'a4a4a4a4-0000-4000-8000-000000000211',
    'ipd',
    'Formatar um pen drive apaga todos os dados e recria a estrutura do sistema de arquivos na unidade.',
    'verdadeiro_falso',
    3,
    'Formatação destrói a tabela de alocação e marca o espaço como livre. Dados podem ser recuperáveis com ferramentas forenses, mas para o usuário comum são perdidos.',
    '🗑️',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002125',
    'a4a4a4a4-0000-4000-8000-000000000211',
    'ipd',
    'Qual afirmação sobre armazenamento está INCORRETA?',
    'multipla_escolha',
    4,
    'SSD e HD são armazenamento não volátil (permanente). RAM é volátil. Confundir os dois é a pegadinha clássica de prova.',
    '🏆',
    'avancado'
  )
ON CONFLICT (id) DO UPDATE SET
  quiz_id = EXCLUDED.quiz_id,
  trilha_slug = EXCLUDED.trilha_slug,
  enunciado = EXCLUDED.enunciado,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  explicacao = EXCLUDED.explicacao,
  ilustracao = EXCLUDED.ilustracao,
  dificuldade = EXCLUDED.dificuldade;

-- ── Alternativas ──────────────────────────────────────────────────────────────
INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  -- L7 Q1
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'Memória RAM', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'SSD ou HD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'Placa de vídeo', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002101'::uuid, 'Monitor', false, 3),
  -- L7 Q2
  ('a5a5a5a5-0000-4000-8000-000000002102'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002102'::uuid, 'Falso', false, 1),
  -- L7 Q3
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'volátil', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'permanente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'magnética', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002103'::uuid, 'compactada', false, 3),
  -- L7 Q4
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'No SSD ou HD (armazenamento permanente)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'Somente na memória RAM', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'No processador (CPU)', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002104'::uuid, 'Na placa de rede', false, 3),
  -- L7 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002105'::uuid, 'Sistema operacional lê o programa do disco', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002105'::uuid, 'Programa é carregado na memória RAM', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002105'::uuid, 'CPU executa as instruções do programa', true, 3),
  -- L8 Q1
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'HD (HDD)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'SSD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'Pen drive', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002106'::uuid, 'CD-ROM', false, 3),
  -- L8 Q2
  ('a5a5a5a5-0000-4000-8000-000000002107'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002107'::uuid, 'Falso', false, 1),
  -- L8 Q3
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais rápido', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais lento', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais barato', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002108'::uuid, 'mais pesado', false, 3),
  -- L8 Q4
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'SSD', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'HD mecânico', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'Os dois produzem o mesmo ruído', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002109'::uuid, 'Nenhum produz ruído', false, 3),
  -- L8 Q5 ordenacao (lento → rápido)
  ('a5a5a5a5-0000-4000-8000-000000002110'::uuid, 'HD mecânico (HDD)', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002110'::uuid, 'SSD SATA', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002110'::uuid, 'SSD NVMe', true, 3),
  -- L9 Q1
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .zip', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .exe', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .txt', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002111'::uuid, 'Arquivo .dll', false, 3),
  -- L9 Q2
  ('a5a5a5a5-0000-4000-8000-000000002112'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002112'::uuid, 'Falso', false, 1),
  -- L9 Q3
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'megabyte', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'gigabyte', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'kilobyte', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002113'::uuid, 'terabyte', false, 3),
  -- L9 Q4
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, 'Diferença entre base decimal (fabricante) e binária (Windows)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, 'O pen drive está com vírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, '32 GB é menor que 29,8 GB', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002114'::uuid, 'O Windows não reconhece pen drives', false, 3),
  -- L9 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002115'::uuid, 'Clique direito na pasta desejada', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002115'::uuid, 'Selecione "Enviar para" → "Pasta compactada"', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002115'::uuid, 'Aguarde a criação do arquivo .zip', true, 3),
  -- L10 Q1
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'FAT32', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'NTFS', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'exFAT', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002116'::uuid, 'ReFS', false, 3),
  -- L10 Q2
  ('a5a5a5a5-0000-4000-8000-000000002117'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002117'::uuid, 'Falso', false, 1),
  -- L10 Q3
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '4', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '2', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '8', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002118'::uuid, '16', false, 3),
  -- L10 Q4
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'exFAT', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'FAT32', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'NTFS sem drivers no Mac', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002119'::uuid, 'CDFS', false, 3),
  -- L10 Q5 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002120'::uuid, 'Conecte o pen drive ao computador', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002120'::uuid, 'Abra Este Computador e clique direito na unidade', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002120'::uuid, 'Escolha Formatar, selecione o sistema de arquivos e clique em Iniciar', true, 3),
  -- L11 BOSS Q1
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'RAM', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'SSD', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'BIOS', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002121'::uuid, 'Cache do processador', false, 3),
  -- L11 BOSS Q2 ordenacao
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'Memória RAM (8–32 GB)', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'Pen drive (8–128 GB)', true, 2),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'SSD interno (256 GB – 2 TB)', true, 3),
  ('a5a5a5a5-0000-4000-8000-000000002122'::uuid, 'HD secundário (1–8 TB)', true, 4),
  -- L11 BOSS Q3
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Parcialmente correta: mais RAM ajuda multitarefa, mas não substitui um SSD rápido', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Totalmente correta: RAM é o único fator de velocidade', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Totalmente incorreta: RAM não influencia em nada', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002123'::uuid, 'Correta: RAM acelera o disco magnético', false, 3),
  -- L11 BOSS Q4
  ('a5a5a5a5-0000-4000-8000-000000002124'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002124'::uuid, 'Falso', false, 1),
  -- L11 BOSS Q5 (resposta = afirmação INCORRETA)
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, 'A RAM é um dispositivo de armazenamento permanente como o HD', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, 'O FAT32 limita arquivos individuais a 4 GB', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, '1 MB = 1024 KB no sistema binário', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000002125'::uuid, 'SSD NVMe é mais rápido que SSD SATA', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a
  WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);
