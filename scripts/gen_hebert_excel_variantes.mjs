/**
 * Variantes Hebert Excel → outros formatos.
 * Origem c6c6…; variantes a7a7… / alts a6a6… (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const report = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_excel_seed_report.json"), "utf8"),
);
const pageToQid = report.pageToQid;

const pad = (n, w = 12) => String(n).padStart(w, "0");
const V = (n) => `a7a7a7a7-0000-4000-8000-${pad(n)}`;
const VA = (n) => `a6a6a6a6-0000-4000-8000-${pad(n)}`;
const esc = (s) => String(s).replace(/'/g, "''");

const variants = [
  {
    page: 3,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Na referência D7, qual é a letra da coluna?",
    explicacao: "D = coluna; 7 = linha.",
    alts: [
      { t: "D", c: true, o: 0 },
      { t: "d", c: true, o: 1 },
    ],
  },
  {
    page: 7,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A extensão padrão moderna de uma pasta de trabalho do Excel é _____.",
    explicacao: ".xlsx",
    cfg: { gabarito: ".xlsx" },
    alts: [
      { t: ".xlsx", c: true, o: 0 },
      { t: "xlsx", c: true, o: 1 },
      { t: ".docx", c: false, o: 2 },
      { t: ".pptx", c: false, o: 3 },
    ],
  },
  {
    page: 9,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual função retorna o menor valor numérico de um intervalo?",
    explicacao: "MÍNIMO.",
    alts: [
      { t: "MÍNIMO", c: true, o: 0 },
      { t: "MINIMO", c: true, o: 1 },
      { t: "mínimo", c: true, o: 2 },
    ],
  },
  {
    page: 24,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Um intervalo contínuo de A1 até A10 escreve-se A1_____A10.",
    explicacao: "Dois pontos (:).",
    cfg: { gabarito: ":" },
    alts: [
      { t: ":", c: true, o: 0 },
      { t: ";", c: false, o: 1 },
      { t: "-", c: false, o: 2 },
      { t: "/", c: false, o: 3 },
    ],
  },
  {
    page: 26,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual tecla edita o conteúdo da célula ativa no Excel?",
    explicacao: "F2.",
    alts: [
      { t: "F2", c: true, o: 0 },
      { t: "f2", c: true, o: 1 },
    ],
  },
  {
    page: 27,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "Na fórmula =A1+A2*2, a multiplicação é calculada antes da soma.",
    explicacao: "Verdadeiro: precedência de *.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 31,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A função _____ exige que todas as condições sejam verdadeiras.",
    explicacao: "E.",
    cfg: { gabarito: "E" },
    alts: [
      { t: "E", c: true, o: 0 },
      { t: "OU", c: false, o: 1 },
      { t: "SE", c: false, o: 2 },
      { t: "SOMA", c: false, o: 3 },
    ],
  },
  {
    page: 35,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual função conta células que atendem a um critério?",
    explicacao: "CONT.SE.",
    alts: [
      { t: "CONT.SE", c: true, o: 0 },
      { t: "CONTSE", c: true, o: 1 },
      { t: "cont.se", c: true, o: 2 },
    ],
  },
  {
    page: 40,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para somar com mais de um critério, usa-se principalmente _____.",
    explicacao: "SOMASES.",
    cfg: { gabarito: "SOMASES" },
    alts: [
      { t: "SOMASES", c: true, o: 0 },
      { t: "SOMASE", c: false, o: 1 },
      { t: "SOMA", c: false, o: 2 },
      { t: "CONT.SE", c: false, o: 3 },
    ],
  },
  {
    page: 44,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual símbolo fixa linha e/ou coluna em uma referência do Excel?",
    explicacao: "O cifrão $.",
    alts: [
      { t: "$", c: true, o: 0 },
      { t: "cifrão", c: true, o: 1 },
    ],
  },
  {
    page: 45,
    formato: "complete_lacuna",
    semanas: 3,
    enunciado: "Em $C7, a _____ está absoluta e a linha é relativa.",
    explicacao: "Coluna.",
    cfg: { gabarito: "coluna" },
    alts: [
      { t: "coluna", c: true, o: 0 },
      { t: "Coluna", c: true, o: 1 },
      { t: "linha", c: false, o: 2 },
      { t: "planilha", c: false, o: 3 },
    ],
  },
  {
    page: 51,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "SE dentro de outro SE chama-se SE _____.",
    explicacao: "Aninhado.",
    cfg: { gabarito: "aninhado" },
    alts: [
      { t: "aninhado", c: true, o: 0 },
      { t: "Aninhado", c: true, o: 1 },
      { t: "circular", c: false, o: 2 },
      { t: "absoluto", c: false, o: 3 },
    ],
  },
  {
    page: 58,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual operador concatena textos no Excel?",
    explicacao: "O e comercial &.",
    alts: [
      { t: "&", c: true, o: 0 },
    ],
  },
  {
    page: 60,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A função que arredonda um número conforme as casas pedidas é _____.",
    explicacao: "ARRED.",
    cfg: { gabarito: "ARRED" },
    alts: [
      { t: "ARRED", c: true, o: 0 },
      { t: "arred", c: true, o: 1 },
      { t: "SOMA", c: false, o: 2 },
      { t: "FILTRO", c: false, o: 3 },
    ],
  },
  {
    page: 65,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual recurso exibe só as linhas que atendem a um critério (ex.: nota > 8)?",
    explicacao: "Filtro.",
    alts: [
      { t: "Filtro", c: true, o: 0 },
      { t: "filtro", c: true, o: 1 },
    ],
  },
  {
    page: 71,
    formato: "complete_lacuna",
    semanas: 3,
    enunciado: "Com taxa fixa em $F$1, a fórmula típica na linha 2 é =B2*_____.",
    explicacao: "$F$1 mantém a taxa ao copiar.",
    cfg: { gabarito: "$F$1" },
    alts: [
      { t: "$F$1", c: true, o: 0 },
      { t: "F1", c: false, o: 1 },
      { t: "$B$2", c: false, o: 2 },
      { t: "B$1", c: false, o: 3 },
    ],
  },
  {
    page: 75,
    formato: "multipla_escolha",
    semanas: 2,
    enunciado: "Em =SE(A1=\"\";\"SEM DADO\";A1*2), se A1 estiver vazia o resultado é:",
    explicacao: "SEM DADO.",
    alts: [
      { t: "SEM DADO", c: true, o: 0 },
      { t: "0", c: false, o: 1 },
      { t: "2", c: false, o: 2 },
      { t: "#DIV/0!", c: false, o: 3 },
    ],
  },
  {
    page: 81,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual erro o Excel mostra ao dividir por zero?",
    explicacao: "#DIV/0!",
    alts: [
      { t: "#DIV/0!", c: true, o: 0 },
      { t: "#DIV/0", c: true, o: 1 },
      { t: "DIV/0!", c: true, o: 2 },
    ],
  },
  {
    page: 82,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "O erro _____ indica referência inválida ou inexistente.",
    explicacao: "#REF!",
    cfg: { gabarito: "#REF!" },
    alts: [
      { t: "#REF!", c: true, o: 0 },
      { t: "#DIV/0!", c: false, o: 1 },
      { t: "#NOME?", c: false, o: 2 },
      { t: "#N/D", c: false, o: 3 },
    ],
  },
  {
    page: 83,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "O erro _____ aparece quando o nome da função não é reconhecido.",
    explicacao: "#NOME?",
    cfg: { gabarito: "#NOME?" },
    alts: [
      { t: "#NOME?", c: true, o: 0 },
      { t: "#REF!", c: false, o: 1 },
      { t: "#DIV/0!", c: false, o: 2 },
      { t: "#NULO!", c: false, o: 3 },
    ],
  },
  {
    page: 84,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual função soma com vários critérios ao mesmo tempo?",
    explicacao: "SOMASES.",
    alts: [
      { t: "SOMASES", c: true, o: 0 },
      { t: "somases", c: true, o: 1 },
    ],
  },
  {
    page: 85,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "CONT.SES serve para contar registros que satisfazem vários critérios simultâneos.",
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 87,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A média das vendas só de uma região usa principalmente _____.",
    explicacao: "MÉDIASE.",
    cfg: { gabarito: "MÉDIASE" },
    alts: [
      { t: "MÉDIASE", c: true, o: 0 },
      { t: "MEDIASE", c: true, o: 1 },
      { t: "MÉDIA", c: false, o: 2 },
      { t: "SOMASE", c: false, o: 3 },
    ],
  },
  {
    page: 52,
    formato: "multipla_escolha",
    semanas: 3,
    enunciado: "Com A1=80 e B1=60, =SE(E(A1>=70;B1>=70);\"OK\";\"NÃO\") retorna:",
    explicacao: "E falha porque 60<70 → NÃO.",
    alts: [
      { t: "NÃO", c: true, o: 0 },
      { t: "OK", c: false, o: 1 },
      { t: "VERDADEIRO", c: false, o: 2 },
      { t: "140", c: false, o: 3 },
    ],
  },
];

const vRows = [];
const aRows = [];
let va = 1;
const outReport = [];

variants.forEach((v, i) => {
  const map = pageToQid[String(v.page)] || pageToQid[v.page];
  if (!map) throw new Error(`page ${v.page} not in seed`);
  const vid = V(i + 1);
  const cfg = v.cfg ? `'${esc(JSON.stringify(v.cfg))}'::jsonb` : "'{}'::jsonb";
  vRows.push(
    `  ('${vid}', '${map.qid}', '${v.formato}', '${esc(v.enunciado)}', '${esc(v.explicacao)}', ${v.semanas}, 1, ${cfg})`,
  );
  for (const a of v.alts) {
    aRows.push(`  ('${VA(va++)}', '${vid}', '${esc(a.t)}', ${a.c}, ${a.o})`);
  }
  outReport.push({
    variante: vid,
    page: v.page,
    origem: map.qid,
    formato: v.formato,
    semanas_apos: v.semanas,
  });
});

const sql = `-- Variantes Hebert Excel
-- Origem c6c6…; variantes a7a7… / alts a6a6…
-- semanas_apos 2≈14d; 3≈21d

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
${vRows.join(",\n")}
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (id, variante_id, texto, correta, ordem) VALUES
${aRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;
`;

fs.writeFileSync(
  path.join(ROOT, "supabase/migrations/20260824_hebert_excel_variantes.sql"),
  sql,
);
fs.writeFileSync(
  path.join(ATIV, "_hebert_excel_variantes_report.json"),
  JSON.stringify({ total: variants.length, variants: outReport }, null, 2),
);
console.log(
  JSON.stringify(
    {
      total: variants.length,
      byFmt: variants.reduce((a, v) => {
        a[v.formato] = (a[v.formato] || 0) + 1;
        return a;
      }, {}),
    },
    null,
    2,
  ),
);
