/**
 * Monta lições de revisão do IPD (5 questões) e grava o SQL.
 * Mesmo conceito: no máximo 1 por lição e distância ≥ 3 lições.
 * Uso: node scripts/pack-ipd-revisao.mjs
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const novas = JSON.parse(
  fs.readFileSync(path.join(root, "docs/questoes-novas/ipd/ipd-questoes.json"), "utf8")
);

const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ");
const toks = (s) => new Set(norm(s).split(/\s+/).filter((w) => w.length > 3));
const jac = (a, b) => {
  let i = 0;
  for (const x of a) if (b.has(x)) i++;
  return i / (a.size + b.size - i || 1);
};

const FORM = {
  multipla_escolha: 0,
  verdadeiro_falso: 1,
  resposta_digitada: 2,
  complete_lacuna: 3,
  multipla_selecao: 4,
  ordenacao_blocos: 5,
};

const parent = novas.map((_, i) => i);
const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
const union = (i, j) => {
  parent[find(i)] = find(j);
};
const byTopic = new Map();
novas.forEach((q, i) => {
  const arr = byTopic.get(q.topico) ?? [];
  arr.push(i);
  byTopic.set(q.topico, arr);
});
for (const idxs of byTopic.values()) {
  const ts = idxs.map((i) => toks(novas[i].enunciado));
  for (let a = 0; a < idxs.length; a++) {
    for (let b = a + 1; b < idxs.length; b++) {
      if (jac(ts[a], ts[b]) >= 0.45) union(idxs[a], idxs[b]);
    }
  }
}
novas.forEach((q, i) => {
  q.concept = `${q.topico}#${find(i)}`;
});

const buckets = [...byTopic.values()].map((idxs) =>
  idxs
    .map((i) => novas[i])
    .sort((a, b) => a.concept.localeCompare(b.concept) || FORM[a.tipo] - FORM[b.tipo] || a.id - b.id)
);
const order = [];
while (order.length < novas.length) {
  let grew = false;
  for (const b of buckets) {
    if (!b.length) continue;
    order.push(b.shift());
    grew = true;
  }
  if (!grew) break;
}

const lessons = [];
for (let i = 0; i < order.length; i += 5) lessons.push(order.slice(i, i + 5));

function gapOk(li, concept, skipIdx) {
  for (let j = Math.max(0, li - 2); j <= Math.min(lessons.length - 1, li + 2); j++) {
    if (j === li) continue;
    if (Math.abs(j - li) >= 3) continue;
    if (lessons[j].some((q, idx) => q.concept === concept && !(j === li && idx === skipIdx))) {
      return false;
    }
  }
  return true;
}

function lessonOk(li) {
  const cs = lessons[li].map((q) => q.concept);
  if (new Set(cs).size !== cs.length) return false;
  return lessons[li].every((q) => gapOk(li, q.concept));
}

for (let pass = 0; pass < 40; pass++) {
  let bad = 0;
  for (let li = 0; li < lessons.length; li++) {
    if (lessonOk(li)) continue;
    bad++;
    const cs = lessons[li].map((q) => q.concept);
    const dupIdx = lessons[li].findIndex((q, i) => cs.indexOf(q.concept) !== i || !gapOk(li, q.concept));
    if (dupIdx < 0) continue;
    const concept = lessons[li][dupIdx].concept;
    let swapped = false;
    for (let lj = li + 3; lj < lessons.length && !swapped; lj++) {
      for (let k = 0; k < lessons[lj].length; k++) {
        const other = lessons[lj][k].concept;
        if (other === concept) continue;
        if (lessons[li].some((q, i) => i !== dupIdx && q.concept === other)) continue;
        if (lessons[lj].some((q, i) => i !== k && q.concept === concept)) continue;
        const a = lessons[li][dupIdx];
        const b = lessons[lj][k];
        lessons[li][dupIdx] = b;
        lessons[lj][k] = a;
        if (gapOk(li, b.concept) && gapOk(lj, a.concept) && new Set(lessons[li].map((q) => q.concept)).size === 5) {
          swapped = true;
          break;
        }
        lessons[li][dupIdx] = a;
        lessons[lj][k] = b;
      }
    }
  }
  if (bad === 0) break;
}

function indexOfConcept(li, concept, skip) {
  return lessons[li].findIndex((q, i) => q.concept === concept && i !== skip);
}

for (let pass = 0; pass < 50; pass++) {
  let fixed = 0;
  for (let li = 0; li < lessons.length; li++) {
    for (let i = 0; i < 5; i++) {
      const concept = lessons[li][i].concept;
      let prev = null;
      for (let j = li - 1; j >= 0; j--) {
        if (lessons[j].some((q) => q.concept === concept)) {
          prev = j;
          break;
        }
      }
      const dup = lessons[li].some((q, k) => k !== i && q.concept === concept);
      if (!dup && (prev == null || li - prev >= 3)) continue;

      for (let lj = 0; lj < lessons.length; lj++) {
        if (Math.abs(lj - li) < 3) continue;
        if (lessons[lj].some((q) => q.concept === concept)) continue;
        let prevThere = null;
        for (let j = lj - 1; j >= 0; j--) {
          if (j === li) continue;
          if (lessons[j].some((q) => q.concept === concept)) {
            prevThere = j;
            break;
          }
        }
        let nextThere = null;
        for (let j = lj + 1; j < lessons.length; j++) {
          if (j === li) continue;
          if (lessons[j].some((q) => q.concept === concept)) {
            nextThere = j;
            break;
          }
        }
        if (prevThere != null && lj - prevThere < 3) continue;
        if (nextThere != null && nextThere - lj < 3) continue;

        let swapped = false;
        for (let k = 0; k < 5; k++) {
          const other = lessons[lj][k].concept;
          if (lessons[li].some((q, idx) => idx !== i && q.concept === other)) continue;
          let prevO = null;
          for (let j = li - 1; j >= 0; j--) {
            if (j === lj) continue;
            if (lessons[j].some((q) => q.concept === other)) {
              prevO = j;
              break;
            }
          }
          let nextO = null;
          for (let j = li + 1; j < lessons.length; j++) {
            if (j === lj) continue;
            if (lessons[j].some((q) => q.concept === other)) {
              nextO = j;
              break;
            }
          }
          if (prevO != null && li - prevO < 3) continue;
          if (nextO != null && nextO - li < 3) continue;
          const a = lessons[li][i];
          const b = lessons[lj][k];
          lessons[li][i] = b;
          lessons[lj][k] = a;
          swapped = true;
          fixed++;
          break;
        }
        if (swapped) break;
      }
    }
  }
  if (fixed === 0) break;
}

let viol = 0;
const seen = new Map();
for (let li = 0; li < lessons.length; li++) {
  const cs = new Set();
  for (const q of lessons[li]) {
    if (cs.has(q.concept)) viol++;
    cs.add(q.concept);
    const prev = seen.get(q.concept);
    if (prev != null && li - prev < 3) viol++;
    seen.set(q.concept, li);
  }
}
if (viol || lessons.some((l) => l.length !== 5)) {
  console.error("pack ruim", { viol, lessons: lessons.length, lens: lessons.map((l) => l.length).filter((n) => n !== 5).length });
  process.exit(1);
}

const DIF = { Fácil: "basico", Médio: "intermediario", Difícil: "avancado" };
const TITULOS = [
  "Revisão: rotina no computador",
  "Revisão: comandos e peças",
  "Revisão: arquivos e medidas",
  "Revisão: conexões do dia a dia",
  "Revisão: uso e cuidado",
];
const TRILHA = "a1a1a1a1-0000-4000-8000-000000000001";
const PREV = "a3a3a3a3-0000-4000-8000-000000000623";

function uuid() {
  return crypto.randomUUID();
}
function q$(tag, text) {
  const safe = String(text ?? "").replaceAll(`$${tag}$`, `$${tag} $`);
  return `$${tag}$${safe}$${tag}$`;
}

const perMod = 10;
const nMod = Math.ceil(lessons.length / perMod);
const mods = Array.from({ length: nMod }, (_, i) => ({
  id: uuid(),
  ordem: 5 + i,
  titulo: `${6 + i}. Revisão espaçada`,
}));

const lessonRows = lessons.map((qs, i) => {
  const mod = mods[Math.floor(i / perMod)];
  return {
    id: uuid(),
    quiz: uuid(),
    mod: mod.id,
    ordem: i % perMod,
    titulo: TITULOS[i % TITULOS.length],
    qs,
  };
});

const chunks = [];
const header = [];
header.push(`INSERT INTO modulos (id, trilha_id, titulo, ordem) VALUES`);
header.push(
  mods
    .map((m) => `  ('${m.id}', '${TRILHA}', ${q$("t", m.titulo)}, ${m.ordem})`)
    .join(",\n") + ";"
);
header.push(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo) VALUES`);
header.push(
  lessonRows
    .map(
      (l) =>
        `  ('${l.id}', '${l.mod}', ${q$("t", l.titulo)}, 'review'::licao_tipo, ${l.ordem}, true)`
    )
    .join(",\n") + ";"
);
header.push(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES`);
header.push(
  lessonRows.map((l) => `  ('${l.quiz}', '${l.id}', 20, 5)`).join(",\n") + ";"
);

const qValues = [];
const aValues = [];
for (const l of lessonRows) {
  l.qs.forEach((q, ordem) => {
    const qid = uuid();
    let dif = DIF[q.nivel] ?? "intermediario";
    if (q.tipo === "resposta_digitada") dif = "basico";
    qValues.push(
      `  ('${qid}', '${l.quiz}', ${q$("e" + q.id, q.enunciado)}, '${q.tipo}'::questao_tipo, ${ordem}, ${q$("x" + q.id, q.comentario)}, '${dif}', 'ipd')`
    );
    const alts = [];
    if (q.tipo === "ordenacao_blocos") {
      (q.ordem_correta ?? []).forEach((texto, i) => {
        alts.push({ texto, correta: true, ordem: i + 1 });
      });
    } else if (q.tipo === "resposta_digitada") {
      const seen = new Set();
      for (const texto of q.respostas_aceitas ?? []) {
        const key = norm(texto);
        if (seen.has(key)) continue;
        seen.add(key);
        alts.push({ texto, correta: true, ordem: seen.size - 1 });
      }
    } else {
      const letras = Object.keys(q.alternativas ?? {}).sort();
      const corretas = new Set(Array.isArray(q.correta) ? q.correta : [q.correta]);
      letras.forEach((letra, i) => {
        alts.push({
          texto: q.alternativas[letra],
          correta: corretas.has(letra),
          ordem: i,
        });
      });
    }
    alts.forEach((a, i) => {
      aValues.push(
        `  ('${uuid()}', '${qid}', ${q$("a" + q.id + "_" + i, a.texto)}, ${a.correta ? "true" : "false"}, ${a.ordem})`
      );
    });
  });
}

function batched(table, cols, rows, size) {
  const out = [];
  for (let i = 0; i < rows.length; i += size) {
    out.push(`INSERT INTO ${table} (${cols}) VALUES\n${rows.slice(i, i + size).join(",\n")};`);
  }
  return out;
}

const unlock = `
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, '${lessonRows[0].id}', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = '${PREV}' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
`;

const partsDir = path.join(root, "supabase/migrations");
const parts = [
  header.join("\n"),
  ...batched(
    "questoes",
    "id, quiz_id, enunciado, tipo, ordem, explicacao, dificuldade, trilha_slug",
    qValues,
    80
  ),
  ...batched(
    "alternativas",
    "id, questao_id, texto, correta, ordem",
    aValues,
    150
  ),
  unlock,
];

const outDir = path.join(root, "supabase/.tmp-ipd-revisao");
fs.mkdirSync(outDir, { recursive: true });
parts.forEach((sql, i) => {
  fs.writeFileSync(path.join(outDir, `part-${String(i).padStart(2, "0")}.sql`), sql, "utf8");
});

const concepts = new Set(novas.map((q) => q.concept));
console.log(
  JSON.stringify({
    questoes: novas.length,
    licoes: lessons.length,
    modulos: nMod,
    conceitos: concepts.size,
    partes: parts.length,
    primeira: lessonRows[0].id,
  })
);
