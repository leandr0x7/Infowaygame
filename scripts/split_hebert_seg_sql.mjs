import fs from "fs";

const sql = fs.readFileSync("atividades/_hebert_seg_qs.sql", "utf8");
const m = sql.match(/VALUES\n([\s\S]+)\nON CONFLICT/);
const body = m[1];
const rows = [];
let depth = 0,
  start = -1;
for (let i = 0; i < body.length; i++) {
  const c = body[i];
  if (c === "(") {
    if (depth === 0) start = i;
    depth++;
  } else if (c === ")") {
    depth--;
    if (depth === 0 && start >= 0) {
      rows.push(body.slice(start, i + 1));
      start = -1;
    }
  }
}
console.log("rows", rows.length);
const header =
  "INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES\n";
const footer = "\nON CONFLICT (id) DO NOTHING;";
for (let i = 0; i < 3; i++) {
  const part = rows.slice(i * 25, (i + 1) * 25);
  if (!part.length) continue;
  fs.writeFileSync(
    `atividades/_hebert_seg_qs_${i + 1}.sql`,
    header + part.join(",\n") + footer,
  );
  console.log("qs", i + 1, part.length);
}

const asql = fs.readFileSync("atividades/_hebert_seg_alts.sql", "utf8");
const am = asql.match(/VALUES\n([\s\S]+)\nON CONFLICT/);
const abody = am[1];
const arows = [];
depth = 0;
start = -1;
for (let i = 0; i < abody.length; i++) {
  const c = abody[i];
  if (c === "(") {
    if (depth === 0) start = i;
    depth++;
  } else if (c === ")") {
    depth--;
    if (depth === 0 && start >= 0) {
      arows.push(abody.slice(start, i + 1));
      start = -1;
    }
  }
}
console.log("alts", arows.length);
const ah =
  "INSERT INTO alternativas (id, questao_id, texto, correta, ordem) VALUES\n";
const af = "\nON CONFLICT (id) DO NOTHING;";
const chunk = 62;
for (let i = 0, n = 0; i < arows.length; i += chunk, n++) {
  const part = arows.slice(i, i + chunk);
  fs.writeFileSync(
    `atividades/_hebert_seg_alts_${n + 1}.sql`,
    ah + part.join(",\n") + af,
  );
  console.log("alts", n + 1, part.length);
}
