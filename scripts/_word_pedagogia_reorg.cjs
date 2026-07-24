/**
 * Word pedagogia: espalha variantes ≥3 lições, títulos amplos,
 * converte ordenações fracas, piloto resposta_digitada.
 *
 * Uso: node scripts/_word_pedagogia_reorg.mjs
 * Lê dump MCP em agent-tools ou atividades/_word_active_dump_raw.txt
 */
const fs = require("fs");
const path = require("path");

const DUMP =
  process.env.WORD_DUMP ||
  "C:/Users/leandro/.cursor/projects/c-Users-leandro-Documents-jogo-infowayduolingo/agent-tools/15a0504b-e65d-43d2-ad4c-005c10edb344.txt";

function loadRows() {
  const raw = fs.readFileSync(DUMP, "utf8");
  let payload = raw;
  try {
    const w = JSON.parse(raw);
    if (typeof w.result === "string") payload = w.result;
  } catch {
    /* raw */
  }
  const start = payload.indexOf('[{"json_agg"');
  const alt = payload.indexOf("[{");
  const idx = start >= 0 ? start : alt;
  const end = payload.lastIndexOf("]");
  const parsed = JSON.parse(payload.slice(idx, end + 1));
  if (parsed[0]?.json_agg) return parsed[0].json_agg;
  return parsed;
}

/** Ordenações sem passo causal real → converter */
const BAD_ORD_RE =
  /Ordene (os pares|ambientes|a ideia|o conceito|o significado|exemplos|as teclas)|Ordene: (programa|ação)/i;

/** Lacunas básicas curtas → resposta_digitada */
const DIGITAR_IDS = new Set([
  "e8e8e8e8-0000-4000-8000-000000200062", // Writer
  "e8e8e8e8-0000-4000-8000-000000200172", // Ctrl+B
  "e8e8e8e8-0000-4000-8000-000000200182", // Ctrl+B again
  "e8e8e8e8-0000-4000-8000-000000200472", // .docx
  "e8e8e8e8-0000-4000-8000-000000200132", // Página Inicial
  "e8e8e8e8-0000-4000-8000-000000200212", // colunas
  "e8e8e8e8-0000-4000-8000-000000200402", // Tab
  "c7c7c7c7-0000-4000-8000-000000000007", // zoom
  "e8e8e8e8-0000-4000-8000-000000200452", // Word
  "e8e8e8e8-0000-4000-8000-000000200122", // Design
  "e8e8e8e8-0000-4000-8000-000000200232", // fundo
  "e8e8e8e8-0000-4000-8000-000000200482", // ortográfica
]);

const BROAD_TITLES = [
  // mod 0 — 10
  "Conhecendo o Word",
  "Interface e visualização",
  "Documentos e arquivos",
  "Formatação de texto I",
  "Formatação de texto II",
  "Estilos e atalhos I",
  "Estilos e atalhos II",
  "Parágrafo e tipografia I",
  "Parágrafo e tipografia II",
  "Revisão rápida — módulo 1",
  // mod 1 — 10
  "Página e layout I",
  "Página e layout II",
  "Estrutura do documento I",
  "Estrutura do documento II",
  "Elementos visuais I",
  "Elementos visuais II",
  "Tabelas e dados",
  "Modelos e padrões",
  "Ferramentas de edição",
  "Revisão rápida — módulo 2",
  // mod 2 — 9
  "Revisão e segurança I",
  "Revisão e segurança II",
  "Referências e navegação I",
  "Referências e navegação II",
  "Colaboração no documento",
  "Verificação e proteção",
  "Campos e atualização",
  "Consolidação",
  "Desafio Final: Word e ABNT",
];

function conceptKey(id) {
  if (!String(id).startsWith("e8e8e8e8")) return null;
  const n = parseInt(String(id).slice(-6), 10);
  if (Number.isNaN(n)) return null;
  const form = n % 10;
  if (form < 1 || form > 3) return null;
  return Math.floor(n / 10);
}

function formRank(tipo) {
  if (tipo === "multipla_escolha" || tipo === "verdadeiro_falso") return 0;
  if (tipo === "complete_lacuna" || tipo === "resposta_digitada") return 1;
  if (tipo === "ordenacao_blocos") return 2;
  return 1;
}

