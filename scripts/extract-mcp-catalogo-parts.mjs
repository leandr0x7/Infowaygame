/**
 * Extrai body de respostas MCP execute_sql gravadas em agent-tools/*.txt
 * Uso: node scripts/extract-mcp-catalogo-parts.mjs <arquivo1> [arquivo2...]
 */
import fs from "node:fs";
import path from "node:path";

const partsDir = path.join(process.cwd(), "docs", "catalogo-questoes", "parts");
fs.mkdirSync(partsDir, { recursive: true });

function extractRows(raw) {
  let text = raw;
  // agent-tools dumps are often {"result":"...escaped..."}
  if (raw.trimStart().startsWith("{")) {
    try {
      const outer = JSON.parse(raw);
      if (typeof outer.result === "string") text = outer.result;
    } catch {
      // keep raw
    }
  }

  // Prefer the closing tag payload (prose also mentions <untrusted-data-...> boundaries.)
  const closeIdx = text.lastIndexOf("</untrusted-data-");
  if (closeIdx > 0) {
    const openIdx = text.lastIndexOf("<untrusted-data-", closeIdx);
    if (openIdx >= 0) {
      const gt = text.indexOf(">", openIdx);
      if (gt > openIdx && gt < closeIdx) {
        return JSON.parse(text.slice(gt + 1, closeIdx).trim());
      }
    }
  }

  const bracket = text.indexOf("[{");
  if (bracket >= 0) {
    const end = text.lastIndexOf("}]");
    if (end > bracket) return JSON.parse(text.slice(bracket, end + 2));
  }
  throw new Error("Could not find JSON payload");
}

for (const file of process.argv.slice(2)) {
  const raw = fs.readFileSync(file, "utf8");
  const rows = extractRows(raw);
  for (const row of rows) {
    if (!row.slug || row.body == null) {
      console.warn("skip row without slug/body", Object.keys(row));
      continue;
    }
    const out = path.join(partsDir, `${row.slug}.txt`);
    fs.writeFileSync(out, row.body, "utf8");
    const n = (row.body.match(/^### Q\d+\./gm) || []).length;
    console.log(`wrote ${row.slug} (${n} Q, ${row.body.length} chars)`);
  }
}
