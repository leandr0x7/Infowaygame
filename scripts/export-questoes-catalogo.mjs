/**
 * Exporta catálogo markdown de questões/alternativas a partir de seed_conteudo.sql
 * Uso: node scripts/export-questoes-catalogo.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const seedPath = path.join(root, "supabase", "seed_conteudo.sql");
const outPath = path.join(root, "docs", "CATALOGO_QUESTOES_TRILHAS.md");
const sql = fs.readFileSync(seedPath, "utf8");

/** Scan a VALUES/tuple list starting after the word VALUES or (VALUES */
function skipNoise(text, i) {
  while (i < text.length) {
    if (/\s/.test(text[i])) {
      i++;
      continue;
    }
    if (text.startsWith("--", i)) {
      while (i < text.length && text[i] !== "\n") i++;
      continue;
    }
    if (text.startsWith("/*", i)) {
      i += 2;
      while (i < text.length && !text.startsWith("*/", i)) i++;
      i += 2;
      continue;
    }
    break;
  }
  return i;
}

function parseTupleList(text, startIdx) {
  const rows = [];
  let i = startIdx;
  while (i < text.length) {
    i = skipNoise(text, i);
    while (i < text.length && text[i] === ",") {
      i = skipNoise(text, i + 1);
    }
    if (text[i] !== "(") break;
    i++; // open paren
    const fields = [];
    while (i < text.length && text[i] !== ")") {
      while (i < text.length && /\s|,/.test(text[i])) i++;
      if (text[i] === ")") break;
      if (text[i] === "'") {
        i++;
        let str = "";
        while (i < text.length) {
          if (text[i] === "'" && text[i + 1] === "'") {
            str += "'";
            i += 2;
          } else if (text[i] === "'") {
            i++;
            break;
          } else {
            str += text[i++];
          }
        }
        fields.push(str);
      } else if (text.startsWith("NULL", i) || text.startsWith("null", i)) {
        fields.push(null);
        i += 4;
      } else if (text.startsWith("true", i)) {
        fields.push(true);
        i += 4;
      } else if (text.startsWith("false", i)) {
        fields.push(false);
        i += 5;
      } else if (/[0-9-]/.test(text[i])) {
        let n = "";
        while (i < text.length && /[0-9.eE+-]/.test(text[i])) n += text[i++];
        // strip ::type cast if attached somehow
        fields.push(Number(n));
      } else if (/[a-zA-Z_]/.test(text[i])) {
        let id = "";
        while (i < text.length && /[a-zA-Z0-9_]/.test(text[i])) id += text[i++];
        // skip ::uuid etc
        if (text.startsWith("::", i)) {
          i += 2;
          while (i < text.length && /[a-zA-Z0-9_]/.test(text[i])) i++;
        }
        fields.push(id === "true" ? true : id === "false" ? false : id);
      } else {
        i++;
      }
      // skip ::casts after literals
      if (text.startsWith("::", i)) {
        i += 2;
        while (i < text.length && /[a-zA-Z0-9_]/.test(text[i])) i++;
      }
    }
    if (text[i] === ")") i++;
    if (fields.length) rows.push(fields);
  }
  return { rows, end: i };
}

function extractDirectInserts(table) {
  const out = [];
  const re = new RegExp(
    String.raw`INSERT INTO ${table}\s*\(([^)]+)\)\s*VALUES`,
    "gi"
  );
  let m;
  while ((m = re.exec(sql))) {
    const cols = m[1].split(",").map((c) => c.trim());
    const { rows } = parseTupleList(sql, m.index + m[0].length);
    for (const r of rows) {
      const obj = {};
      cols.forEach((c, i) => {
        obj[c] = r[i];
      });
      out.push(obj);
    }
  }
  return out;
}

