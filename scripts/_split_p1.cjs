const fs = require("fs");
const s = fs.readFileSync("atividades/_wp_p1.sql", "utf8");
const lines = s.trim().split("\n");
// header: UPDATE ... VALUES
const header = lines[0];
const valueLines = lines.slice(1).filter((l) => l.trim().startsWith("("));
const footer = ") AS v(qid, quiz_id, ord) WHERE q.id = v.qid;";
const mid = Math.ceil(valueLines.length / 2);
function build(chunk) {
  return (
    header +
    "\n" +
    chunk.map((l, i) => (i === chunk.length - 1 ? l.replace(/,\s*$/, "") : l)).join("\n") +
    "\n" +
    footer
  );
}
fs.writeFileSync("atividades/_wp_p1a.sql", build(valueLines.slice(0, mid)));
fs.writeFileSync("atividades/_wp_p1b.sql", build(valueLines.slice(mid)));
console.log(mid, valueLines.length - mid);
