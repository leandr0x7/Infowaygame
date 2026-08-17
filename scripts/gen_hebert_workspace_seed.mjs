/**
 * Seed Hebert Workspace — QUESTÕES GOOGLE WORKSPACE.pdf → trilha workspace
 * 8×5 = 40; UUIDs c9 questões / c8 alts (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const decisoes = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_workspace_decisoes.json"), "utf8"),
).rows;
const parsed = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_workspace_parsed_pages.json"), "utf8"),
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `c9c9c9c9-0000-4000-8000-${pad(n)}`;
const A = (n) => `d2d2d2d2-0000-4000-8000-${pad(n)}`;
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const TRILHA = "a1a1a1a1-0000-4000-8000-000000000007";
const MOD = "a2a2a2a2-0000-4000-8000-000000000700";
const LICAO_START = 730;
const SLUG = "workspace";

/** @type {Record<number, {ok:string, drop?:string, lacuna?:boolean, enunciado?:string, tipo?:string}>} */
const KEY = {
  2: { ok: "A", drop: "E" },
  3: { ok: "B", tipo: "verdadeiro_falso" }, // ERRADO
  4: {
    ok: "B",
    drop: "E",
    lacuna: true,
    enunciado:
      "No Google Workspace, o serviço de envio e recebimento de e-mail é o ______.",
  },
  5: { ok: "C", drop: "E" },
  6: { ok: "A", tipo: "verdadeiro_falso" }, // CERTO
  7: { ok: "C", drop: "E" },
  8: { ok: "B", drop: "E" },
  9: {
    ok: "A",
    drop: "E",
    lacuna: true,
    enunciado:
      "O serviço do Google Workspace para criar apresentações de slides é o ______.",
  },
  10: { ok: "E", drop: "D" }, // Forms ≠ vídeo — keep E
  11: { ok: "A", tipo: "verdadeiro_falso" },
  13: { ok: "C", drop: "E" },
  14: { ok: "B", tipo: "verdadeiro_falso" },
  15: { ok: "B", drop: "E" },
  16: {
    ok: "B",
    drop: "E",
    lacuna: true,
    enunciado:
      "No Google Drive, uma pasta serve principalmente para ______ arquivos.",
  },
  17: { ok: "B", tipo: "verdadeiro_falso" },
  18: { ok: "A", drop: "E" },
  19: { ok: "A", tipo: "verdadeiro_falso" },
  20: { ok: "B", drop: "E" },
  21: { ok: "A", tipo: "verdadeiro_falso" },
  23: {
    ok: "B",
    drop: "E",
    lacuna: true,
    enunciado:
      "No Gmail, a seção das mensagens recebidas chama-se ______.",
  },
  24: { ok: "A", drop: "E" },
  25: { ok: "A", drop: "E" },
  26: { ok: "A", drop: "E" },
  27: { ok: "A", drop: "E" },
  28: { ok: "C", drop: "E" },
  29: { ok: "C", drop: "E" },
  30: { ok: "C", drop: "E" },
  31: { ok: "A", drop: "E" }, // Certo
  32: { ok: "E", drop: "A" }, // Calendar — keep E
  33: { ok: "C", drop: "E" },
  34: { ok: "B", drop: "E" },
  35: { ok: "C", drop: "E" },
  36: { ok: "E", drop: "A" }, // Sheets — keep E
  37: { ok: "B", drop: "E" }, // Certo
  38: { ok: "B", drop: "E" },
  39: { ok: "C", drop: "E" },
  40: { ok: "B", drop: "E" }, // Certo
  41: { ok: "A", drop: "E" },
  42: { ok: "B", drop: "E" }, // Certo
  43: { ok: "B", drop: "E" }, // Errado
};