/** alternativas usam SELECT FROM (VALUES ...) AS v(...) */
function extractAlternativas() {
  const out = [];
  const re =
    /INSERT INTO alternativas\s*\([^)]+\)\s*SELECT[\s\S]*?FROM\s*\(VALUES([\s\S]*?)\)\s*AS\s*v\s*\(/gi;
  let m;
  while ((m = re.exec(sql))) {
    const valuesStart = m.index + m[0].length - m[1].length - ") AS v (".length;
    // find start of first "(" after VALUES
    const valuesWord = sql.indexOf("VALUES", m.index);
    const firstParen = sql.indexOf("(", valuesWord + 6);
    const { rows } = parseTupleList(sql, firstParen);
    for (const r of rows) {
      // strip ::uuid from id if parser left pieces
      let qid = r[0];
      if (typeof qid === "string") qid = qid.replace(/::uuid$/i, "");
      out.push({
        questao_id: qid,
        texto: r[1],
        correta: r[2] === true || r[2] === "true",
        ordem: Number(r[3] ?? 0),
      });
    }
  }
  return out;
}

const trilhas = extractDirectInserts("trilhas").filter(
  (t) => t.ativo !== false && t.slug !== "informatica-basica"
);
const modulos = extractDirectInserts("modulos");
const licoes = extractDirectInserts("licoes");
const quizzes = extractDirectInserts("quizzes");
const questoes = extractDirectInserts("questoes");
const alternativas = extractAlternativas();

console.log({
  trilhas: trilhas.length,
  modulos: modulos.length,
  licoes: licoes.length,
  quizzes: quizzes.length,
  questoes: questoes.length,
  alternativas: alternativas.length,
});

const moduloById = Object.fromEntries(modulos.map((m) => [m.id, m]));
const licaoById = Object.fromEntries(licoes.map((l) => [l.id, l]));
const quizById = Object.fromEntries(quizzes.map((q) => [q.id, q]));
const trilhaById = Object.fromEntries(trilhas.map((t) => [t.id, t]));

const altsByQuestao = {};
for (const a of alternativas) {
  const qid = String(a.questao_id);
  if (!altsByQuestao[qid]) altsByQuestao[qid] = [];
  altsByQuestao[qid].push({
    ordem: Number(a.ordem ?? 0),
    texto: a.texto ?? "",
    correta: Boolean(a.correta),
  });
}
for (const id of Object.keys(altsByQuestao)) {
  altsByQuestao[id].sort((a, b) => a.ordem - b.ordem);
}

const slugAlias = {
  "windows-11": "windows",
  "seguranca-digital": "seguranca_informacao",
};

function enrich(q) {
  const quiz = quizById[q.quiz_id];
  const licao = quiz ? licaoById[quiz.licao_id] : null;
  const modulo = licao ? moduloById[licao.modulo_id] : null;
  const trilha = modulo ? trilhaById[modulo.trilha_id] : null;
  let slug = q.trilha_slug || trilha?.slug || null;
  if (slug && slugAlias[slug]) slug = slugAlias[slug];
  return {
    ...q,
    slug,
    trilhaNome: trilha?.nome ?? slug,
    moduloTitulo: modulo?.titulo ?? "(sem módulo)",
    moduloOrdem: Number(modulo?.ordem ?? 999),
    licaoTitulo: licao?.titulo ?? "(sem lição)",
    licaoOrdem: Number(licao?.ordem ?? 999),
    questaoOrdem: Number(q.ordem ?? 0),
    alternativas: altsByQuestao[q.id] ?? [],
  };
}

const enriched = questoes.map(enrich).filter((q) => q.slug);

const orderSlugs = [
  "ipd",
  "windows",
  "seguranca_informacao",
  "word",
  "excel",
  "powerpoint",
  "workspace",
  "informatica_avancada",
];

const bySlug = {};
for (const q of enriched) {
  if (!bySlug[q.slug]) bySlug[q.slug] = [];
  bySlug[q.slug].push(q);
}
for (const s of Object.keys(bySlug)) {
  bySlug[s].sort(
    (a, b) =>
      a.moduloOrdem - b.moduloOrdem ||
      a.licaoOrdem - b.licaoOrdem ||
      a.questaoOrdem - b.questaoOrdem
  );
}