const rows = loadRows();
console.log("rows", rows.length);

const lessonMeta = [];
const seen = new Set();
for (const r of rows) {
  if (seen.has(r.quiz_id)) continue;
  seen.add(r.quiz_id);
  lessonMeta.push({
    quiz_id: r.quiz_id,
    licao_id: r.licao_id,
    mod_ordem: r.mod_ordem,
    lic_ordem: r.lic_ordem,
    titulo: r.licao,
  });
}
lessonMeta.sort((a, b) => a.mod_ordem - b.mod_ordem || a.lic_ordem - b.lic_ordem);
console.log("lessons", lessonMeta.length);

const clusters = new Map();
const singles = [];
for (const r of rows) {
  const ck = conceptKey(r.questao_id);
  if (ck == null) {
    singles.push(r);
    continue;
  }
  if (!clusters.has(ck)) clusters.set(ck, []);
  clusters.get(ck).push(r);
}

// sort forms inside cluster
for (const [, list] of clusters) {
  list.sort((a, b) => formRank(a.tipo) - formRank(b.tipo));
}

const slots = lessonMeta.map(() => []);
const placedLesson = new Map(); // questao_id -> lesson idx

function tryPlace(q, minIdx) {
  for (let i = Math.max(0, minIdx); i < slots.length; i++) {
    if (slots[i].length < 5) {
      slots[i].push(q);
      placedLesson.set(q.questao_id, i);
      return i;
    }
  }
  for (let i = 0; i < slots.length; i++) {
    if (slots[i].length < 5) {
      slots[i].push(q);
      placedLesson.set(q.questao_id, i);
      return i;
    }
  }
  throw new Error("no slot for " + q.questao_id);
}

// Place clustered variants with spacing ≥ 3
const clusterList = [...clusters.entries()].sort((a, b) => a[0] - b[0]);
for (const [, forms] of clusterList) {
  let last = -3;
  for (const f of forms) {
    const idx = tryPlace(f, last + 3);
    last = idx;
  }
}

// Fill singles round-robin into remaining capacity
singles.sort(
  (a, b) =>
    a.mod_ordem - b.mod_ordem ||
    a.lic_ordem - b.lic_ordem ||
    a.q_ordem - b.q_ordem
);
for (const q of singles) {
  tryPlace(q, 0);
}

// Verify
const counts = slots.map((s) => s.length);
console.log(
  "slot counts",
  counts.join(","),
  "total",
  counts.reduce((a, b) => a + b, 0)
);
if (counts.some((c) => c !== 5)) {
  console.error("FAIL: not all lessons have 5");
  process.exit(1);
}

// Check spacing within clusters
let spacingOk = 0;
let spacingBad = 0;
for (const [, forms] of clusterList) {
  const idxs = forms
    .map((f) => placedLesson.get(f.questao_id))
    .sort((a, b) => a - b);
  let ok = true;
  for (let i = 1; i < idxs.length; i++) {
    if (idxs[i] - idxs[i - 1] < 3) ok = false;
  }
  if (ok) spacingOk++;
  else spacingBad++;
}
console.log("clusters spacing ok/bad", spacingOk, spacingBad);

const sql = [];
sql.push("-- Word pedagogia: redistribuir + títulos + qualidade");
sql.push("BEGIN;");

// Rename lessons
lessonMeta.forEach((l, i) => {
  const title = BROAD_TITLES[i] || `Lição Word ${i + 1}`;
  sql.push(
    `UPDATE licoes SET titulo = ${pgStr(title)} WHERE id = '${l.licao_id}';`
  );
});

// Reassign quiz_id + ordem
slots.forEach((qs, li) => {
  const quizId = lessonMeta[li].quiz_id;
  qs.forEach((q, oi) => {
    sql.push(
      `UPDATE questoes SET quiz_id = '${quizId}', ordem = ${oi} WHERE id = '${q.questao_id}';`
    );
  });
});

