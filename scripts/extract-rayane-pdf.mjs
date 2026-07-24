import fs from "fs";
import path from "path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const pdfPath = path.resolve("atividades/QUESTÕES para o jogo rayane.pdf");
const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await getDocument({ data }).promise;

let text = "";
for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const content = await page.getTextContent();
  const pageText = content.items.map((item) => item.str).join(" ");
  text += `\n--- PAGE ${i} ---\n${pageText}\n`;
}

fs.writeFileSync("atividades/rayane-extracted.txt", text.trim(), "utf8");
console.log(JSON.stringify({ pages: doc.numPages, chars: text.length }));