const nomeTrilha = {
  ipd: "Introdução ao Processamento de Dados (IPD)",
  windows: "Windows 11",
  seguranca_informacao: "Segurança Digital",
  word: "Microsoft Word",
  excel: "Microsoft Excel",
  powerpoint: "Microsoft PowerPoint",
  workspace: "Google Workspace",
  informatica_avancada: "Informática Avançada",
};

function esc(s) {
  return String(s ?? "").replace(/\r\n/g, "\n");
}

const lines = [];
const today = new Date().toISOString().slice(0, 10);
lines.push(`# Catálogo de questões e alternativas — Trilhas InfoPlay`);
lines.push("");
lines.push(
  `Gerado em **${today}** a partir de \`supabase/seed_conteudo.sql\` (estrutura: trilha → módulo → lição → questão → alternativas).`
);
lines.push("");
lines.push(
  `> **Legenda:** ✅ = alternativa correta. Tipos: \`multipla_escolha\`, \`verdadeiro_falso\`, \`complete_lacuna\`, \`ordenacao_blocos\`, \`pratica_windows\`.`
);
lines.push("");
lines.push(`## Resumo`);
lines.push("");
lines.push(`| Trilha | Questões | Alternativas |`);
lines.push(`|--------|----------|--------------|`);

let totalQ = 0;
let totalA = 0;
const slugs = [...new Set([...orderSlugs, ...Object.keys(bySlug)])];
for (const slug of slugs) {
  const qs = bySlug[slug] || [];
  if (!qs.length) continue;
  const alts = qs.reduce((n, q) => n + q.alternativas.length, 0);
  totalQ += qs.length;
  totalA += alts;
  lines.push(`| ${nomeTrilha[slug] || slug} | ${qs.length} | ${alts} |`);
}
lines.push(`| **Total** | **${totalQ}** | **${totalA}** |`);
lines.push("");

for (const slug of slugs) {
  const qs = bySlug[slug] || [];
  if (!qs.length) continue;
  lines.push(`---`);
  lines.push("");
  lines.push(`## ${nomeTrilha[slug] || slug}`);
  lines.push("");
  lines.push(`*Slug:* \`${slug}\` · *${qs.length} questões*`);
  lines.push("");

  let currentMod = null;
  let currentLic = null;
  let n = 0;
  for (const q of qs) {
    if (q.moduloTitulo !== currentMod) {
      currentMod = q.moduloTitulo;
      currentLic = null;
      lines.push(`### Módulo: ${currentMod}`);
      lines.push("");
    }
    if (q.licaoTitulo !== currentLic) {
      currentLic = q.licaoTitulo;
      lines.push(`#### Lição: ${currentLic}`);
      lines.push("");
    }
    n++;
    lines.push(`##### Q${n}. [${q.tipo}] (${q.dificuldade || "—"})`);
    lines.push("");
    lines.push(esc(q.enunciado));
    lines.push("");
    if (q.alternativas.length) {
      lines.push(`**Alternativas:**`);
      lines.push("");
      for (const a of q.alternativas) {
        lines.push(`- ${a.correta ? "✅ " : ""}${esc(a.texto)}`);
      }
      lines.push("");
    } else {
      lines.push(
        `*(sem alternativas no seed — típico de prática/simulador)*`
      );
      lines.push("");
    }
    if (q.explicacao) {
      lines.push(`**Explicação:** ${esc(q.explicacao)}`);
      lines.push("");
    }
  }
}

lines.push(`---`);
lines.push("");
lines.push(`## Observações`);
lines.push("");
lines.push(
  `1. Gerado do seed educacional. O Supabase remoto pode ter enunciados atualizados (ex.: práticas do Modo Computador).`
);
lines.push(
  `2. Em \`ordenacao_blocos\`, a ordem correta é a sequência das alternativas.`
);
lines.push(
  `3. Em \`complete_lacuna\`, a alternativa marcada ✅ é o texto esperado na lacuna.`
);
lines.push("");

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Wrote ${outPath} (${totalQ} questões, ${totalA} alternativas)`);
