/**
 * Seed Hebert Excel — QUESTÕES EXCEL 2.pdf → trilha excel
 * 15×5 = 75; UUIDs c6 questões / c5 alts (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const decisoes = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_excel_decisoes.json"), "utf8"),
).rows;
const parsed = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_excel_parsed_pages.json"), "utf8"),
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `c6c6c6c6-0000-4000-8000-${pad(n)}`;
const A = (n) => `c5c5c5c5-0000-4000-8000-${pad(n)}`;
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const TRILHA = "a1a1a1a1-0000-4000-8000-000000000005";
const MOD = "a2a2a2a2-0000-4000-8000-000000000680";
const LICAO_START = 685;
const SLUG = "excel";

const KEY = {
  3: { ok: "B", drop: "E" },
  7: { ok: "B", drop: "E" },
  9: {
    ok: "D",
    lacuna: true,
    enunciado: "A função =MÍNIMO(B2:B8) retorna o ______ valor numérico do intervalo.",
  },
  10: { ok: "A" },
  13: { ok: "B", drop: "E" },
  14: { ok: "A" },
  15: { ok: "A" },
  18: { ok: "A" },
  19: { ok: "A", drop: "E" },
  20: { ok: "B", drop: "E" },
  21: { ok: "A" },
  22: { ok: "B", drop: "E" },
  23: { ok: "B", drop: "E" },
  24: { ok: "C", drop: "E" },
  25: { ok: "A" },
  26: { ok: "B", drop: "E" },
  27: { ok: "B", drop: "E" }, // 20+10*2=40
  29: { ok: "C", drop: "E" },
  30: { ok: "A" },
  31: { ok: "A", drop: "E" },
  32: { ok: "B", drop: "E" },
  33: { ok: "A" },
  34: { ok: "B", drop: "E" },
  35: { ok: "B", drop: "E" },
  36: { ok: "B", drop: "E" },
  37: { ok: "C", drop: "E" }, // 4 valores >10
  38: { ok: "A" },
  39: { ok: "D", drop: "E" }, // 30+40+50=120
  40: { ok: "C", drop: "E" },
  41: { ok: "A" },
  42: { ok: "B", drop: "E" },
  43: { ok: "B", drop: "E" },
  44: { ok: "B", drop: "E" },
  45: { ok: "B", drop: "E" },
  46: { ok: "B", drop: "E" },
  47: { ok: "A" },
  48: { ok: "A", drop: "E" }, // =$A4+C$2
  49: { ok: "A" },
  50: { ok: "B", drop: "E" },
  51: { ok: "B", drop: "E" },
  52: { ok: "B", drop: "E" }, // E falha → NÃO
  53: { ok: "A", drop: "E" }, // OU ok → OK
  54: { ok: "A" },
  55: { ok: "C", drop: "E" }, // 12+20=32
  56: { ok: "A", drop: "E" },
  57: { ok: "A" },
  58: { ok: "C", drop: "E" },
  59: { ok: "B", drop: "E" },
  60: { ok: "B", drop: "E" },
  61: { ok: "B" }, // ERRADO
  62: { ok: "C", drop: "E" },
  63: { ok: "A", drop: "E" },
  64: { ok: "A" },
  65: { ok: "A", drop: "E" },
  66: { ok: "A" },
  67: { ok: "A" },
  68: { ok: "A", drop: "E" },
  70: { ok: "A" },
  71: { ok: "C", drop: "E" },
  72: { ok: "A" },
  73: { ok: "D", drop: "E" },
  74: { ok: "B", drop: "E" },
  75: { ok: "B", drop: "E" },
  76: { ok: "A" },
  77: { ok: "C", drop: "E" },
  78: { ok: "B", drop: "E" },
  79: { ok: "B", drop: "E" },
  80: { ok: "A" },
  81: { ok: "A", drop: "E" },
  82: { ok: "B", drop: "E" },
  83: { ok: "A", drop: "E" },
  84: { ok: "B", drop: "E" },
  85: { ok: "A" },
  86: { ok: "B", drop: "E" },
  87: { ok: "B", drop: "E" },
};

const EXPLAIN = {
  3: "D7 = coluna D, linha 7.",
  7: ".xlsx é o formato padrão moderno da pasta de trabalho.",
  9: "MÍNIMO devolve o menor valor numérico do intervalo.",
  10: "SOMA aceita intervalos como argumento.",
  13: "Clique na letra do cabeçalho para selecionar a coluna inteira.",
  14: "Clicar no número da linha seleciona a linha inteira.",
  15: "A célula guarda texto, números, datas, lógicos ou fórmulas.",
  18: "A célula mostra o resultado; a barra guarda a fórmula.",
  19: "Quebrar Texto Automaticamente mostra o texto em várias linhas na célula.",
  20: "Duplo clique na borda da coluna ajusta a largura ao conteúdo.",
  21: "Mesclar combina duas ou mais células em uma.",
  22: "Mesclar e Centralizar une células e centraliza o conteúdo.",
  23: "SOMA(C2:C6) soma de C2 até C6 inclusive.",
  24: "Intervalo contínuo usa dois pontos: A1:A10.",
  25: "Dá para editar o conteúdo na barra de fórmulas.",
  26: "F2 entra no modo de edição da célula ativa.",
  27: "Multiplicação tem precedência: 20+10*2 = 40.",
  29: "15>=10 → APROVADO.",
  30: "OU é verdadeiro se pelo menos uma condição for verdadeira.",
  31: "E exige que todas as condições sejam verdadeiras.",
  32: "6,5 < 7 → Reprovado.",
  33: "Os ramos do SE mudam conforme o valor de A1.",
  34: "MÍNIMO(A1:B1) devolve o menor entre 12 e 8.",
  35: "CONT.SE conta células que atendem a um critério.",
  36: "Há dois valores iguais a 9 → 2.",
  37: "Valores >10: 12,18,25,30 → 4.",
  38: "SOMASE soma só o que passa no critério.",
  39: "30+40+50 = 120.",
  40: "Vários critérios → SOMASES.",
  41: "Fórmulas podem referenciar outras planilhas da pasta.",
  42: "Referências relativas ajustam ao copiar: A2+B2 → A3+B3.",
  43: "$A$1 fica fixo; B1 ajusta para B2.",
  44: "$ fixa linha e/ou coluna na referência.",
  45: "$C7: coluna absoluta, linha relativa.",
  46: "D$9: coluna relativa, linha absoluta.",
  47: "$B$4 permanece em B4 ao copiar a fórmula.",
  48: "De C3 para D4: $A3→$A4 e B$2→C$2.",
  49: "SE pode combinar com E, OU, CONT.SE etc.",
  50: "6 não ≥7, mas ≥5 → B.",
  51: "SE dentro de SE = SE aninhado.",
  52: "E(A1>=70;B1>=70) falha (60<70) → NÃO.",
  53: "OU: A1>=70 é verdadeiro → OK.",
  54: "Função E: todas verdadeiras → VERDADEIRO.",
  55: "12+20 = 32.",
  56: "Somar salários por critério de nome → SOMASE.",
  57: "CONT.VALORES conta células preenchidas, inclusive texto.",
  58: "& concatena textos.",
  59: "João + espaço + Silva.",
  60: "ARRED arredonda conforme as casas pedidas.",
  61: "Mudar casas decimais na exibição não altera o valor armazenado.",
  62: "Com 2 casas, 15,6789 aparece como 15,67.",
  63: "Formatação condicional muda a aparência conforme regras/valores.",
  64: "Classificar organiza em ordem crescente ou decrescente.",
  65: "Filtro exibe só as linhas que atendem ao critério.",
  66: "Excluir coluna desloca dados e pode quebrar referências.",
  67: "O Excel tenta ajustar a fórmula após exclusão de coluna.",
  68: "Inserir como Tabela do Excel estrutura o intervalo.",
  70: "Absoluta e relativa podem coexistir na mesma fórmula.",
  71: "Taxa fixa em $F$1: =B2*$F$1.",
  72: "SOMASES aceita vários intervalos de critérios.",
  73: "OU(..., E(...)) fica verdadeiro → 100.",
  74: "A1>10 e B1≤10 → Y.",
  75: "A1 vazio → SEM DADO.",
  76: "Dá para testar célula vazia com condição lógica.",
  77: "E exige as duas condições para AUTORIZADO.",
  78: "$A$1 absoluta; B$2 e $C3 mistas; D4 relativa.",
  79: "SOMA(A1:A5;C1:C5) soma os dois intervalos.",
  80: "MÉDIA ignora vazias (não as trata como zero).",
  81: "Divisão por zero → #DIV/0!.",
  82: "#REF! = referência inválida/inexistente.",
  83: "#NOME? = nome/função não reconhecido.",
  84: "Vários critérios em massa → SOMASES.",
  85: "CONT.SES conta com múltiplos critérios.",
  86: "ALTO se CONT.SE>3 valores acima de 100.",
  87: "Média condicional por região → MÉDIASE.",
};

function cleanText(t) {
  return String(t)
    .replace(/^QUESTÃO\s+\d+\s*/i, "")
    .replace(/^Julgue o item:\s*/i, "")
    .replace(/\s+-\s+/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function pickAlts(page, meta, formato) {
  const src = parsed[String(page)];
  if (!src) throw new Error(`missing page ${page}`);
  if (formato === "verdadeiro_falso") {
    const v = meta.ok === "A";
    return [
      { texto: "Verdadeiro", correta: v, ordem: 0 },
      { texto: "Falso", correta: !v, ordem: 1 },
    ];
  }
  let alts = src.alts.filter((a) => a.letter !== (meta.drop || ""));
  if (alts.length > 4) {
    const correct = alts.find((a) => a.letter === meta.ok);
    const wrongs = alts.filter((a) => a.letter !== meta.ok).slice(0, 3);
    alts = [correct, ...wrongs];
  }
  return alts.map((a, i) => ({
    texto: cleanText(a.text),
    correta: a.letter === meta.ok,
    ordem: i,
  }));
}

const selected = decisoes.filter(
  (r) => (r.decisao === "nova" || r.decisao === "variante") && KEY[r.pagina],
);

const ORDER = [
  // L0 interface base
  3, 7, 13, 14, 15,
  // L1 formatação / edição
  18, 19, 20, 25, 26,
  // L2 mesclar + SOMA/intervalo + precedência
  9, 10, 21, 22, 27,
  // L3 SOMA notação + SE intro (≥3 de 9)
  23, 24, 29, 30, 31,
  // L4 SE casos + CONT.SE
  32, 33, 34, 35, 36,
  // L5 CONT.SE/SOMASE
  37, 38, 39, 40, 41,
  // L6 referências relativas/absolutas
  42, 43, 44, 45, 46,
  // L7 absoluta + SE aninhado
  47, 48, 49, 50, 51,
  // L8 E/OU + SOMASE caso (≥3 de 38)
  52, 53, 54, 55, 56,
  // L9 texto, ARRED, formatação
  57, 58, 59, 60, 61,
  // L10 display + filtro + tabela
  62, 63, 64, 65, 68,
  // L11 exclusão + mistas avançadas
  66, 67, 70, 71, 72,
  // L12 SE composto
  73, 74, 75, 76, 77,
  // L13 refs + SOMA multi + MÉDIA
  78, 79, 80, 81, 82,
  // L14 erros + multi-critério + MÉDIASE
  83, 84, 85, 86, 87,
];

const selectedPages = new Set(selected.map((s) => s.pagina));
const ordered = [];
for (const p of ORDER) {
  if (selectedPages.has(p) && !ordered.includes(p)) ordered.push(p);
}
for (const s of selected) {
  if (!ordered.includes(s.pagina)) ordered.push(s.pagina);
}
while (ordered.length % 5 !== 0) ordered.pop();
if (ordered.length !== 75) {
  console.warn("expected 75 got", ordered.length);
}

const byPage = Object.fromEntries(selected.map((s) => [s.pagina, s]));

const LESSON_TITLES = [
  "Células, arquivos e seleção",
  "Edição e formatação de células",
  "Mesclar, mínimo e precedência",
  "Intervalos, SOMA e lógica OU/E",
  "SE, MÍNIMO e CONT.SE",
  "CONT.SE, SOMASE e outras planilhas",
  "Referências relativas e absolutas",
  "Cópias mistas e SE aninhado",
  "E, OU e SOMASE na prática",
  "Texto, ARRED e valor vs exibição",
  "Filtro, classificação e Tabela",
  "Exclusões e taxa absoluta",
  "SE composto e célula vazia",
  "Tipos de referência e erros",
  "SOMASES, CONT.SES e MÉDIASE",
];

const chunks = [];
for (let i = 0; i < ordered.length; i += 5) chunks.push(ordered.slice(i, i + 5));

let qSeq = 1;
let aSeq = 1;
const lines = [];
const push = (...xs) => lines.push(...xs);
const report = { lessons: [], questions: [] };
const pageToQid = {};

push(`-- Seed Hebert: QUESTÕES EXCEL 2.pdf → trilha excel
-- 15 lições × 5 = 75; MC 4 opções; lacuna/VF conforme KEY
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD}', '${TRILHA}', '5. Excel na prática (Hebert)', 'Fórmulas, SE/E/OU, referências $, CONT.SE/SOMASE e erros', 4, '📊')
ON CONFLICT (id) DO NOTHING;
`);

const licaoRows = [];
const quizRows = [];
for (let i = 0; i < chunks.length; i++) {
  const lid = LICAO_START + i;
  licaoRows.push(
    `  ('${LICAO(lid)}', '${MOD}', '${esc(LESSON_TITLES[i])}', 'lesson', ${i}, true, '📊')`,
  );
  quizRows.push(`  ('${QUIZ(lid)}', '${LICAO(lid)}', 20, 6)`);
}
push(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES`);
push(licaoRows.join(",\n"));
push(`ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;
`);
push(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES`);
push(quizRows.join(",\n"));
push(`ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;
`);

const qRows = [];
const aRows = [];

for (let li = 0; li < chunks.length; li++) {
  const lid = LICAO_START + li;
  const quizId = QUIZ(lid);
  const lessonRep = { titulo: LESSON_TITLES[li], pages: chunks[li], qids: [] };

  chunks[li].forEach((page, ordem) => {
    const meta = KEY[page];
    const dec = byPage[page];
    let tipo = meta.tipo || dec.formato;
    if (meta.lacuna) tipo = "complete_lacuna";
    if (
      !meta.tipo &&
      !meta.lacuna &&
      (parsed[String(page)].alts || []).length <= 2 &&
      /CERTO|ERRADO/i.test((parsed[String(page)].alts[0] || {}).text || "")
    ) {
      tipo = "verdadeiro_falso";
    }

    const enunciado = cleanText(meta.enunciado || parsed[String(page)].enunciado);
    const explicacao = meta.explicacao || EXPLAIN[page] || "Revise o conceito no Excel.";
    const dif = tipo === "resposta_digitada" ? "basico" : dec.nivel || "basico";
    const qid = Q(qSeq);
    pageToQid[page] = { qid, qSeq, tipo, lesson: li };
    qSeq += 1;
    lessonRep.qids.push(qid);
    qRows.push(
      `  ('${qid}', '${quizId}', '${SLUG}', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '📊', '${dif}')`,
    );
    const alts = pickAlts(page, meta, tipo);
    if (!alts.some((a) => a.correta)) throw new Error(`no correct alt page ${page}`);
    for (const alt of alts) {
      aRows.push(
        `  ('${A(aSeq++)}', '${qid}', '${esc(alt.texto)}', ${alt.correta}, ${alt.ordem})`,
      );
    }
    report.questions.push({
      page,
      qid,
      tipo,
      dif,
      conceito: dec.conceito,
      lesson: LESSON_TITLES[li],
      lessonIdx: li,
    });
  });
  report.lessons.push(lessonRep);
}

push(`INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES`);
push(qRows.join(",\n"));
push(`ON CONFLICT (id) DO NOTHING;
`);
push(`INSERT INTO alternativas (id, questao_id, texto, correta, ordem) VALUES`);
push(aRows.join(",\n"));
push(`ON CONFLICT (id) DO NOTHING;
`);
push(`COMMIT;
`);

const outSql = path.join(ROOT, "supabase/migrations/20260824_seed_hebert_excel.sql");
fs.writeFileSync(outSql, lines.join("\n"));
fs.writeFileSync(
  path.join(ATIV, "_hebert_excel_seed_report.json"),
  JSON.stringify(
    {
      migration: "supabase/migrations/20260824_seed_hebert_excel.sql",
      total_questoes: report.questions.length,
      licoes: report.lessons.length,
      pageToQid,
      ...report,
    },
    null,
    2,
  ),
);

console.log(
  JSON.stringify(
    {
      questoes: report.questions.length,
      licoes: report.lessons.length,
      alts: aSeq - 1,
      tipos: report.questions.reduce((a, q) => {
        a[q.tipo] = (a[q.tipo] || 0) + 1;
        return a;
      }, {}),
      file: outSql,
    },
    null,
    2,
  ),
);
