const fs = require("fs");

const kept = JSON.parse(fs.readFileSync("atividades/_rayane_kept.json", "utf8"));
const iaIot = JSON.parse(fs.readFileSync("atividades/_rayane_ia_iot.json", "utf8"));

function norm(s) {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/["'`“”‘’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isIaIot(e) {
  const t = norm(e);
  return /\b(algoritmo|rede neural|aprendizado supervisionado|geladeira inteligente|aparelhos inteligentes|amazon, lg, samsung|iot|chatbot|deep learning|machine learning)\b/.test(
    t
  );
}

function isWordish(e) {
  const t = norm(e);
  return (
    /\b(documento|imagem|senha|inspecionar|propriedades do documento|ortografica|referencias cruzadas|marcas de formatacao|tecla tab|comparar documentos|paragrafo|word)\b/.test(
      t
    ) || e.includes("¶")
  );
}

const moved = [];
const final = [];
for (const q of kept) {
  if (q.cat === "OUTRO" && isIaIot(q.enunciado)) {
    moved.push({ ...q, cat: "IA_IOT" });
    continue;
  }
  if (q.cat === "OUTRO" && isWordish(q.enunciado)) {
    final.push({ ...q, cat: "WORD" });
    continue;
  }
  if (q.cat === "OUTRO" && /google/i.test(q.enunciado)) {
    final.push({ ...q, cat: "WORKSPACE" });
    continue;
  }
  final.push(q);
}

const allExcluded = [...iaIot, ...moved];

const fileText = fs.readFileSync(
  "C:/Users/leandro/.cursor/projects/c-Users-leandro-Documents-jogo-infowayduolingo/agent-tools/464a9bbd-ee46-4dd2-809e-1e945e470ee3.txt",
  "utf8"
);
let payload = fileText;
try {
  const wrapped = JSON.parse(fileText);
  if (wrapped && typeof wrapped.result === "string") payload = wrapped.result;
} catch {
  /* raw */
}
const start = payload.indexOf('[{"id"');
const end = payload.lastIndexOf("]");
if (start < 0 || end < 0) throw new Error("db array not found");
const db = JSON.parse(payload.slice(start, end + 1));
console.log("db rows", db.length);

const dbMap = new Map();
for (const row of db) {
  const k = norm(row.enunciado);
  if (!dbMap.has(k)) dbMap.set(k, []);
  dbMap.get(k).push({ id: row.id, trilha: row.trilha, enunciado: row.enunciado });
}

function findMatch(key) {
  if (dbMap.has(key)) return dbMap.get(key);
  const hits = [];
  for (const [dk, rows] of dbMap) {
    if (dk.includes(key) || key.includes(dk)) {
      const ratio = Math.min(dk.length, key.length) / Math.max(dk.length, key.length);
      if (ratio >= 0.55) hits.push(...rows.map((r) => ({ ...r, fuzzy: true, ratio })));
    }
  }
  return hits.length ? hits : null;
}

const collisions = [];
const usable = [];
for (const q of final) {
  const k = norm(q.enunciado);
  const hit = findMatch(k);
  if (hit) {
    collisions.push({
      n: q.n,
      cat: q.cat,
      enunciado: q.enunciado.slice(0, 100),
      hits: hit.map((h) => ({
        trilha: h.trilha,
        fuzzy: !!h.fuzzy,
        snip: h.enunciado.slice(0, 80),
      })),
    });
  } else {
    usable.push(q);
  }
}

const catCount = (arr) =>
  arr.reduce((a, q) => {
    a[q.cat] = (a[q.cat] || 0) + 1;
    return a;
  }, {});

const summary = {
  pdfTotalUniqueNums: 80,
  excludedIaIot: allExcluded.length,
  keptAfterExclude: final.length,
  collisionsWithTrails: collisions.length,
  usableWithoutDuplicate: usable.length,
  usableByCat: catCount(usable),
  keptByCat: catCount(final),
  collisions,
};

console.log(JSON.stringify(summary, null, 2));

fs.writeFileSync("atividades/_rayane_usable.json", JSON.stringify(usable, null, 2));
fs.writeFileSync("atividades/_rayane_collisions.json", JSON.stringify(collisions, null, 2));
fs.writeFileSync(
  "atividades/rayane-ia-iot-reservado.md",
  [
    "# IA / IoT reservados (Informática Kids)",
    "",
    "Extraídos de `QUESTÕES para o jogo rayane.pdf` — **não importar** nas trilhas por enquanto.",
    "",
    `Total reservado: **${allExcluded.length}**`,
    "",
    ...allExcluded.map((q) => `- **Q${q.n}** (${q.cat}): ${q.enunciado}`),
    "",
  ].join("\n")
);

fs.writeFileSync("atividades/_rayane_summary.json", JSON.stringify(summary, null, 2));
