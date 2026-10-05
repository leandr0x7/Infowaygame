/**
 * Monta lições de revisão (5 questões) e grava o SQL.
 * Mesmo conceito: no máximo 1 por lição e distância ≥ 3 lições.
 * Uso: node scripts/pack-revisao-trilha.mjs windows|seguranca|word|excel|powerpoint|workspace|avancada
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const key = process.argv[2];
const CONFIGS = {
  windows: {
    json: "docs/questoes-novas/windows/windows-questoes.json",
    slug: "windows",
    trilha: "a1a1a1a1-0000-4000-8000-000000000002",
    prev: "a3a3a3a3-0000-4000-8000-000000000641",
    modOrdem0: 5,
    modNumero0: 6,
    out: "supabase/.tmp-revisao-windows",
    migration: "supabase/migrations/20260930160000_windows_revisao_espacada.sql",
    titulos: [
      "Revisão: o sistema e a tela",
      "Revisão: arquivos e janelas",
      "Revisão: atalhos e programas",
      "Revisão: contas e nuvem",
      "Revisão: uso do dia a dia",
    ],
  },
  seguranca: {
    json: "docs/questoes-novas/seguranca/seguranca-questoes.json",
    slug: "seguranca_informacao",
    trilha: "a1a1a1a1-0000-4000-8000-000000000003",
    prev: "a3a3a3a3-0000-4000-8000-000000000664",
    modOrdem0: 4,
    modNumero0: 5,
    out: "supabase/.tmp-revisao-seguranca",
    migration: "supabase/migrations/20260930170000_seguranca_revisao_espacada.sql",
    titulos: [
      "Revisão: golpes e contas",
      "Revisão: senhas e vazamentos",
      "Revisão: redes e perfis",
      "Revisão: malware e proteção",
      "Revisão: checagem no dia a dia",
    ],
  },
  word: {
    json: "docs/questoes-novas/word/word-questoes.json",
    slug: "word",
    trilha: "a1a1a1a1-0000-4000-8000-000000000004",
    prev: "a3a3a3a3-0000-4000-8000-000000000684",
    modOrdem0: 5,
    modNumero0: 6,
    out: "supabase/.tmp-revisao-word",
    migration: "supabase/migrations/20260930190000_word_revisao_espacada.sql",
    titulos: [
      "Revisão: texto e página",
      "Revisão: tabelas e imagens",
      "Revisão: atalhos do dia a dia",
      "Revisão: referências e revisão",
      "Revisão: impressão e arquivo",
    ],
  },
  excel: {
    json: "docs/questoes-novas/excel/excel-questoes.json",
    slug: "excel",
    trilha: "a1a1a1a1-0000-4000-8000-000000000005",
    prev: "a3a3a3a3-0000-4000-8000-000000000699",
    modOrdem0: 5,
    modNumero0: 6,
    out: "supabase/.tmp-revisao-excel",
    migration: "supabase/migrations/20261001100000_excel_revisao_espacada.sql",
    titulos: [
      "Revisão: planilha e fórmulas",
      "Revisão: funções",
      "Revisão: gráficos",
      "Revisão: SE, SOMASE e CONT.SE",
      "Revisão: Excel no dia a dia",
    ],
  },
  powerpoint: {
    json: "docs/questoes-novas/powerpoint/powerpoint-questoes.json",
    slug: "powerpoint",
    trilha: "a1a1a1a1-0000-4000-8000-000000000006",
    prev: "a3a3a3a3-0000-4000-8000-000000000724",
    modOrdem0: 4,
    modNumero0: 5,
    out: "supabase/.tmp-revisao-powerpoint",
    migration: "supabase/migrations/20261001110000_powerpoint_revisao_espacada.sql",
    titulos: [
      "Revisão: tela e slides",
      "Revisão: formas, imagens e mídia",
      "Revisão: transições e animações",
      "Revisão: links e apresentação",
      "Revisão: salvar e exportar",
    ],
  },
  workspace: {
    json: "docs/questoes-novas/workspace/workspace-questoes.json",
    slug: "workspace",
    trilha: "a1a1a1a1-0000-4000-8000-000000000007",
    prev: "a3a3a3a3-0000-4000-8000-000000000737",
    modOrdem0: 4,
    modNumero0: 5,
    out: "supabase/.tmp-revisao-workspace",
    migration: "supabase/migrations/20261001120000_workspace_revisao_espacada.sql",
    titulos: [
      "Revisão: Drive e nuvem",
      "Revisão: Docs, Planilhas e Slides",
      "Revisão: Gmail e Agenda",
      "Revisão: Meet e colaboração",
      "Revisão: conta e segurança",
    ],
  },
  // Questões de provas públicas (CESPE, FCC…): sem as marcadas como desatualizadas,
  // com a origem no enunciado e a lição nomeada pelo tópico que mais aparece nela.
  avancada: {
    json: "docs/questoes-novas/informatica-avancada/informatica-avancada-provas-reais.json",
    slug: "informatica_avancada",
    trilha: "f844dada-ab29-42eb-877e-7597bf3b7510",
    prev: "c3c3c3c3-0000-4000-8000-000000000105",
    modOrdem0: 2,
    modNumero0: 3,
    out: "supabase/.tmp-avancada-provas",
    migration: "supabase/migrations/20261005110000_informatica_avancada_provas.sql",
    moduloTitulo: "Questões de provas reais",
    tituloPorTopico: "Prova real",
    prepare: (lista) =>
      lista
        .filter((q) => !q.desatualizada)
        .map((q, i) => {
          const p = q.prova ?? {};
          const origem = [p.banca, [p.orgao, p.ano].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
          return { ...q, id: i + 1, enunciado: origem ? `(${origem}) ${q.enunciado}` : q.enunciado };
        }),
    titulos: ["Prova real"],
  },
};
const cfg = CONFIGS[key];
if (!cfg) {
  console.error("uso: node scripts/pack-revisao-trilha.mjs windows|seguranca|word|excel|powerpoint|workspace");
  process.exit(1);
}

let novas = JSON.parse(fs.readFileSync(path.join(root, cfg.json), "utf8"));
if (cfg.prepare) novas = cfg.prepare(novas);

const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ");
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

// Lições fecham em 5: sobra sai do maior grupo de questões parecidas
while (novas.length % 5) {
  const count = new Map();
  for (const q of novas) count.set(q.concept, (count.get(q.concept) ?? 0) + 1);
  const big = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const idx = novas.findLastIndex((q) => q.concept === big);
  novas.splice(idx, 1);
}
for (const [t, idxs] of byTopic) byTopic.set(t, []);
novas.forEach((q, i) => byTopic.get(q.topico).push(i));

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

function gapOk(li, concept) {
  for (let j = Math.max(0, li - 2); j <= Math.min(lessons.length - 1, li + 2); j++) {
    if (j === li) continue;
    if (Math.abs(j - li) >= 3) continue;
    if (lessons[j].some((q) => q.concept === concept)) return false;
  }
  return true;
}

for (let pass = 0; pass < 40; pass++) {
  let bad = 0;
  for (let li = 0; li < lessons.length; li++) {
    const cs = lessons[li].map((q) => q.concept);
    const dupIdx = lessons[li].findIndex((q, i) => cs.indexOf(q.concept) !== i || !gapOk(li, q.concept));
    if (dupIdx < 0) continue;
    bad++;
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
        if (
          gapOk(li, b.concept) &&
          gapOk(lj, a.concept) &&
          new Set(lessons[li].map((q) => q.concept)).size === lessons[li].length
        ) {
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

for (let pass = 0; pass < 50; pass++) {
  let fixed = 0;
  for (let li = 0; li < lessons.length; li++) {
    for (let i = 0; i < lessons[li].length; i++) {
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
        for (let k = 0; k < lessons[lj].length; k++) {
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
if (viol || lessons.some((l) => l.length !== 5) || lessons.length * 5 !== novas.length) {
  console.error("pack ruim", {
    viol,
    lessons: lessons.length,
    short: lessons.filter((l) => l.length !== 5).length,
    packed: lessons.reduce((n, l) => n + l.length, 0),
    total: novas.length,
  });
  process.exit(1);
}

const DIF = { Fácil: "basico", Médio: "intermediario", Difícil: "avancado" };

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
  ordem: cfg.modOrdem0 + i,
  titulo: `${cfg.modNumero0 + i}. ${cfg.moduloTitulo ?? "Revisão espaçada"}`,
}));

const lessonRows = lessons.map((qs, i) => {
  const mod = mods[Math.floor(i / perMod)];
  let base = cfg.titulos[i % cfg.titulos.length];
  let cont = i % perMod >= 5 ? " (continuação)" : "";
  if (cfg.tituloPorTopico) {
    const freq = new Map();
    for (const q of qs) freq.set(q.topico, (freq.get(q.topico) ?? 0) + 1);
    base = `${cfg.tituloPorTopico}: ${[...freq.entries()].sort((a, b) => b[1] - a[1])[0][0]}`;
    cont = "";
  }
  return {
    id: uuid(),
    quiz: uuid(),
    mod: mod.id,
    ordem: i % perMod,
    titulo: base + cont,
    qs,
  };
});

const header = [];
header.push(`INSERT INTO modulos (id, trilha_id, titulo, ordem) VALUES`);
header.push(
  mods.map((m) => `  ('${m.id}', '${cfg.trilha}', ${q$("t", m.titulo)}, ${m.ordem})`).join(",\n") + ";"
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
header.push(lessonRows.map((l) => `  ('${l.quiz}', '${l.id}', 20, 5)`).join(",\n") + ";");

const qValues = [];
const aValues = [];
for (const l of lessonRows) {
  l.qs.forEach((q, ordem) => {
    const qid = uuid();
    let dif = DIF[q.nivel] ?? "intermediario";
    if (q.tipo === "resposta_digitada") dif = "basico";
    qValues.push(
      `  ('${qid}', '${l.quiz}', ${q$("e" + q.id, q.enunciado)}, '${q.tipo}'::questao_tipo, ${ordem}, ${q$("x" + q.id, q.comentario)}, '${dif}', '${cfg.slug}')`
    );
    const alts = [];
    if (q.tipo === "ordenacao_blocos") {
      (q.ordem_correta ?? []).forEach((texto, i) => {
        alts.push({ texto, correta: true, ordem: i + 1 });
      });
    } else if (q.tipo === "resposta_digitada") {
      const seenA = new Set();
      for (const texto of q.respostas_aceitas ?? []) {
        const k = norm(texto);
        if (seenA.has(k)) continue;
        seenA.add(k);
        alts.push({ texto, correta: true, ordem: seenA.size - 1 });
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
WHERE pl.licao_id = '${cfg.prev}' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
`;

const parts = [
  header.join("\n"),
  ...batched(
    "questoes",
    "id, quiz_id, enunciado, tipo, ordem, explicacao, dificuldade, trilha_slug",
    qValues,
    40
  ),
  ...batched("alternativas", "id, questao_id, texto, correta, ordem", aValues, 80),
  unlock.trim(),
];

const outDir = path.join(root, cfg.out);
fs.mkdirSync(outDir, { recursive: true });
parts.forEach((sql, i) => {
  fs.writeFileSync(path.join(outDir, `part-${String(i).padStart(2, "0")}.sql`), sql, "utf8");
});
fs.writeFileSync(path.join(root, cfg.migration), parts.join("\n\n") + "\n", "utf8");

const meta = {
  trilha: key,
  questoes: novas.length,
  licoes: lessons.length,
  modulos: nMod,
  conceitos: new Set(novas.map((q) => q.concept)).size,
  partes: parts.length,
  primeira: lessonRows[0].id,
  prev: cfg.prev,
};
fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2));
console.log(JSON.stringify(meta));
