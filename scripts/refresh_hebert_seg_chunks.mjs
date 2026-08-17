import fs from "fs";

const sql = fs.readFileSync(
  "supabase/migrations/20260822_seed_hebert_seguranca.sql",
  "utf8",
);
const iQ = sql.indexOf("INSERT INTO questoes");
const iA = sql.indexOf("INSERT INTO alternativas");
const iC = sql.lastIndexOf("COMMIT");
fs.writeFileSync(
  "atividades/_hebert_seg_qs.sql",
  sql.slice(iQ, iA).trim() + "\n",
);
fs.writeFileSync(
  "atividades/_hebert_seg_alts.sql",
  sql.slice(iA, iC).trim() + "\n",
);
console.log("refreshed qs/alts extracts from migration");
