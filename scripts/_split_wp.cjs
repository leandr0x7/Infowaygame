const fs = require("fs");
const q = fs.readFileSync("atividades/_wp_compact.sql", "utf8");
const titleEnd = q.indexOf("UPDATE questoes q SET");
const assign = q.slice(titleEnd);
const marker = "UPDATE questoes SET tipo='resposta_digitada'";
const qualityStart = assign.indexOf(marker);
const parts = [
  q.slice(0, titleEnd),
  assign.slice(0, qualityStart),
  assign.slice(qualityStart),
];
parts.forEach((p, i) => {
  fs.writeFileSync(`atividades/_wp_p${i}.sql`, p);
  console.log(i, p.length);
});
