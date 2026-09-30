/**
 * Monta docs/TODAS_QUESTOES.txt a partir de partes em docs/catalogo-questoes/parts/*.txt
 * Uso: node scripts/assemble-catalogo-questoes.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const partsDir = path.join(root, "docs", "catalogo-questoes", "parts");
const outTxt = path.join(root, "docs", "TODAS_QUESTOES.txt");
const outMd = path.join(root, "docs", "CATALOGO_QUESTOES_TRILHAS.md");

const order = [
  ["informatica-basica", "Informática Básica"],
  ["ipd", "Introdução ao Processamento de Dados"],
  ["windows", "Windows 11"],
  ["seguranca_informacao", "Introdução à segurança digital"],
  ["word", "Microsoft Word"],
  ["excel", "Microsoft Excel"],
  ["powerpoint", "Microsoft PowerPoint"],
  ["workspace", "Google Workspace"],
  ["informatica_avancada", "Informática Avançada"],
];

const generatedAt = new Date().toISOString().slice(0, 10);

const counts = [];
const sections = [];

for (const [slug, nome] of order) {
  const partPath = path.join(partsDir, `${slug}.txt`);
  if (!fs.existsSync(partPath)) {
    console.warn(`missing part: ${slug}`);
    continue;
  }
  const body = fs.readFileSync(partPath, "utf8").trim();
  const n = (body.match(/^### Q\d+\./gm) || []).length;
  counts.push({ slug, nome, n });
  sections.push(
    [
      "=".repeat(70),
      `TRILHA: ${nome}`,
      `Slug: ${slug} · ${n} questões`,
      "=".repeat(70),
      "",
      body,
      "",
    ].join("\n")
  );
}

const total = counts.reduce((s, c) => s + c.n, 0);
const resumoLinhas = counts.map((c) => `- ${c.nome} (${c.slug}): ${c.n}`).join("\n");

const header = [
  "CATÁLOGO COMPLETO DE QUESTÕES — InfoPlay",
  `Gerado em ${generatedAt} a partir do banco Supabase ao vivo (tabelas questoes + alternativas).`,
  "",
  "Legenda:",
  "- [CORRETA] = alternativa correta (múltipla escolha / VouF / lacuna / digitada / seleção)",
  "- (N) = ordem correta em ordenacao_blocos",
  "- Tipos: multipla_escolha, verdadeiro_falso, complete_lacuna, ordenacao_blocos,",
  "  resposta_digitada, multipla_selecao, pratica_windows",
  "",
  "RESUMO",
  resumoLinhas,
  `- TOTAL: ${total} questões`,
  "",
  "",
].join("\n");

const full = header + sections.join("\n");
fs.writeFileSync(outTxt, full, "utf8");

const mdTable = [
  "| Trilha | Slug | Questões |",
  "|--------|------|----------|",
  ...counts.map((c) => `| ${c.nome} | \`${c.slug}\` | ${c.n} |`),
  `| **Total** | | **${total}** |`,
].join("\n");

const md = [
  "# Catálogo de questões e alternativas — Trilhas InfoPlay",
  "",
  `Gerado em **${generatedAt}** a partir do banco Supabase ao vivo (\`questoes\` + \`alternativas\`, via quizzes → lições → módulos).`,
  "",
  "> **Arquivo completo em texto:** [`docs/TODAS_QUESTOES.txt`](./TODAS_QUESTOES.txt)",
  "",
  "> **Legenda:** `[CORRETA]` = alternativa correta. Em `ordenacao_blocos`, `(N)` = ordem. Tipos: `multipla_escolha`, `verdadeiro_falso`, `complete_lacuna`, `ordenacao_blocos`, `resposta_digitada`, `multipla_selecao`, `pratica_windows`.",
  "",
  "## Resumo",
  "",
  mdTable,
  "",
  "---",
  "",
  "O enunciado completo com alternativas está em **`docs/TODAS_QUESTOES.txt`** (arquivo de texto único, pronto para copiar/imprimir).",
  "",
  "Para regenerar as partes a partir do banco, use a função temporária `_tmp_export_catalogo_trilha(slug)` (ou o script de montagem após exportar cada trilha para `docs/catalogo-questoes/parts/<slug>.txt`) e rode:",
  "",
  "```bash",
  "node scripts/assemble-catalogo-questoes.mjs",
  "```",
  "",
].join("\n");

fs.writeFileSync(outMd, md, "utf8");
console.log(`Wrote ${outTxt} (${full.length} chars, ${total} questões)`);
console.log(`Wrote ${outMd}`);
