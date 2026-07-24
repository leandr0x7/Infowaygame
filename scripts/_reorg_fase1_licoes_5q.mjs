/**
 * Gera migration: 6 trilhas Fase 1 → lições ativas com exatamente 5 Q.
 * Remainders → lições inativas "Reserva (reorg 5q)" (Arena via trilha_slug).
 * Não toca Word. Simuladores intactos. pratica_windows no Windows → inativa.
 */
import fs from "node:fs";

const pad = (n) => String(n).padStart(12, "0");
const lid = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const qid = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;
const esc = (s) => s.replace(/'/g, "''");

/** @type {Array<{
 *  slug: string,
 *  trilhaId: string,
 *  nLessons: number,
 *  remainder: number,
 *  excludePratica: boolean,
 *  firstLessonNum: number,
 *  modules: Array<{id:string,titulo:string,subtitulo:string,ordem:number,from:number,to:number}>,
 *  lessons: Array<{num:number|null, newNum?:number, titulo:string, tipo:'lesson'|'boss'}>,
 *  reservaNum?: number,
 *  newIdPattern?: string,
 * }>} */
const TRAILS = [
  {
    slug: "ipd",
    trilhaId: "a1a1a1a1-0000-4000-8000-000000000001",
    nLessons: 21,
    remainder: 1,
    excludePratica: true,
    firstLessonNum: 1,
    newIdPattern: "00000000050%",
    reservaNum: 900,
    modules: [
      {
        id: "a2a2a2a2-0000-4000-8000-000000000001",
        titulo: "1. Fundamentos do Computador",
        subtitulo: "Informática, história, hardware, software e bits",
        ordem: 0,
        from: 0,
        to: 6,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000002",
        titulo: "2. Por Dentro do PC",
        subtitulo: "Componentes, periféricos e teclado",
        ordem: 1,
        from: 7,
        to: 10,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000103",
        titulo: "3. Armazenamento e Arquivos",
        subtitulo: "Memória, HD, SSD, compressão e sistemas de arquivos",
        ordem: 2,
        from: 11,
        to: 15,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000104",
        titulo: "4. Introdução a Redes e Internet",
        subtitulo: "IP, modem, Wi-Fi, DNS e desafio final",
        ordem: 3,
        from: 16,
        to: 20,
      },
    ],
    lessons: [
      { num: 1, titulo: "O que é Informática?", tipo: "lesson" },
      { num: 2, titulo: "Turing e a máquina histórica", tipo: "lesson" },
      { num: 3, titulo: "Ada Lovelace e linguagens", tipo: "lesson" },
      { num: 4, titulo: "IBM PC e hardware vs software", tipo: "lesson" },
      { num: 5, titulo: "Software, teclado e bits", tipo: "lesson" },
      { num: 6, titulo: "Bytes, estabilizador e nobreak", tipo: "lesson" },
      { num: 207, titulo: "CPU, RAM e placa-mãe", tipo: "lesson" },
      { num: 208, titulo: "Periféricos de entrada e saída", tipo: "lesson" },
      { num: 209, titulo: "Teclado, mouse e Enter", tipo: "lesson" },
      { num: 210, titulo: "Delete e classificação hardware", tipo: "lesson" },
      { num: 211, titulo: "Desafio: fundamentos do PC", tipo: "lesson" },
      { num: 212, titulo: "Memória vs armazenamento", tipo: "lesson" },
      { num: 213, titulo: "HD vs SSD na prática", tipo: "lesson" },
      { num: 214, titulo: "Compressão e tamanho de arquivos", tipo: "lesson" },
      { num: 215, titulo: "Sistemas de arquivos e pendrives", tipo: "lesson" },
      { num: 216, titulo: "BOSS — Desafio de armazenamento", tipo: "boss" },
      { num: null, newNum: 500, titulo: "Internet e endereços IP", tipo: "lesson" },
      { num: null, newNum: 501, titulo: "Modems, roteadores e cabos", tipo: "lesson" },
      { num: null, newNum: 502, titulo: "Wi-Fi 2,4 GHz vs 5 GHz", tipo: "lesson" },
      { num: null, newNum: 503, titulo: "Servidores DNS", tipo: "lesson" },
      { num: null, newNum: 504, titulo: "BOSS — Desafio de redes", tipo: "boss" },
    ],
  },
  {
    slug: "windows",
    trilhaId: "a1a1a1a1-0000-4000-8000-000000000002",
    nLessons: 9,
    remainder: 0,
    excludePratica: true,
    firstLessonNum: 7,
    newIdPattern: "00000000053%",
    modules: [
      {
        id: "a2a2a2a2-0000-4000-8000-000000000003",
        titulo: "1. Conhecendo o Windows 11",
        subtitulo: "Interface, janelas e atalhos",
        ordem: 0,
        from: 0,
        to: 3,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000004",
        titulo: "2. Arquivos e Configurações",
        subtitulo: "Explorador, pastas e contas",
        ordem: 1,
        from: 4,
        to: 5,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000005",
        titulo: "3. Internet, E-mail e Nuvem",
        subtitulo: "Correio, nuvem e desafio final",
        ordem: 2,
        from: 6,
        to: 8,
      },
    ],
    lessons: [
      { num: 7, titulo: "Introdução ao Windows 11", tipo: "lesson" },
      { num: 8, titulo: "Janelas, barra e área de trabalho", tipo: "lesson" },
      { num: 9, titulo: "Atalhos: copiar, colar e explorar", tipo: "lesson" },
      { num: 10, titulo: "Atalhos avançados e arquivos", tipo: "lesson" },
      { num: 11, titulo: "Pastas, exclusão e Painel", tipo: "lesson" },
      { num: 12, titulo: "Contas de usuário e software", tipo: "lesson" },
      { num: 13, titulo: "E-mail e anexos", tipo: "lesson" },
      { num: 14, titulo: "Nuvem e extensões do Chrome", tipo: "lesson" },
      { num: null, newNum: 530, titulo: "Desafio Final: Windows 11", tipo: "boss" },
    ],
  },
  {
    slug: "seguranca_informacao",
    trilhaId: "a1a1a1a1-0000-4000-8000-000000000003",
    nLessons: 8,
    remainder: 3,
    excludePratica: true,
    firstLessonNum: 15,
    newIdPattern: "00000000054%",
    reservaNum: 901,
    modules: [
      {
        id: "a2a2a2a2-0000-4000-8000-000000000006",
        titulo: "1. Inteligência Artificial",
        subtitulo: "IA no dia a dia e deepfakes",
        ordem: 0,
        from: 0,
        to: 2,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000007",
        titulo: "2. Redes Sociais e Golpes",
        subtitulo: "Phishing, urgência e 2FA",
        ordem: 1,
        from: 3,
        to: 4,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000008",
        titulo: "3. Malware e Proteção",
        subtitulo: "Malwares, LGPD e desafio final",
        ordem: 2,
        from: 5,
        to: 7,
      },
    ],
    lessons: [
      { num: 15, titulo: "O que é Inteligência Artificial?", tipo: "lesson" },
      { num: 16, titulo: "Cuidados com IA e deepfakes", tipo: "lesson" },
      { num: 17, titulo: "Engenharia social e phishing", tipo: "lesson" },
      { num: 18, titulo: "Golpes e ataques psicológicos", tipo: "lesson" },
      { num: 19, titulo: "2FA, vazamentos e malware", tipo: "lesson" },
      { num: 20, titulo: "Spyware, ransomware e proteção", tipo: "lesson" },
      { num: null, newNum: 540, titulo: "Segurança prática e sequestro", tipo: "lesson" },
      { num: null, newNum: 541, titulo: "Desafio Final: Segurança Digital", tipo: "boss" },
    ],
  },
  {
    slug: "excel",
    trilhaId: "a1a1a1a1-0000-4000-8000-000000000005",
    nLessons: 8,
    remainder: 1,
    excludePratica: true,
    firstLessonNum: 28,
    newIdPattern: "00000000055%",
    reservaNum: 902,
    modules: [
      {
        id: "a2a2a2a2-0000-4000-8000-000000000012",
        titulo: "1. Fundamentos do Excel",
        subtitulo: "Interface, células e fórmulas básicas",
        ordem: 0,
        from: 0,
        to: 2,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000013",
        titulo: "2. Funções Essenciais",
        subtitulo: "SOMA, MÉDIA, MÁXIMO, MÍNIMO e gráficos",
        ordem: 1,
        from: 3,
        to: 4,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000014",
        titulo: "3. Condicionais e Desafio",
        subtitulo: "SE, SOMASE, CONT.SE e revisão",
        ordem: 2,
        from: 5,
        to: 7,
      },
    ],
    lessons: [
      { num: 28, titulo: "Interface e estrutura do Excel", tipo: "lesson" },
      { num: 29, titulo: "História do Excel e fórmulas", tipo: "lesson" },
      { num: 30, titulo: "Operações e formatação condicional", tipo: "lesson" },
      { num: 31, titulo: "SOMA, MÉDIA, MÁXIMO e MÍNIMO", tipo: "lesson" },
      { num: 32, titulo: "Criando gráficos", tipo: "lesson" },
      { num: 33, titulo: "A função SE", tipo: "lesson" },
      { num: 34, titulo: "SOMASE e CONT.SE", tipo: "lesson" },
      { num: null, newNum: 550, titulo: "Desafio Final: Excel", tipo: "boss" },
    ],
  },
  {
    slug: "powerpoint",
    trilhaId: "a1a1a1a1-0000-4000-8000-000000000006",
    nLessons: 5,
    remainder: 4,
    excludePratica: true,
    firstLessonNum: 35,
    newIdPattern: null,
    reservaNum: 903,
    modules: [
      {
        id: "a2a2a2a2-0000-4000-8000-000000000015",
        titulo: "1. Criando Apresentações",
        subtitulo: "Interface, temas, transições e animações",
        ordem: 0,
        from: 0,
        to: 1,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000016",
        titulo: "2. Recursos Avançados",
        subtitulo: "SmartArt, Transformar e mídia",
        ordem: 1,
        from: 2,
        to: 2,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000017",
        titulo: "3. Interatividade",
        subtitulo: "Hiperlinks e desafio final",
        ordem: 2,
        from: 3,
        to: 4,
      },
    ],
    lessons: [
      { num: 35, titulo: "Interface e guias do PowerPoint", tipo: "lesson" },
      { num: 36, titulo: "Painel, formas, transições e animações", tipo: "lesson" },
      { num: 37, titulo: "SmartArt, Transformar e mídia", tipo: "lesson" },
      { num: 38, titulo: "Hiperlinks entre slides", tipo: "lesson" },
      { num: 39, titulo: "Desafio Final: PowerPoint", tipo: "boss" },
    ],
  },
  {
    slug: "workspace",
    trilhaId: "a1a1a1a1-0000-4000-8000-000000000007",
    nLessons: 5,
    remainder: 4,
    excludePratica: true,
    firstLessonNum: 40,
    newIdPattern: "00000000057%",
    reservaNum: 904,
    modules: [
      {
        id: "a2a2a2a2-0000-4000-8000-000000000018",
        titulo: "1. Conhecendo o Workspace",
        subtitulo: "Keep, Forms e visão geral",
        ordem: 0,
        from: 0,
        to: 1,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000019",
        titulo: "2. Drive e Docs",
        subtitulo: "Nuvem, Docs e Planilhas",
        ordem: 1,
        from: 2,
        to: 2,
      },
      {
        id: "a2a2a2a2-0000-4000-8000-000000000020",
        titulo: "3. Apresentações e Meet",
        subtitulo: "Slides, Meet e desafio final",
        ordem: 2,
        from: 3,
        to: 4,
      },
    ],
    lessons: [
      { num: 40, titulo: "Google Workspace e Google Keep", tipo: "lesson" },
      { num: 41, titulo: "Forms, Drive e Docs", tipo: "lesson" },
      { num: null, newNum: 570, titulo: "Planilhas, Docs e histórico", tipo: "lesson" },
      { num: 42, titulo: "Apresentações e Google Meet", tipo: "lesson" },
      { num: 43, titulo: "Desafio Final: Workspace", tipo: "boss" },
    ],
  },
];

function lessonIds(t) {
  return t.lessons.map((l) => {
    const n = l.num ?? l.newNum;
    return { licaoId: lid(n), quizId: qid(n), ...l, n };
  });
}

const lines = [];
const L = (s = "") => lines.push(s);

L("-- Reorganiza 6 trilhas Fase 1 (exceto word): lições ativas com exatamente 5 questões.");
L("-- Não apaga questões; reatribui quiz_id/ordem. Simuladores Prática Simulador% intactos.");
L("-- Remainders → lições inativas 'Reserva (reorg 5q)' (Arena/Duelo via trilha_slug).");
L("-- Windows: pratica_windows da lição Prática Menu/Desktop ficam inativas (não entram no 5q).");
L("");
L("BEGIN;");
L("");

for (const t of TRAILS) {
  const planned = lessonIds(t);
  L(`-- ========== ${t.slug.toUpperCase()} → ${t.nLessons}×5 (+${t.remainder} reserva) ==========`);
  L("");

  for (const m of t.modules) {
    L(`UPDATE modulos SET`);
    L(`  titulo = '${esc(m.titulo)}',`);
    L(`  subtitulo = '${esc(m.subtitulo)}',`);
    L(`  ordem = ${m.ordem}`);
    L(`WHERE id = '${m.id}' AND trilha_id = '${t.trilhaId}';`);
    L("");
  }

  L(`CREATE TEMP TABLE ${t.slug}_q_order ON COMMIT DROP AS`);
  L(`SELECT qs.id AS questao_id,`);
  L(`  (row_number() OVER (ORDER BY m.ordem, l.ordem, qs.ordem, qs.tipo::text) - 1) AS rn`);
  L(`FROM questoes qs`);
  L(`JOIN quizzes qz ON qz.id = qs.quiz_id`);
  L(`JOIN licoes l ON l.id = qz.licao_id AND l.ativo = true`);
  L(`JOIN modulos m ON m.id = l.modulo_id`);
  L(`JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = '${t.slug}'`);
  L(`WHERE qs.trilha_slug = '${t.slug}'`);
  if (t.excludePratica) L(`  AND qs.tipo::text <> 'pratica_windows'`);
  L(`;`);
  L("");

  L(`CREATE TEMP TABLE ${t.slug}_lesson_plan (`);
  L(`  idx int PRIMARY KEY,`);
  L(`  licao_id uuid NOT NULL,`);
  L(`  quiz_id uuid NOT NULL,`);
  L(`  modulo_id uuid NOT NULL,`);
  L(`  titulo text NOT NULL,`);
  L(`  tipo licao_tipo NOT NULL,`);
  L(`  ordem int NOT NULL,`);
  L(`  xp_base int NOT NULL,`);
  L(`  tempo_estimado_min int NOT NULL`);
  L(`) ON COMMIT DROP;`);
  L("");

  L(`INSERT INTO ${t.slug}_lesson_plan (idx, licao_id, quiz_id, modulo_id, titulo, tipo, ordem, xp_base, tempo_estimado_min) VALUES`);
  const valueRows = planned.map((p, idx) => {
    const mod = t.modules.find((m) => idx >= m.from && idx <= m.to);
    const ordemInMod = idx - mod.from;
    const xp = p.tipo === "boss" ? 40 : 20;
    const tempo = p.tipo === "boss" ? 8 : 5;
    return `  (${idx}, '${p.licaoId}', '${p.quizId}', '${mod.id}', '${esc(p.titulo)}', '${p.tipo}', ${ordemInMod}, ${xp}, ${tempo})`;
  });
  L(valueRows.join(",\n") + ";");
  L("");

  L(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)`);
  L(`SELECT licao_id, modulo_id, titulo, tipo, ordem, true, '📘'`);
  L(`FROM ${t.slug}_lesson_plan`);
  L(`ON CONFLICT (id) DO UPDATE SET`);
  L(`  modulo_id = EXCLUDED.modulo_id,`);
  L(`  titulo = EXCLUDED.titulo,`);
  L(`  tipo = EXCLUDED.tipo,`);
  L(`  ordem = EXCLUDED.ordem,`);
  L(`  ativo = true;`);
  L("");

  L(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)`);
  L(`SELECT quiz_id, licao_id, xp_base, tempo_estimado_min`);
  L(`FROM ${t.slug}_lesson_plan`);
  L(`ON CONFLICT (id) DO UPDATE SET`);
  L(`  licao_id = EXCLUDED.licao_id,`);
  L(`  xp_base = EXCLUDED.xp_base,`);
  L(`  tempo_estimado_min = EXCLUDED.tempo_estimado_min;`);
  L("");

  // Reserva for remainder
  if (t.remainder > 0 && t.reservaNum != null) {
    const rLid = lid(t.reservaNum);
    const rQid = qid(t.reservaNum);
    const firstMod = t.modules[0].id;
    L(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao)`);
    L(`VALUES ('${rLid}', '${firstMod}', 'Reserva (reorg 5q)', 'lesson'::licao_tipo, 99, false, '📦')`);
    L(`ON CONFLICT (id) DO UPDATE SET`);
    L(`  modulo_id = EXCLUDED.modulo_id,`);
    L(`  titulo = EXCLUDED.titulo,`);
    L(`  ordem = 99,`);
    L(`  ativo = false;`);
    L(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)`);
    L(`VALUES ('${rQid}', '${rLid}', 0, 1)`);
    L(`ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id;`);
    L("");
  }

  L(`-- Reatribui questões: fatias de 5; resto → reserva`);
  L(`UPDATE questoes qs`);
  L(`SET`);
  L(`  quiz_id = CASE`);
  L(`    WHEN o.rn < ${t.nLessons * 5} THEN p.quiz_id`);
  if (t.remainder > 0 && t.reservaNum != null) {
    L(`    ELSE '${qid(t.reservaNum)}'::uuid`);
  } else {
    L(`    ELSE qs.quiz_id`);
  }
  L(`  END,`);
  L(`  ordem = CASE`);
  L(`    WHEN o.rn < ${t.nLessons * 5} THEN (o.rn % 5)`);
  L(`    ELSE (o.rn - ${t.nLessons * 5})`);
  L(`  END`);
  L(`FROM ${t.slug}_q_order o`);
  L(`LEFT JOIN ${t.slug}_lesson_plan p ON p.idx = (o.rn / 5) AND o.rn < ${t.nLessons * 5}`);
  L(`WHERE qs.id = o.questao_id;`);
  L("");

  // Windows: deactivate practice lesson
  if (t.slug === "windows") {
    L(`UPDATE licoes SET ativo = false`);
    L(`WHERE id = 'a3a3a3a3-0000-4000-8000-000000000044';`);
    L("");
  }

  // Progress for new lessons
  if (t.newIdPattern) {
    L(`INSERT INTO progresso_licao (profile_id, licao_id, status)`);
    L(`SELECT DISTINCT pl.profile_id, l.id, 'locked'::licao_status`);
    L(`FROM progresso_licao pl`);
    L(`JOIN licoes old_l ON old_l.id = pl.licao_id`);
    L(`JOIN modulos old_m ON old_m.id = old_l.modulo_id`);
    L(`JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = '${t.slug}'`);
    L(`CROSS JOIN licoes l`);
    L(`JOIN modulos m ON m.id = l.modulo_id AND m.trilha_id = tr.id`);
    L(`WHERE l.ativo = true`);
    L(`  AND l.id::text LIKE 'a3a3a3a3-0000-4000-8000-${t.newIdPattern}'`);
    L(`ON CONFLICT (profile_id, licao_id) DO NOTHING;`);
    L("");
  }

  L(`WITH farthest AS (`);
  L(`  SELECT DISTINCT ON (pl.profile_id)`);
  L(`    pl.profile_id, m.ordem AS mo, l.ordem AS lo`);
  L(`  FROM progresso_licao pl`);
  L(`  JOIN licoes l ON l.id = pl.licao_id AND l.ativo = true`);
  L(`  JOIN modulos m ON m.id = l.modulo_id`);
  L(`  JOIN trilhas tr ON tr.id = m.trilha_id AND tr.slug = '${t.slug}'`);
  L(`  WHERE pl.status = 'completed'`);
  L(`  ORDER BY pl.profile_id, m.ordem DESC, l.ordem DESC`);
  L(`),`);
  L(`next_lesson AS (`);
  L(`  SELECT DISTINCT ON (f.profile_id) f.profile_id, l.id AS next_id`);
  L(`  FROM farthest f`);
  L(`  JOIN modulos m ON m.trilha_id = '${t.trilhaId}'`);
  L(`  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true`);
  L(`  WHERE (m.ordem > f.mo) OR (m.ordem = f.mo AND l.ordem > f.lo)`);
  L(`  ORDER BY f.profile_id, m.ordem, l.ordem`);
  L(`)`);
  L(`INSERT INTO progresso_licao (profile_id, licao_id, status)`);
  L(`SELECT profile_id, next_id, 'available'::licao_status FROM next_lesson`);
  L(`ON CONFLICT (profile_id, licao_id)`);
  L(`DO UPDATE SET status = 'available', updated_at = now()`);
  L(`WHERE progresso_licao.status = 'locked';`);
  L("");

  L(`-- Preserva 1ª lição disponível para quem já tem progresso na trilha`);
  L(`INSERT INTO progresso_licao (profile_id, licao_id, status)`);
  L(`SELECT DISTINCT pl.profile_id, '${lid(t.firstLessonNum)}'::uuid, 'available'::licao_status`);
  L(`FROM progresso_licao pl`);
  L(`JOIN licoes old_l ON old_l.id = pl.licao_id`);
  L(`JOIN modulos old_m ON old_m.id = old_l.modulo_id`);
  L(`JOIN trilhas tr ON tr.id = old_m.trilha_id AND tr.slug = '${t.slug}'`);
  L(`ON CONFLICT (profile_id, licao_id)`);
  L(`DO UPDATE SET status = CASE`);
  L(`  WHEN progresso_licao.status = 'locked' THEN 'available'::licao_status`);
  L(`  ELSE progresso_licao.status`);
  L(`END, updated_at = now();`);
  L("");

  L(`UPDATE licoes SET ativo = false`);
  L(`WHERE titulo ILIKE 'Prática Simulador%'`);
  L(`  AND modulo_id IN (SELECT id FROM modulos WHERE trilha_id = '${t.trilhaId}');`);
  L("");
}

L("COMMIT;");

const out =
  "c:/Users/leandro/Documents/jogo infowayduolingo/supabase/migrations/20260723_reorg_fase1_licoes_5q.sql";
fs.writeFileSync(out, lines.join("\n"), "utf8");
console.log("Wrote", out, `(${lines.length} lines)`);
for (const t of TRAILS) {
  console.log(
    `${t.slug}: ${t.nLessons} lessons × 5 = ${t.nLessons * 5} Q, remainder ${t.remainder}`
  );
}
