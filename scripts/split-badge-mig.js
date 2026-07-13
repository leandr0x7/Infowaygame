const fs = require("fs");
const sql = fs.readFileSync(
  "supabase/migrations/20260729_conquistas_catalogo_200.sql",
  "utf8"
);

const insertIdx = sql.indexOf("INSERT INTO badges");
const fnPart =
  sql.slice(0, insertIdx) +
  "GRANT EXECUTE ON FUNCTION public.conceder_badges(UUID) TO authenticated;\n";
fs.writeFileSync("tmp-fn.sql", fnPart);

const badges = JSON.parse(fs.readFileSync("tmp-badges.json", "utf8"));
const remap = { licoes_1: "primeira_licao", semanas_4: "streak_4" };
const map = new Map();
for (const b of badges) {
  const slug = remap[b.slug] || b.slug;
  map.set(slug, { ...b, slug });
}
const list = [...map.values()];

function esc(s) {
  return String(s).replace(/'/g, "''");
}

const batches = [];
const size = 40;
for (let i = 0; i < list.length; i += size) {
  const chunk = list.slice(i, i + size);
  const values = chunk
    .map(
      (b) =>
        `('${esc(b.slug)}', '${esc(b.nome)}', '${esc(b.icone)}', '${JSON.stringify(b.criterio).replace(/'/g, "''")}'::jsonb)`
    )
    .join(",\n");
  batches.push(
    `INSERT INTO badges (slug, nome, icone, criterio) VALUES\n${values}\nON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, icone = EXCLUDED.icone, criterio = EXCLUDED.criterio;`
  );
}
fs.writeFileSync("tmp-badge-batches.json", JSON.stringify(batches));
console.log("fn chars", fnPart.length, "batches", batches.length, "badges", list.length);
