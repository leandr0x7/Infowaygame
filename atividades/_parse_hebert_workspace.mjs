import fs from "fs";

const raw = fs.readFileSync("atividades/_hebert_workspace_extracted.txt", "utf8");
const parts = raw.split(/--- PAGE (\d+) ---/);
const map = {};
for (let i = 1; i < parts.length; i += 2) {
  map[Number(parts[i])] = parts[i + 1].replace(/\s+/g, " ").trim();
}

function parseQ(t) {
  if (/\(\s*\)\s*CERTO/i.test(t) && /ERRADO/i.test(t)) {
    const enunciado = t
      .replace(/Julgue o item:\s*/i, "")
      .replace(/J\s*ulgue o item:\s*/i, "")
      .replace(/\(\s*\)\s*CERTO\s*\(\s*\)\s*ERRADO.*/i, "")
      .replace(/\(\s*\)\s*CERTO.*/i, "")
      .trim();
    return {
      enunciado,
      alts: [
        { letter: "A", text: "CERTO" },
        { letter: "B", text: "ERRADO" },
      ],
      julgue: true,
    };
  }
  const m = t.match(/^(.*?)\s*A\)\s*(.*)$/s);
  if (!m) return { enunciado: t, alts: [] };
  const rest = "A) " + m[2];
  const idxs = [];
  const re = /([A-E])\)\s*/g;
  let x;
  while ((x = re.exec(rest))) idxs.push({ L: x[1], i: x.index, len: x[0].length });
  const alts = [];
  for (let i = 0; i < idxs.length; i++) {
    const start = idxs[i].i + idxs[i].len;
    const end = i + 1 < idxs.length ? idxs[i + 1].i : rest.length;
    alts.push({ letter: idxs[i].L, text: rest.slice(start, end).trim() });
  }
  return { enunciado: m[1].trim(), alts };
}

const out = {};
for (const n of Object.keys(map)
  .map(Number)
  .sort((a, b) => a - b)) {
  const t = map[n];
  if (!t || t.length < 8) {
    out[n] = { enunciado: t || "", alts: [], capa: true };
    continue;
  }
  if (/^(Básico|Basico|INTERMEDI|AVANÇ|AVANC)/i.test(t) && t.length < 40) {
    out[n] = { enunciado: t, alts: [], capa: true };
    continue;
  }
  out[n] = parseQ(t);
}
fs.writeFileSync(
  "atividades/_hebert_workspace_parsed_pages.json",
  JSON.stringify(out, null, 2),
);

const inventory = [];
let cur = "basico";
for (const n of Object.keys(out)
  .map(Number)
  .sort((a, b) => a - b)) {
  const q = out[n];
  const e = q.enunciado || "";
  if (q.capa) {
    const t = e.toLowerCase();
    if (/intermed/.test(t)) cur = "intermediario";
    else if (/avan/.test(t)) cur = "avancado";
    else cur = "basico";
    inventory.push({
      pagina: n,
      nivel: "—",
      formato: "—",
      n_alts: 0,
      enunciado: e,
      alts: [],
      capa: true,
    });
    continue;
  }
  const alts = q.alts || [];
  const isVF =
    alts.length === 2 &&
    /CERTO|ERRADO|Verdadeiro|Falso/i.test((alts[0] || {}).text || "");
  const isOrd = /sequência|Ordene|etapas|Assinale a sequência/i.test(e);
  const hasBlank = /_{3,}|______/.test(e) || /denominad|chama-se|completa/i.test(e);
  let formato = "multipla_escolha";
  if (isVF) formato = "verdadeiro_falso";
  else if (isOrd) formato = "ordenacao_blocos";
  else if (hasBlank) formato = "complete_lacuna";
  inventory.push({
    pagina: n,
    nivel: cur,
    formato,
    n_alts: alts.length,
    enunciado: e.slice(0, 180),
    alts: alts.map((a) => a.letter + ":" + (a.text || "").slice(0, 45)),
    capa: false,
  });
}

const qs = inventory.filter((x) => !x.capa);
const fmt = {};
const niv = {};
for (const r of qs) {
  fmt[r.formato] = (fmt[r.formato] || 0) + 1;
  niv[r.nivel] = (niv[r.nivel] || 0) + 1;
}
const capas = inventory.filter((x) => x.capa).map((x) => x.pagina);
const noAlts = qs.filter((x) => x.n_alts === 0).map((x) => x.pagina);

fs.writeFileSync(
  "atividades/_hebert_workspace_inventory.json",
  JSON.stringify(
    {
      source: "QUESTÕES GOOGLE WORKSPACE.pdf",
      trilha: "workspace",
      pages: Object.keys(out).length,
      questoes: qs.length,
      capas,
      noAlts,
      byFormato: fmt,
      byNivel: niv,
      rows: inventory,
    },
    null,
    2,
  ),
);

console.log(
  JSON.stringify(
    {
      pages: Object.keys(out).length,
      qs: qs.length,
      capas,
      noAlts,
      byFormato: fmt,
      byNivel: niv,
    },
    null,
    2,
  ),
);
