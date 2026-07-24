const fs = require("fs");
const report = require("../atividades/_word_pedagogia_report.json");
const titles = report.titles;
const lessonIds = [
  "a3a3a3a3-0000-4000-8000-000000000021",
  "a3a3a3a3-0000-4000-8000-000000000022",
  "a3a3a3a3-0000-4000-8000-000000000023",
  "a3a3a3a3-0000-4000-8000-000000000024",
  "a3a3a3a3-0000-4000-8000-000000000025",
  "a3a3a3a3-0000-4000-8000-000000000026",
  "a3a3a3a3-0000-4000-8000-000000000027",
  "a3a3a3a3-0000-4000-8000-000000000400",
  "a3a3a3a3-0000-4000-8000-000000000401",
  "a3a3a3a3-0000-4000-8000-000000000402",
  "a3a3a3a3-0000-4000-8000-000000000403",
  "a3a3a3a3-0000-4000-8000-000000000404",
  "a3a3a3a3-0000-4000-8000-000000000405",
  "a3a3a3a3-0000-4000-8000-000000000406",
  "a3a3a3a3-0000-4000-8000-000000000407",
  "a3a3a3a3-0000-4000-8000-000000000408",
  "a3a3a3a3-0000-4000-8000-000000000409",
  "a3a3a3a3-0000-4000-8000-000000000410",
  "a3a3a3a3-0000-4000-8000-000000000411",
  "a3a3a3a3-0000-4000-8000-000000000412",
  "a3a3a3a3-0000-4000-8000-000000000413",
  "a3a3a3a3-0000-4000-8000-000000000414",
  "a3a3a3a3-0000-4000-8000-000000000415",
  "a3a3a3a3-0000-4000-8000-000000000416",
  "a3a3a3a3-0000-4000-8000-000000000417",
  "a3a3a3a3-0000-4000-8000-000000000418",
  "a3a3a3a3-0000-4000-8000-000000000419",
  "a3a3a3a3-0000-4000-8000-000000000420",
  "a3a3a3a3-0000-4000-8000-000000000421",
];

function esc(s) {
  return String(s).replace(/'/g, "''");
}

const sql = [];
sql.push("-- Word pedagogia: redistribuir + titulos amplos + qualidade");
sql.push("UPDATE licoes SET titulo = v.t FROM (VALUES");
sql.push(
  lessonIds
    .map((id, i) => `  ('${id}'::uuid, '${esc(titles[i])}')`)
    .join(",\n")
);
sql.push(") AS v(id, t) WHERE licoes.id = v.id;");

sql.push("UPDATE questoes q SET quiz_id = v.quiz_id, ordem = v.ord FROM (VALUES");
const vals = [];
report.slots.forEach((s) => {
  s.ids.forEach((qid, oi) => {
    vals.push(`  ('${qid}'::uuid, '${s.quiz}'::uuid, ${oi})`);
  });
});
sql.push(vals.join(",\n"));
sql.push(") AS v(qid, quiz_id, ord) WHERE q.id = v.qid;");

const converts = [
  [
    "e8e8e8e8-0000-4000-8000-000000200063",
    "Qual o nome do equivalente ao Word no LibreOffice?",
    "Writer",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200453",
    "Cite um tipo de ambiente em que o Word e muito usado (ex.: escritorio).",
    "escritorio",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200463",
    "O Word e o software mais popular de edicao de qual tipo de conteudo?",
    "texto",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200473",
    "Qual a extensao padrao dos documentos atuais do Word?",
    ".docx",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200173",
    "Qual o atalho de teclado para negrito no Word?",
    "Ctrl+B",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200183",
    "Qual o atalho padrao de negrito na maioria dos editores?",
    "Ctrl+B",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200413",
    "Kerning no Word ajusta o espaco entre o que?",
    "caracteres",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200423",
    "Vincular ao Anterior no cabecalho liga a secao atual a qual secao?",
    "anterior",
  ],
  [
    "e8e8e8e8-0000-4000-8000-000000200343",
    "Cite um exemplo de propriedade do documento (ex.: autor).",
    "autor",
  ],
];

for (const [id, en, gab] of converts) {
  sql.push(
    `UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='${esc(en)}' WHERE id='${id}';`
  );
  sql.push(`DELETE FROM alternativas WHERE questao_id='${id}';`);
  sql.push(
    `INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'${id}','${esc(gab)}',true,0);`
  );
  if (gab === "Ctrl+B") {
    sql.push(
      `INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'${id}','Ctrl + B',true,1),(gen_random_uuid(),'${id}','B',true,2);`
    );
  }
}

const digitar = [
  "e8e8e8e8-0000-4000-8000-000000200062",
  "e8e8e8e8-0000-4000-8000-000000200172",
  "e8e8e8e8-0000-4000-8000-000000200182",
  "e8e8e8e8-0000-4000-8000-000000200472",
  "e8e8e8e8-0000-4000-8000-000000200132",
  "e8e8e8e8-0000-4000-8000-000000200212",
  "e8e8e8e8-0000-4000-8000-000000200402",
  "c7c7c7c7-0000-4000-8000-000000000007",
  "e8e8e8e8-0000-4000-8000-000000200452",
  "e8e8e8e8-0000-4000-8000-000000200122",
  "e8e8e8e8-0000-4000-8000-000000200232",
  "e8e8e8e8-0000-4000-8000-000000200482",
];
for (const id of digitar) {
  sql.push(
    `UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='${id}' AND tipo IN ('complete_lacuna','resposta_digitada');`
  );
  sql.push(
    `DELETE FROM alternativas WHERE questao_id='${id}' AND correta=false;`
  );
}

sql.push(`
UPDATE alternativas SET texto = 'Apenas cria slides e animacoes, como o PowerPoint'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 1;
UPDATE alternativas SET texto = 'Serve so para editar planilhas e graficos financeiros'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 2;
UPDATE alternativas SET texto = 'E um antivirus que protege arquivos .docx'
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

const out = sql.join("\n");
fs.writeFileSync(
  "supabase/migrations/20260724_word_pedagogia_espacada.sql",
  out
);
fs.writeFileSync("atividades/_wp_compact.sql", out);
console.log("bytes", Buffer.byteLength(out));