const EXPLAIN = {
  2: "Só entram serviços Google (Gmail, Drive, Docs, Sheets).",
  3: "ERRADO: o Drive também guarda PDF, imagens, Office etc.",
  4: "Gmail é o correio eletrônico do Workspace.",
  5: "Docs permite edição simultânea sem trocar versões por e-mail.",
  6: "CERTO: dá para compartilhar com níveis de permissão.",
  7: "Planilhas = Google Sheets.",
  8: "Videoconferência = Google Meet.",
  9: "Apresentações = Google Slides.",
  10: "Forms cria formulários; não edita vídeo — associação INCORRETA.",
  11: "CERTO: colaboração com permissões.",
  13: "Leitor/Visualizador vê sem editar.",
  14: "ERRADO: editor não tem, por padrão, o mesmo poder do proprietário sobre o compartilhamento.",
  15: "Para alterar o conteúdo, a permissão adequada é Editor.",
  16: "Pastas organizam arquivos no Drive.",
  17: "ERRADO: mover só muda a pasta; o arquivo continua o mesmo.",
  18: "A pesquisa do Drive localiza arquivos rapidamente.",
  19: "CERTO: dá para compartilhar com pessoas específicas.",
  20: "Arquivo interno: compartilhe só com autorizados.",
  21: "CERTO: o share é por arquivo/pasta, não de tudo automaticamente.",
  23: "Mensagens recebidas ficam na Caixa de entrada.",
  24: "Responder envia a resposta ao remetente.",
  25: "Anexar inclui arquivos na mensagem (respeitando limites).",
  26: "Arquivar tira a mensagem da Caixa de entrada (ainda pesquisável).",
  27: "A pesquisa encontra mensagens por critérios.",
  28: "Não enviadas ficam em Rascunhos.",
  29: "Cco/Bcc oculta o destinatário dos demais.",
  30: "Calendar gerencia eventos e agendas.",
  31: "Eventos podem ter data, horário e participantes.",
  32: "Agendar compromisso → Google Calendar.",
  33: "Reunião virtual costuma ser Calendar + Meet.",
  34: "Forms = formulários e questionários.",
  35: "Pesquisa de satisfação → Forms.",
  36: "Respostas em tabela → Google Sheets.",
  37: "Forms e Sheets trabalham juntos na coleta/análise.",
  38: "Múltipla escolha: o respondente escolhe uma opção.",
  39: "Admin Console centraliza usuários e serviços da org.",
  40: "O administrador pode aplicar políticas nos serviços.",
  41: "Antes de redistribuir, confira permissões e autorizados.",
  42: "É possível dar editor a um e só visualização a outro.",
  43: "ERRADO: colaboração na nuvem ainda exige controle de permissões.",
};

