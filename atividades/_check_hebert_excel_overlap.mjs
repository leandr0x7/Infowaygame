import fs from "fs";

const parsed = JSON.parse(
  fs.readFileSync("atividades/_hebert_excel_parsed_pages.json", "utf8"),
);
const dec = JSON.parse(
  fs.readFileSync("atividades/_hebert_excel_decisoes.json", "utf8"),
).rows;
const bank = JSON.parse(
  fs.readFileSync("atividades/_hebert_excel_bank_dump.json", "utf8"),
);

const lote = dec.filter((r) => r.decisao === "nova" || r.decisao === "variante");

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/questao\s*\d+/gi, "")
    .replace(/julgue o item:?/gi, "")
    .replace(/[^a-z0-9=+\-*$<>"\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(s) {
  return new Set(
    norm(s)
      .split(" ")
      .filter((w) => w.length > 2),
  );
}

function jaccard(a, b) {
  const A = tokens(a);
  const B = tokens(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const uni = A.size + B.size - inter;
  return uni ? inter / uni : 0;
}

const pages = lote.map((r) => ({
  p: r.pagina,
  d: r.decisao,
  c: r.conceito,
  e: (parsed[String(r.pagina)] || {}).enunciado || "",
}));

const internal = [];
for (let i = 0; i < pages.length; i++) {
  for (let j = i + 1; j < pages.length; j++) {
    const sim = jaccard(pages[i].e, pages[j].e);
    if (sim >= 0.5) {
      internal.push({
        sim: +sim.toFixed(2),
        a: pages[i].p,
        b: pages[j].p,
        ca: pages[i].c,
        cb: pages[j].c,
        ea: pages[i].e.slice(0, 100),
        eb: pages[j].e.slice(0, 100),
      });
    }
  }
}
internal.sort((a, b) => b.sim - a.sim);

const vsBank = [];
for (const pg of pages) {
  let best = { sim: 0, bank: null };
  for (const b of bank) {
    const sim = jaccard(pg.e, b.e);
    if (sim > best.sim) best = { sim, bank: b };
  }
  if (best.sim >= 0.4) {
    vsBank.push({
      sim: +best.sim.toFixed(2),
      page: pg.p,
      decisao: pg.d,
      conceito: pg.c,
      pdf: pg.e.slice(0, 110),
      banco: best.bank.e.slice(0, 110),
      tipo_banco: best.bank.tipo,
    });
  }
}
vsBank.sort((a, b) => b.sim - a.sim);

const out = {
  lote: pages.length,
  internal_pairs_ge_050: internal.length,
  internal_top: internal.slice(0, 20),
  vs_bank_ge_040: vsBank.length,
  vs_bank_top: vsBank.slice(0, 30),
  vs_bank_alta_ge_055: vsBank.filter((x) => x.sim >= 0.55),
};
fs.writeFileSync(
  "atividades/_hebert_excel_overlap_report.json",
  JSON.stringify(out, null, 2),
);
console.log(
  JSON.stringify(
    {
      lote: out.lote,
      internal: out.internal_pairs_ge_050,
      vsBank: out.vs_bank_ge_040,
      alta: out.vs_bank_alta_ge_055.length,
      altaList: out.vs_bank_alta_ge_055.map((x) => ({
        p: x.page,
        sim: x.sim,
        d: x.decisao,
        c: x.conceito,
      })),
      internalTop: out.internal_top.slice(0, 12).map((x) => ({
        sim: x.sim,
        a: x.a,
        b: x.b,
        ca: x.ca,
        cb: x.cb,
      })),
    },
    null,
    2,
  ),
);
