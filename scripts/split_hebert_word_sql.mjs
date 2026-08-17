import fs from "fs";

function splitValues(file, header, outPrefix, chunkSize) {
  const sql = fs.readFileSync(file, "utf8");
  const m = sql.match(/VALUES\n([\s\S]+)\nON CONFLICT/);
  if (!m) throw new Error("no VALUES in " + file);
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
  const footer = "\nON CONFLICT (id) DO NOTHING;";
  let n = 0;
  for (let i = 0; i < rows.length; i += chunkSize) {
    n++;
    const part = rows.slice(i, i + chunkSize);
    fs.writeFileSync(
      `${outPrefix}_${n}.sql`,
      header + part.join(",\n") + footer,
    );
  }
  console.log(file, rows.length, "→", n, "chunks");
}

splitValues(
  "atividades/_hebert_word_qs.sql",
  "INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES\n",
  "atividades/_hebert_word_qs",
  25,
);
splitValues(
  "atividades/_hebert_word_alts.sql",
  "INSERT INTO alternativas (id, questao_id, texto, correta, ordem) VALUES\n",
  "atividades/_hebert_word_alts",
  60,
);
