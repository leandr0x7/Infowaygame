-- =============================================================================
-- Seed: Trilha Informática Avançada (Fase 2) — Questões de Concurso Q33–Q42
-- Idempotente: ON CONFLICT DO NOTHING / DO UPDATE
-- Prefixos: c1=trilha, c2=módulos, c3=lições, c4=quizzes, c5=questões
-- =============================================================================

-- ── Trilha Fase 2 ─────────────────────────────────────────────────────────────
INSERT INTO trilhas (id, slug, nome, descricao, icone, ordem, ilustracao, ativo)
VALUES (
  'c1c1c1c1-0000-4000-8000-000000000099',
  'informatica_avancada',
  'Informática Avançada',
  '🔥 DESAFIO PREPARATÓRIO: Questões Reais de Concursos Públicos (FGV, CESPE, VUNESP). Teste seu nível contra as bancas mais difíceis do Brasil!',
  'flame',
  99,
  '🔥',
  false
)
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  icone = EXCLUDED.icone,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao,
  ativo = EXCLUDED.ativo;

-- ── Módulos ───────────────────────────────────────────────────────────────────
INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao)
SELECT v.id, t.id, v.titulo, v.subtitulo, v.ordem, v.ilustracao
FROM trilhas t
CROSS JOIN (VALUES
  (
    'c2c2c2c2-0000-4000-8000-000000000101'::uuid,
    '1. Fundamentos Avançados',
    'Interface, hardware/software e unidades de medida — nível concurso',
    0,
    '⚡'
  ),
  (
    'c2c2c2c2-0000-4000-8000-000000000102'::uuid,
    '2. Por Dentro do PC Avançado',
    'Componentes internos e periféricos híbridos',
    1,
    '🔧'
  )
) AS v(id, titulo, subtitulo, ordem, ilustracao)
WHERE t.slug = 'informatica_avancada'
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Lições ────────────────────────────────────────────────────────────────────
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  ('c3c3c3c3-0000-4000-8000-000000000101', 'c2c2c2c2-0000-4000-8000-000000000101', 'O que é Informática e Interface', 'lesson', 0, '🖱️'),
  ('c3c3c3c3-0000-4000-8000-000000000102', 'c2c2c2c2-0000-4000-8000-000000000101', 'Hardware e Software', 'lesson', 1, '🧩'),
  ('c3c3c3c3-0000-4000-8000-000000000103', 'c2c2c2c2-0000-4000-8000-000000000101', 'Bits, Bytes e Unidades de Medida', 'lesson', 2, '💾'),
  ('c3c3c3c3-0000-4000-8000-000000000104', 'c2c2c2c2-0000-4000-8000-000000000102', 'Componentes Internos', 'lesson', 0, '🧠'),
  ('c3c3c3c3-0000-4000-8000-000000000105', 'c2c2c2c2-0000-4000-8000-000000000102', 'Periféricos de Entrada e Saída', 'lesson', 1, '🖱️')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Quizzes ───────────────────────────────────────────────────────────────────
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('c4c4c4c4-0000-4000-8000-000000000101', 'c3c3c3c3-0000-4000-8000-000000000101', 30, 8),
  ('c4c4c4c4-0000-4000-8000-000000000102', 'c3c3c3c3-0000-4000-8000-000000000102', 30, 8),
  ('c4c4c4c4-0000-4000-8000-000000000103', 'c3c3c3c3-0000-4000-8000-000000000103', 30, 8),
  ('c4c4c4c4-0000-4000-8000-000000000104', 'c3c3c3c3-0000-4000-8000-000000000104', 35, 10),
  ('c4c4c4c4-0000-4000-8000-000000000105', 'c3c3c3c3-0000-4000-8000-000000000105', 25, 6)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- ── Questões Q33–Q42 ──────────────────────────────────────────────────────────
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  (
    'c5c5c5c5-0000-4000-8000-000000000033',
    'c4c4c4c4-0000-4000-8000-000000000101',
    'informatica_avancada',
    'O conceito de interface de usuário evoluiu das linhas de comando textuais (CLI) para as interfaces gráficas (GUI). Qual das alternativas apresenta o elemento principal que define uma interface estritamente gráfica?',
    'multipla_escolha', 0,
    'Interfaces GUI dependem de elementos visuais interativos como janelas, ícones e ponteiros para facilitar a navegação do usuário.',
    '🖥️', 'intermediario'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000034',
    'c4c4c4c4-0000-4000-8000-000000000101',
    'informatica_avancada',
    'Na história da computação, a arquitetura clássica que divide o computador em Unidade de Controle, Unidade Lógica e Aritmética (ULA) e Memória é chamada de Arquitetura de _____.',
    'complete_lacuna', 1,
    'A arquitetura de Von Neumann é a base conceitual de praticamente todos os computadores modernos.',
    '🏛️', 'avancado'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000035',
    'c4c4c4c4-0000-4000-8000-000000000102',
    'informatica_avancada',
    'Um usuário técnico deseja rodar múltiplos sistemas operacionais simultaneamente em uma única máquina física para testes de laboratório. O tipo de software responsável por criar, gerenciar e isolar essas máquinas virtuais diretamente no hardware é o:',
    'multipla_escolha', 0,
    'O hypervisor (gerenciador de máquina virtual) cria e isola ambientes virtuais sobre o hardware físico.',
    '🖧', 'avancado'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000036',
    'c4c4c4c4-0000-4000-8000-000000000102',
    'informatica_avancada',
    'Ordene as camadas de funcionamento do computador, partindo do usuário humano até chegar na peça física (Hardware):',
    'ordenacao_blocos', 1,
    'O fluxo vai do usuário → aplicativo → sistema operacional → hardware.',
    '📚', 'intermediario'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000037',
    'c4c4c4c4-0000-4000-8000-000000000103',
    'informatica_avancada',
    'Se um arquivo de imagem possui exatamente 2 Megabytes (MB) de tamanho, teoricamente quantos Kilobytes (KB) esse arquivo possui considerando a base binária padrão dos computadores?',
    'multipla_escolha', 0,
    'Na base binária, 1 MB = 1024 KB; portanto 2 MB = 2048 KB.',
    '📐', 'avancado'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000038',
    'c4c4c4c4-0000-4000-8000-000000000103',
    'informatica_avancada',
    'A velocidade de transmissão de dados na internet é medida comercialmente em bytes por segundo (Bps), enquanto o tamanho de arquivos armazenados no HD é medido em bits (b).',
    'verdadeiro_falso', 1,
    'É o inverso! A internet usa megabits por segundo (Mbps), e arquivos usam Megabytes (MB).',
    '🌐', 'avancado'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000039',
    'c4c4c4c4-0000-4000-8000-000000000104',
    'informatica_avancada',
    'Ao analisar as especificações de um processador moderno para compra, o instrutor Leandro aponta para dois fatores que determinam a velocidade de processamento: a frequência de operação e a quantidade de núcleos de processamento. Esses termos são chamados tecnicamente de:',
    'multipla_escolha', 0,
    'Clock (frequência) e Cores (núcleos) definem a capacidade de processamento do CPU.',
    '⚙️', 'avancado'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000040',
    'c4c4c4c4-0000-4000-8000-000000000104',
    'informatica_avancada',
    'Existe um tipo de memória integrada diretamente dentro do chip da CPU, muito mais rápida que a memória RAM, cujo objetivo é guardar as instruções mais utilizadas pelo processador. Essa é a memória _____.',
    'complete_lacuna', 1,
    'A memória Cache (L1, L2, L3) fica integrada ao processador e acelera o acesso a dados frequentes.',
    '⚡', 'avancado'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000041',
    'c4c4c4c4-0000-4000-8000-000000000104',
    'informatica_avancada',
    'Qual tecnologia de armazenamento atual substituiu os antigos HDs mecânicos, utilizando chips de memória flash que eliminam partes móveis e reduzem o tempo de inicialização do Windows para poucos segundos?',
    'multipla_escolha', 2,
    'SSDs NVMe (PCIe) usam flash sem partes móveis e oferecem velocidades muito superiores aos HDs mecânicos.',
    '💿', 'intermediario'
  ),
  (
    'c5c5c5c5-0000-4000-8000-000000000042',
    'c4c4c4c4-0000-4000-8000-000000000105',
    'informatica_avancada',
    'Existem periféricos que realizam as duas funções ao mesmo tempo: enviam dados para o computador e exibem os resultados para o usuário. Qual das alternativas apresenta um periférico estritamente de ENTRADA e SAÍDA (Híbrido)?',
    'multipla_escolha', 0,
    'O monitor touchscreen recebe toques (entrada) e exibe imagens (saída), sendo um periférico híbrido.',
    '📱', 'intermediario'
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
  -- Q33
  ('c5c5c5c5-0000-4000-8000-000000000033'::uuid, 'Ícones, janelas e ponteiros de mouse interativos.', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000033'::uuid, 'Compiladores de código-fonte.', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000033'::uuid, 'Terminais de execução em modo texto puro.', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000033'::uuid, 'Protocolos de transferência de arquivos em lote.', false, 3),
  -- Q34
  ('c5c5c5c5-0000-4000-8000-000000000034'::uuid, 'Von Neumann', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000034'::uuid, 'Turing', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000034'::uuid, 'Moore', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000034'::uuid, 'Gates', false, 3),
  -- Q35
  ('c5c5c5c5-0000-4000-8000-000000000035'::uuid, 'Hypervisor (ou Gerenciador de Máquina Virtual).', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000035'::uuid, 'Firmware de inicialização.', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000035'::uuid, 'Driver de barramento de vídeo.', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000035'::uuid, 'Kernel monolítico de rede.', false, 3),
  -- Q36 (ordem = sequência correta)
  ('c5c5c5c5-0000-4000-8000-000000000036'::uuid, 'Usuário final interage com o sistema.', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000036'::uuid, 'Aplicativo (Software de Aplicação) processa o comando.', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000036'::uuid, 'Sistema Operacional (Software de Sistema) traduz para a máquina.', false, 3),
  ('c5c5c5c5-0000-4000-8000-000000000036'::uuid, 'Hardware executa a instrução física.', false, 4),
  -- Q37
  ('c5c5c5c5-0000-4000-8000-000000000037'::uuid, '2048 KB', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000037'::uuid, '2000 KB', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000037'::uuid, '1024 KB', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000037'::uuid, '4096 KB', false, 3),
  -- Q38
  ('c5c5c5c5-0000-4000-8000-000000000038'::uuid, 'Verdadeiro', false, 0),
  ('c5c5c5c5-0000-4000-8000-000000000038'::uuid, 'Falso', true, 1),
  -- Q39
  ('c5c5c5c5-0000-4000-8000-000000000039'::uuid, 'Clock e Cores.', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000039'::uuid, 'SATA e NVMe.', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000039'::uuid, 'RPM e Cache.', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000039'::uuid, 'Bus e Threads.', false, 3),
  -- Q40
  ('c5c5c5c5-0000-4000-8000-000000000040'::uuid, 'Cache', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000040'::uuid, 'RAM', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000040'::uuid, 'ROM', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000040'::uuid, 'Buffer', false, 3),
  -- Q41
  ('c5c5c5c5-0000-4000-8000-000000000041'::uuid, 'SSD NVMe (PCIe).', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000041'::uuid, 'Memória ROM.', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000041'::uuid, 'Disco Rígido IDE.', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000041'::uuid, 'Disquete Magnético.', false, 3),
  -- Q42
  ('c5c5c5c5-0000-4000-8000-000000000042'::uuid, 'Monitor Touchscreen (sensível ao toque).', true, 0),
  ('c5c5c5c5-0000-4000-8000-000000000042'::uuid, 'Scanner de mesa.', false, 1),
  ('c5c5c5c5-0000-4000-8000-000000000042'::uuid, 'Caixa de som Bluetooth.', false, 2),
  ('c5c5c5c5-0000-4000-8000-000000000042'::uuid, 'Protetor de tela.', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a
  WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- ── Progresso: inicializar trilha avançada após Fase 1 ───────────────────────
CREATE OR REPLACE FUNCTION garantir_progresso_avancada(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_trilha_id UUID;
  v_primeira UUID;
BEGIN
  IF NOT aluno_concluiu_fase1(p_profile_id) THEN
    RETURN;
  END IF;

  SELECT id INTO v_trilha_id FROM trilhas WHERE slug = 'informatica_avancada';
  IF NOT FOUND THEN RETURN; END IF;

  SELECT l.id INTO v_primeira
  FROM modulos m
  JOIN licoes l ON l.modulo_id = m.id
  WHERE m.trilha_id = v_trilha_id
  ORDER BY m.ordem, l.ordem
  LIMIT 1;

  INSERT INTO progresso_licao (profile_id, licao_id, status)
  SELECT p_profile_id, l.id,
    CASE WHEN l.id = v_primeira THEN 'available'::licao_status ELSE 'locked'::licao_status END
  FROM licoes l
  JOIN modulos m ON m.id = l.modulo_id
  WHERE m.trilha_id = v_trilha_id
  ON CONFLICT (profile_id, licao_id) DO NOTHING;
END;
$$;

GRANT EXECUTE ON FUNCTION garantir_progresso_avancada(UUID) TO authenticated;