// Convert bad ordenacoes → resposta_digitada (gabarito = join of ordered alts kept as single? keep first correct alt text via subquery)
const badOrds = rows.filter(
  (r) => r.tipo === "ordenacao_blocos" && BAD_ORD_RE.test(r.enunciado)
);
console.log("bad ordenacoes", badOrds.length);
for (const q of badOrds) {
  sql.push(`-- convert bad ordenacao ${q.questao_id}`);
  sql.push(`UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = '${q.questao_id}';`);
  // Collapse alts: keep texts as acceptable gabaritos (all correta), student types one piece — better keep joined
  sql.push(`DELETE FROM alternativas WHERE questao_id = '${q.questao_id}';`);
  sql.push(`INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    '${q.questao_id}',
    CASE
      WHEN '${q.enunciado.replace(/'/g, "''")}' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN '${q.enunciado.replace(/'/g, "''")}' ILIKE '%LibreOffice%' OR '${q.enunciado.replace(/'/g, "''")}' ILIKE '%pares%' THEN 'Writer'
      WHEN '${q.enunciado.replace(/'/g, "''")}' ILIKE '%extensão%' OR '${q.enunciado.replace(/'/g, "''")}' ILIKE '%programa%' THEN '.docx'
      WHEN '${q.enunciado.replace(/'/g, "''")}' ILIKE '%ambientes%' THEN 'escritório'
      WHEN '${q.enunciado.replace(/'/g, "''")}' ILIKE '%ideia%' OR '${q.enunciado.replace(/'/g, "''")}' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );`);
}

// Piloto resposta_digitada for selected lacunas
for (const id of DIGITAR_IDS) {
  const q = rows.find((r) => r.questao_id === id);
  if (!q) continue;
  if (q.tipo === "ordenacao_blocos") continue; // handled above if bad
  sql.push(`UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = '${id}' AND tipo IN ('complete_lacuna', 'resposta_digitada');`);
  // Keep only correta alts
  sql.push(
    `DELETE FROM alternativas WHERE questao_id = '${id}' AND correta = false;`
  );
}

// Strengthen a few weak MC distractors (known affirmational)
const DISTRACTOR_FIXES = [
  {
    id: "e8e8e8e8-0000-4000-8000-000000200061",
    // LibreWriter true statement style — ensure false options exist via update if needed
    note: "skip if already 4 opts",
  },
];

// Distractor rewrites: fetch not needed — hardcode UPDATE for specific wrong alts
sql.push(`
-- Distratores mais controversos (amostra Word)
UPDATE alternativas SET texto = 'Apenas cria slides e animações, como o PowerPoint'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 1;

UPDATE alternativas SET texto = 'Serve só para editar planilhas e gráficos financeiros'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 2;

UPDATE alternativas SET texto = 'É um antivírus que protege arquivos .docx'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 3;

UPDATE alternativas SET texto = 'Ctrl + N'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 1;

UPDATE alternativas SET texto = 'Ctrl + I'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 2;

UPDATE alternativas SET texto = 'Alt + B'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 3;

UPDATE alternativas SET texto = 'Ctrl + Shift + S'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 1;

UPDATE alternativas SET texto = 'Ctrl + N'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 2;

UPDATE alternativas SET texto = 'Ctrl + Shift + B'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 3;
`);

sql.push("COMMIT;");

function pgStr(s) {
  return "'" + String(s).replace(/'/g, "''") + "'";
}

const outSql = path.join(
  "supabase/migrations/20260724_word_pedagogia_espacada.sql"
);
fs.writeFileSync(outSql, sql.join("\n") + "\n");
fs.writeFileSync(
  "atividades/_word_pedagogia_report.json",
  JSON.stringify(
    {
      lessons: lessonMeta.length,
      clusters: clusters.size,
      spacingOk,
      spacingBad,
      badOrds: badOrds.length,
      digitar: [...DIGITAR_IDS].length,
      titles: BROAD_TITLES,
      slots: slots.map((qs, i) => ({
        title: BROAD_TITLES[i],
        quiz: lessonMeta[i].quiz_id,
        tipos: qs.map((q) => q.tipo),
        ids: qs.map((q) => q.questao_id),
      })),
    },
    null,
    2
  )
);
console.log("wrote", outSql);
