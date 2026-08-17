import fs from "fs";

const raw = fs.readFileSync("atividades/_hebert_windows_extracted.txt", "utf8");
const parts = raw.split(/--- PAGE (\d+) ---/);
const map = {};
for (let i = 1; i < parts.length; i += 2) {
  map[Number(parts[i])] = parts[i + 1].replace(/\s+/g, " ").trim();
}

function parseQ(t) {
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
  if (!t || t.length < 20) continue;
  out[n] = parseQ(t);
}

fs.writeFileSync("atividades/_hebert_windows_parsed_pages.json", JSON.stringify(out, null, 2));
console.log("pages", Object.keys(out).length);
