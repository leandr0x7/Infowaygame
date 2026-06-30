-- =============================================================================
-- IPD Módulo 4: Introdução a Redes e Internet
-- 5 lições × 5 questões = 25 questões (L12–L16)
-- Idempotente: ON CONFLICT DO UPDATE / NOT EXISTS
--
-- UUID map:
--   modulo   a2a2a2a2-...000104
--   licoes   a3a3a3a3-...000212 – ...000216
--   quizzes  a4a4a4a4-...000212 – ...000216
--   questoes a5a5a5a5-...002201 – ...002225
-- =============================================================================

-- ── Módulo ────────────────────────────────────────────────────────────────────
INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao)
SELECT
  'a2a2a2a2-0000-4000-8000-000000000104'::uuid,
  t.id,
  '4. Introdução a Redes e Internet',
  'Internet, IP, modems, roteadores, Wi-Fi e DNS',
  3,
  '🌐'
FROM trilhas t
WHERE t.slug = 'ipd'
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Lições ────────────────────────────────────────────────────────────────────
INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  ('a3a3a3a3-0000-4000-8000-000000000212', 'a2a2a2a2-0000-4000-8000-000000000104', 'O que é a Internet e o IP?', 'lesson', 0, '🌍'),
  ('a3a3a3a3-0000-4000-8000-000000000213', 'a2a2a2a2-0000-4000-8000-000000000104', 'Modems, Roteadores e Cabos', 'lesson', 1, '📡'),
  ('a3a3a3a3-0000-4000-8000-000000000214', 'a2a2a2a2-0000-4000-8000-000000000104', 'Wi-Fi 2.4GHz vs 5GHz', 'lesson', 2, '📶'),
  ('a3a3a3a3-0000-4000-8000-000000000215', 'a2a2a2a2-0000-4000-8000-000000000104', 'Servidores DNS', 'lesson', 3, '🔍'),
  ('a3a3a3a3-0000-4000-8000-000000000216', 'a2a2a2a2-0000-4000-8000-000000000104', 'BOSS - Desafio de Redes', 'boss', 4, '🏆')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Quizzes ───────────────────────────────────────────────────────────────────
INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000212', 'a3a3a3a3-0000-4000-8000-000000000212', 20, 5),
  ('a4a4a4a4-0000-4000-8000-000000000213', 'a3a3a3a3-0000-4000-8000-000000000213', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000214', 'a3a3a3a3-0000-4000-8000-000000000214', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000215', 'a3a3a3a3-0000-4000-8000-000000000215', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000216', 'a3a3a3a3-0000-4000-8000-000000000216', 30, 8)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

-- ── Questões ──────────────────────────────────────────────────────────────────
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade)
VALUES
  -- L12: O que é a Internet e o IP?
  (
    'a5a5a5a5-0000-4000-8000-000000002201',
    'a4a4a4a4-0000-4000-8000-000000000212',
    'ipd',
    'O que é a Internet, em termos técnicos?',
    'multipla_escolha',
    0,
    'A Internet é uma rede global de computadores interconectados que trocam dados usando protocolos padronizados (como TCP/IP). Não é um único servidor nem um programa.',
    '🌍',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002202',
    'a4a4a4a4-0000-4000-8000-000000000212',
    'ipd',
    'Um endereço IPv4 é formado por 32 bits, geralmente escrito em quatro grupos decimais (ex.: 192.168.1.1).',
    'verdadeiro_falso',
    1,
    'IPv4 usa endereços de 32 bits (4 octetos). IPv6 usa 128 bits e notação hexadecimal — pegadinha comum em provas.',
    '🔢',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002203',
    'a4a4a4a4-0000-4000-8000-000000000212',
    'ipd',
    'Endereços como 192.168.1.10 ou 10.0.0.5 são classificados como IP _____ porque só funcionam dentro da rede local.',
    'complete_lacuna',
    2,
    'IPs privados (faixas 10.x, 172.16–31.x e 192.168.x) não são roteados diretamente na Internet. O roteador usa NAT para traduzir para um IP público.',
    '🏠',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002204',
    'a4a4a4a4-0000-4000-8000-000000000212',
    'ipd',
    'Qual é a principal vantagem do IPv6 sobre o IPv4?',
    'multipla_escolha',
    3,
    'IPv6 oferece cerca de 340 undecilhões de endereços (128 bits) contra ~4,3 bilhões do IPv4 (32 bits). Velocidade depende da infraestrutura, não só da versão do protocolo.',
    '🚀',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002205',
    'a4a4a4a4-0000-4000-8000-000000000212',
    'ipd',
    'Ordene o caminho simplificado de um pacote de dados na Internet entre dois computadores distantes:',
    'ordenacao_blocos',
    4,
    'O pacote sai da origem, passa por roteadores intermediários que escolhem o melhor caminho, e chega ao destino final.',
    '🔄',
    'avancado'
  ),
  -- L13: Modems, Roteadores e Cabos
  (
    'a5a5a5a5-0000-4000-8000-000000002206',
    'a4a4a4a4-0000-4000-8000-000000000213',
    'ipd',
    'Qual é a função principal do modem em uma conexão residencial?',
    'multipla_escolha',
    0,
    'O modem (modulador-demodulador) converte o sinal da operadora (fibra, cabo ou DSL) em sinal que a rede doméstica pode usar. O roteador distribui essa conexão aos dispositivos.',
    '📡',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002207',
    'a4a4a4a4-0000-4000-8000-000000000213',
    'ipd',
    'O roteador distribui a conexão de internet para vários dispositivos na rede local e gerencia o tráfego entre eles.',
    'verdadeiro_falso',
    1,
    'Roteadores criam a rede local (LAN), atribuem IPs internos e encaminham pacotes. Modems apenas conectam à operadora — funções diferentes, embora muitos aparelhos combinem os dois.',
    '🔀',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002208',
    'a4a4a4a4-0000-4000-8000-000000000213',
    'ipd',
    'Cabos de rede Ethernet com par trançado usam o conector padrão chamado _____.',
    'complete_lacuna',
    2,
    'RJ45 é o conector de 8 pinos usado em cabos Ethernet (Cat5e, Cat6). RJ11 é menor e usado em telefone — pegadinha clássica de concurso.',
    '🔌',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002209',
    'a4a4a4a4-0000-4000-8000-000000000213',
    'ipd',
    'Comparando fibra óptica e cabo de cobre (par trançado), qual afirmação está correta?',
    'multipla_escolha',
    3,
    'Fibra transmite pulsos de luz, suporta velocidades muito altas e perde menos sinal em longas distâncias. Cobre é mais barato e comum em redes locais, mas sofre mais com interferência e distância.',
    '💡',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002210',
    'a4a4a4a4-0000-4000-8000-000000000213',
    'ipd',
    'Ordene o fluxo da internet desde a operadora até o seu notebook conectado por Wi-Fi:',
    'ordenacao_blocos',
    4,
    'Sinal da operadora → modem converte → roteador distribui (Wi-Fi ou cabo) → dispositivo recebe IP local e acessa a web.',
    '📶',
    'avancado'
  ),
  -- L14: Wi-Fi 2.4GHz vs 5GHz
  (
    'a5a5a5a5-0000-4000-8000-000000002211',
    'a4a4a4a4-0000-4000-8000-000000000214',
    'ipd',
    'Em uma casa com paredes grossas, qual banda Wi-Fi costuma alcançar cômodos mais distantes do roteador?',
    'multipla_escolha',
    0,
    '2,4 GHz tem ondas de menor frequência, penetram paredes melhor e alcançam mais longe. 5 GHz é mais rápido, mas o alcance é menor.',
    '📡',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002212',
    'a4a4a4a4-0000-4000-8000-000000000214',
    'ipd',
    'A banda de 5 GHz tende a sofrer menos interferência de micro-ondas e Bluetooth do que a de 2,4 GHz.',
    'verdadeiro_falso',
    1,
    'Micro-ondas, Bluetooth e muitos roteadores vizinhos operam na faixa de 2,4 GHz, congestionando o espectro. 5 GHz tem mais canais livres, mas alcance menor.',
    '📻',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002213',
    'a4a4a4a4-0000-4000-8000-000000000214',
    'ipd',
    'Para streaming em 4K perto do roteador, prefira a banda de _____ GHz pela maior velocidade disponível.',
    'complete_lacuna',
    2,
    '5 GHz oferece taxas de transferência maiores e menos congestionamento. Use 2,4 GHz quando a distância ou as paredes forem o problema, não a velocidade.',
    '⚡',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002214',
    'a4a4a4a4-0000-4000-8000-000000000214',
    'ipd',
    'Por que o Wi-Fi 2,4 GHz é mais lento que o 5 GHz na mesma distância próxima ao roteador?',
    'multipla_escolha',
    3,
    '2,4 GHz usa canais mais estreitos e compartilha o espectro com muitos dispositivos (micro-ondas, Bluetooth, vizinhos). 5 GHz tem banda mais larga e menos interferência.',
    '🐢',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002215',
    'a4a4a4a4-0000-4000-8000-000000000214',
    'ipd',
    'Ordene os passos para diagnosticar Wi-Fi lento em casa:',
    'ordenacao_blocos',
    4,
    'Primeiro verifique distância/obstáculos; depois teste trocar de banda (2,4 ↔ 5 GHz); por fim reinicie o roteador se o problema persistir.',
    '🔧',
    'avancado'
  ),
  -- L15: Servidores DNS
  (
    'a5a5a5a5-0000-4000-8000-000000002216',
    'a4a4a4a4-0000-4000-8000-000000000215',
    'ipd',
    'Qual é a função principal do serviço DNS?',
    'multipla_escolha',
    0,
    'DNS (Domain Name System) traduz nomes de domínio legíveis (ex.: www.google.com) em endereços IP numéricos que os computadores usam para se conectar.',
    '🔍',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002217',
    'a4a4a4a4-0000-4000-8000-000000000215',
    'ipd',
    'Ao digitar uma URL no navegador, o DNS é consultado para descobrir o endereço IP do servidor daquele site.',
    'verdadeiro_falso',
    1,
    'Sem DNS, teríamos que memorizar IPs como 142.250.185.78 em vez de nomes amigáveis. O navegador consulta DNS antes de abrir a conexão HTTP/HTTPS.',
    '🌐',
    'basico'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002218',
    'a4a4a4a4-0000-4000-8000-000000000215',
    'ipd',
    'O DNS converte nomes de domínio em endereços _____, que identificam servidores na rede.',
    'complete_lacuna',
    2,
    'IP é o "endereço numérico" real. DNS é a "agenda telefônica" da Internet — traduz nomes para IPs. Confundir URL com IP é pegadinha comum.',
    '📇',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002219',
    'a4a4a4a4-0000-4000-8000-000000000215',
    'ipd',
    'Um site específico não abre, mas outros sites funcionam normalmente. Qual causa relacionada a DNS é mais provável?',
    'multipla_escolha',
    3,
    'Cache DNS corrompido ou registro DNS desatualizado do site podem afetar apenas aquele domínio. Se nada abrir, o problema tende a ser conexão ou DNS geral (roteador/provedor).',
    '⚠️',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002220',
    'a4a4a4a4-0000-4000-8000-000000000215',
    'ipd',
    'Ordene as etapas de resolução DNS ao acessar www.exemplo.com.br:',
    'ordenacao_blocos',
    4,
    'Navegador pede IP ao DNS → DNS retorna o endereço → navegador conecta ao servidor e carrega a página.',
    '🔄',
    'avancado'
  ),
  -- L16 BOSS: Desafio de Redes
  (
    'a5a5a5a5-0000-4000-8000-000000002221',
    'a4a4a4a4-0000-4000-8000-000000000216',
    'ipd',
    'O endereço 172.16.50.2 é um IP _____ usado apenas dentro de redes locais corporativas ou domésticas.',
    'complete_lacuna',
    0,
    'A faixa 172.16.0.0 a 172.31.255.255 é privada (RFC 1918), assim como 10.x.x.x e 192.168.x.x. Não é visível diretamente na Internet pública.',
    '🏢',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002222',
    'a4a4a4a4-0000-4000-8000-000000000216',
    'ipd',
    'Ordene a jornada completa ao abrir https://www.gov.br no navegador de um PC em casa:',
    'ordenacao_blocos',
    1,
    'DNS traduz o domínio → pacote passa pelo roteador (NAT) → trafega pela Internet → servidor responde → navegador renderiza a página.',
    '🗺️',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002223',
    'a4a4a4a4-0000-4000-8000-000000000216',
    'ipd',
    'Um aluno afirma: "Modem e roteador são sempre a mesma coisa — basta um aparelho para tudo". Essa afirmação é:',
    'multipla_escolha',
    2,
    'São funções distintas: modem conecta à operadora; roteador distribui na LAN. Muitos equipamentos combinam ambos (modem-roteador), mas conceitualmente são papéis diferentes — pegadinha de prova.',
    '🧩',
    'avancado'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002224',
    'a4a4a4a4-0000-4000-8000-000000000216',
    'ipd',
    'O IP público identifica seu roteador na Internet, enquanto endereços 192.168.x.x são privados e não roteáveis globalmente.',
    'verdadeiro_falso',
    3,
    'NAT no roteador traduz IPs privados (192.168.x.x) para um IP público compartilhado. Vários dispositivos em casa usam o mesmo IP público visto de fora.',
    '🌐',
    'intermediario'
  ),
  (
    'a5a5a5a5-0000-4000-8000-000000002225',
    'a4a4a4a4-0000-4000-8000-000000000216',
    'ipd',
    'Qual afirmação sobre redes e Internet está INCORRETA?',
    'multipla_escolha',
    4,
    'DNS traduz nomes em IPs — não "traduz IP em URL". IPv6 tem MAIS endereços que IPv4, não menos. 5 GHz não alcança mais longe que 2,4 GHz. Pegadinhas clássicas de concurso.',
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
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a
  WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);