function cleanText(t) {
  return String(t)
    .replace(/^QUESTÃO\s+\d+\s*/i, "")
    .replace(/^Julgue o item:\s*/i, "")
    .replace(/\s+-\s+/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function pickAlts(page, meta, formato) {
  const src = parsed[String(page)];
  if (!src) throw new Error(`missing page ${page}`);
  if (formato === "verdadeiro_falso") {
    const raw = (src.alts[0] || {}).text || "";
    const isCertoErrado = /CERTO|ERRADO|Certo|Errado/i.test(raw);
    if (isCertoErrado && src.alts.length <= 2) {
      const v = meta.ok === "A";
      return [
        { texto: "Verdadeiro", correta: v, ordem: 0 },
        { texto: "Falso", correta: !v, ordem: 1 },
      ];
    }
  }
  let alts = src.alts.filter((a) => a.letter !== (meta.drop || ""));
  if (alts.length > 4) {
    const correct = alts.find((a) => a.letter === meta.ok);
    const wrongs = alts.filter((a) => a.letter !== meta.ok).slice(0, 3);
    alts = [correct, ...wrongs];
  }
  return alts.map((a, i) => ({
    texto: cleanText(a.text).replace(/\s+/g, " "),
    correta: a.letter === meta.ok,
    ordem: i,
  }));
}

const selected = decisoes.filter(
  (r) => (r.decisao === "nova" || r.decisao === "variante") && KEY[r.pagina],
);

const ORDER = [
  // L0 — mapa do Workspace
  2, 4, 5, 7, 8,
  // L1 — Drive e colaboração
  3, 6, 9, 10, 11,
  // L2 — permissões
  13, 14, 15, 20, 21,
  // L3 — pastas, busca, share
  16, 17, 18, 19, 42,
  // L4 — Gmail base
  23, 24, 25, 26, 27,
  // L5 — Gmail avançado + Calendar
  28, 29, 30, 31, 32,
  // L6 — Meet + Forms
  33, 34, 35, 36, 37,
  // L7 — Forms tipo + Admin + segurança
  38, 39, 40, 41, 43,
];

const selectedPages = new Set(selected.map((s) => s.pagina));
const ordered = [];
for (const p of ORDER) {
  if (selectedPages.has(p) && !ordered.includes(p)) ordered.push(p);
}
for (const s of selected) {
  if (!ordered.includes(s.pagina)) ordered.push(s.pagina);
}
while (ordered.length % 5 !== 0) ordered.pop();
if (ordered.length !== 40) console.warn("expected 40 got", ordered.length);

const byPage = Object.fromEntries(selected.map((s) => [s.pagina, s]));

const LESSON_TITLES = [
  "Mapa dos apps do Workspace",
  "Drive, Slides e colaboração",
  "Permissões no Drive",
  "Pastas, busca e compartilhamento",
  "Gmail: caixa, responder e anexos",
  "Rascunhos, Cco e Calendar",
  "Meet, Forms e Sheets",
  "Admin e segurança na nuvem",
];

const chunks = [];
for (let i = 0; i < ordered.length; i += 5) chunks.push(ordered.slice(i, i + 5));

let qSeq = 1;
let aSeq = 1;
const lines = [];
const push = (...xs) => lines.push(...xs);
const report = { lessons: [], questions: [] };
const pageToQid = {};

push(`-- Seed Hebert: QUESTÕES GOOGLE WORKSPACE.pdf → trilha workspace
-- 8 lições × 5 = 40
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD}', '${TRILHA}', '4. Workspace na prática (Hebert)', 'Drive/permissões, Gmail, Calendar, Forms→Sheets e Admin', 3, '☁️')
ON CONFLICT (id) DO NOTHING;
`);

const licaoRows = [];
const quizRows = [];
for (let i = 0; i < chunks.length; i++) {
  const lid = LICAO_START + i;
  licaoRows.push(
    `  ('${LICAO(lid)}', '${MOD}', '${esc(LESSON_TITLES[i])}', 'lesson', ${i}, true, '☁️')`,
  );
  quizRows.push(`  ('${QUIZ(lid)}', '${LICAO(lid)}', 20, 6)`);
}
push(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES`);
push(licaoRows.join(",\n"));
push(`ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;
`);
push(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES`);
push(quizRows.join(",\n"));
push(`ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;
`);

const qRows = [];
const aRows = [];

for (let li = 0; li < chunks.length; li++) {
  const lid = LICAO_START + li;
  const quizId = QUIZ(lid);
  const lessonRep = { titulo: LESSON_TITLES[li], pages: chunks[li], qids: [] };

  chunks[li].forEach((page, ordem) => {
    const meta = KEY[page];
    const dec = byPage[page];
    let tipo = meta.tipo || dec.formato;
    if (meta.lacuna) tipo = "complete_lacuna";

    const enunciado = cleanText(meta.enunciado || parsed[String(page)].enunciado);
    const explicacao = EXPLAIN[page] || "Revise o conceito no Google Workspace.";
    const dif = tipo === "resposta_digitada" ? "basico" : dec.nivel || "basico";
    const qid = Q(qSeq);
    pageToQid[page] = { qid, qSeq, tipo, lesson: li };
    qSeq += 1;
    lessonRep.qids.push(qid);
    qRows.push(
      `  ('${qid}', '${quizId}', '${SLUG}', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '☁️', '${dif}')`,
    );
    const alts = pickAlts(page, meta, tipo);
    if (!alts.some((a) => a.correta)) throw new Error(`no correct alt page ${page}`);
    for (const alt of alts) {
      aRows.push(
        `  ('${A(aSeq++)}', '${qid}', '${esc(alt.texto)}', ${alt.correta}, ${alt.ordem})`,
      );
    }
    report.questions.push({
      page,
      qid,
      tipo,
      dif,
      conceito: dec.conceito,
      lesson: LESSON_TITLES[li],
      lessonIdx: li,
    });
  });
  report.lessons.push(lessonRep);
}

push(`INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES`);
push(qRows.join(",\n"));
push(`ON CONFLICT (id) DO NOTHING;
`);
push(`INSERT INTO alternativas (id, questao_id, texto, correta, ordem) VALUES`);
push(aRows.join(",\n"));
push(`ON CONFLICT (id) DO NOTHING;
`);
push(`COMMIT;
`);

const outSql = path.join(ROOT, "supabase/migrations/20260826_seed_hebert_workspace.sql");
fs.writeFileSync(outSql, lines.join("\n"));
fs.writeFileSync(
  path.join(ATIV, "_hebert_workspace_seed_report.json"),
  JSON.stringify(
    {
      migration: "supabase/migrations/20260826_seed_hebert_workspace.sql",
      total_questoes: report.questions.length,
      licoes: report.lessons.length,
      pageToQid,
      ...report,
    },
    null,
    2,
  ),
);

console.log(
  JSON.stringify(
    {
      questoes: report.questions.length,
      licoes: report.lessons.length,
      alts: aSeq - 1,
      tipos: report.questions.reduce((a, q) => {
        a[q.tipo] = (a[q.tipo] || 0) + 1;
        return a;
      }, {}),
      file: outSql,
    },
    null,
    2,
  ),
);
