/**
 * Seed Hebert Word — QUESTÕES WORD.pdf → trilha word
 * 15×5 = 75 (nova+variante das decisões); UUIDs d7/d6 (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const decisoes = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_word_decisoes.json"), "utf8"),
).rows;
const parsed = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_word_parsed_pages.json"), "utf8"),
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `d7d7d7d7-0000-4000-8000-${pad(n)}`;
const A = (n) => `d6d6d6d6-0000-4000-8000-${pad(n)}`;
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const TRILHA = "a1a1a1a1-0000-4000-8000-000000000004";
const MOD = "a2a2a2a2-0000-4000-8000-000000000670";
const LICAO_START = 670;
const SLUG = "word";

/** BR Word: Ctrl+T = selecionar tudo */
const KEY = {
  3: { ok: "A" },
  4: {
    ok: "B",
    lacuna: true,
    enunciado:
      "O alinhamento que deixa as margens esquerda e direita do parágrafo alinhadas chama-se _____.",
  },
  5: { ok: "A", drop: "E" },
  6: { ok: "B" },
  7: { ok: "B", drop: "E" },
  8: { ok: "A" },
  9: { ok: "B", drop: "E" }, // Ctrl+T (PT-BR)
  10: { ok: "A", drop: "E" },
  11: { ok: "B" },
  12: { ok: "B", drop: "E" },
  14: { ok: "B", drop: "E" },
  15: {
    ok: "C",
    lacuna: true,
    enunciado:
      "A informação na região inferior das páginas pelo recurso específico do Word é o _____.",
  },
  16: { ok: "A" },
  17: { ok: "A", drop: "E" },
  18: { ok: "A" },
  19: { ok: "C", drop: "E" },
  20: { ok: "A" },
  21: { ok: "A", drop: "E" },
  23: { ok: "B", drop: "E" },
  24: {
    tipo: "ordenacao_blocos",
    blocos: ["Colar (Ctrl+V)", "Desfazer (Ctrl+Z)", "Copiar (Ctrl+C)", "Recortar (Ctrl+X)"],
    enunciado: "Ordene as funções na sequência: Colar → Desfazer → Copiar → Recortar (atalhos padrão):",
    explicacao: "Colar=Ctrl+V; Desfazer=Ctrl+Z; Copiar=Ctrl+C; Recortar=Ctrl+X.",
  },
  25: { ok: "A" },
  27: { ok: "B", drop: "E" },
  28: { ok: "A" },
  29: {
    ok: "B",
    lacuna: true,
    enunciado:
      "Para um sumário automático adequado, os títulos devem usar _____.",
  },
  30: { ok: "A", drop: "E" },
  31: { ok: "B" },
  32: { ok: "B", drop: "E" },
  33: { ok: "A" },
  34: { ok: "A", drop: "E" },
  35: { ok: "B" },
  36: { ok: "A", drop: "E" },
  37: { ok: "A" },
  38: { ok: "A", drop: "E" },
  39: { ok: "B" },
  40: { ok: "A", drop: "E" },
  41: { ok: "A" },
  42: { ok: "A", drop: "E" },
  43: {
    ok: "B",
    lacuna: true,
    enunciado:
      "A ferramenta do Word para examinar ortografia e gramática chama-se _____.",
  },
  44: { ok: "B" },
  45: { ok: "A", drop: "E" },
  46: { ok: "A" },
  47: {
    ok: "B",
    lacuna: true,
    enunciado: "Unir duas ou mais células adjacentes de uma tabela chama-se _____.",
  },
  48: { ok: "A" },
  49: { ok: "A", drop: "E" },
  50: { ok: "C", drop: "E" },
  51: { ok: "A" },
  52: { ok: "A", drop: "E" },
  53: { ok: "A" },
  54: { ok: "B", drop: "E" },
  55: { ok: "A" },
  57: { ok: "B", drop: "E" },
  58: { ok: "A" },
  59: { ok: "B", drop: "E" },
  60: { ok: "A" },
  62: { ok: "A" },
  64: { ok: "A" },
  65: { ok: "B", drop: "E" },
  66: { ok: "A" },
  67: { ok: "A", drop: "E" },
  68: { ok: "A" },
  69: { ok: "A", drop: "E" },
  70: { ok: "A" },
  71: { ok: "B", drop: "E" },
  72: { ok: "A" },
  73: { ok: "A", drop: "E" },
  74: { ok: "A" },
  75: { ok: "A", drop: "E" },
  76: {
    tipo: "ordenacao_blocos",
    blocos: [
      "Definir o documento principal",
      "Selecionar ou criar a fonte de dados",
      "Inserir campos de mesclagem",
      "Concluir a mesclagem",
    ],
    enunciado: "Ordene as etapas conceituais de uma Mala Direta:",
    explicacao: "Documento principal → fonte de dados → campos → concluir mesclagem.",
  },
  77: { ok: "A", drop: "E" },
  78: { ok: "A" },
  79: { ok: "A", drop: "E" },
  80: { ok: "B" },
  81: { ok: "A" },
  82: { ok: "A" },
  83: { ok: "A" },
};

const EXPLAIN = {
  3: "Ctrl+B aplica/remove negrito (atalho padrão internacional; no Word PT-BR também usado).",
  4: "Justificado alinha as duas margens do parágrafo.",
  5: "Quebra de página insere página nova sem Enter repetido.",
  6: "Enter cria parágrafo (ou quebra de linha com Shift+Enter), não página.",
  7: "Localizar procura conteúdo no documento.",
  8: "Localizar e Substituir troca uma sequência por outra.",
  9: "No Word em português (Brasil), Ctrl+T seleciona tudo.",
  10: "Marcadores criam lista com símbolos.",
  11: "Lista numerada não se limita a 1–10.",
  12: "Tabelas ficam na guia Inserir.",
  14: "Cabeçalho repete conteúdo no topo das páginas.",
  15: "Rodapé fica na região inferior das páginas.",
  16: "Cabeçalho/rodapé aceitam texto, números e imagens.",
  17: "Ctrl+Z desfaz a última ação.",
  18: "Refazer reaplica o que foi desfeito (quando disponível).",
  19: ".docx é o formato moderno padrão do Word.",
  20: ".docx usa Office Open XML.",
  21: "Zoom só altera a visualização na tela.",
  23: "Paisagem = página na horizontal.",
  25: "Na impressão dá para escolher páginas específicas.",
  27: "Estilos aplicam conjuntos predefinidos de formatação.",
  28: "Estilos de título alimentam o sumário automático.",
  29: "Sumário automático depende de estilos de título.",
  30: "Título 1/2/3 estruturam a hierarquia e o sumário.",
  31: "Negrito manual não vira estilo Título automaticamente.",
  32: "Quebra de seção permite layouts diferentes por trecho.",
  33: "Seções podem ter orientações distintas.",
  34: "Paisagem só em uma página exige quebras de seção.",
  35: "Quebra de página ≠ quebra de seção.",
  36: "Controlar Alterações registra modificações para revisão.",
  37: "Com o controle ativo, dá para aceitar/rejeitar depois.",
  38: "Comentários servem para observações e sugestões.",
  39: "Excluir comentário não é rejeitar alteração.",
  40: "Pincel copia formatação de um trecho para outro.",
  41: "Pincel transfere fonte, tamanho, estilo etc.",
  42: "Navegação percorre títulos e trechos em docs longos.",
  43: "No Word atual, o recurso chama-se Editor (ortografia/gramática).",
  44: "Ortografia não garante correção factual/conteúdo.",
  45: "Mala Direta gera documentos personalizados em massa.",
  46: "Usa fonte de dados (nomes, endereços…) na mesclagem.",
  47: "Mesclar células une células adjacentes.",
  48: "Mesclar transforma várias células em uma.",
  49: "Converter texto em tabela usa separadores (tab etc.).",
  50: "Nota de rodapé fica no rodapé da página correspondente.",
  51: "Nota de rodapé e nota de fim diferem na localização.",
  52: "Quebra automática define como o texto flui em torno da imagem.",
  53: "Dá para configurar texto ao redor da imagem.",
  54: "Margens são o espaço entre conteúdo e bordas da página.",
  55: "Seções permitem cabeçalhos/rodapés diferentes.",
  57: "Estilos de título + lista multinível numeram hierarquia.",
  58: "Lista multinível com estilos estrutura a numeração.",
  59: "Cabeçalhos vinculados (Vincular ao Anterior) sincronizam seções.",
  60: "Desative Vincular ao Anterior para cabeçalhos independentes.",
  62: "Quebra de seção permite layouts distintos por parte.",
  64: "Após mudar títulos/páginas, atualize o sumário.",
  65: "Lista de figuras usa legendas nas ilustrações.",
  66: "Legendas estruturam índice/lista de ilustrações.",
  67: "Campos inserem/atualizam informações dinâmicas.",
  68: "Campos servem a numeração, referências etc.",
  69: "Referência cruzada aponta dinamicamente a outro elemento.",
  70: "A referência pode atualizar se o alvo mudar.",
  71: "Há recursos para restringir edição/proteger o doc.",
  72: "Restringir edição ≠ criptografar com senha de abertura.",
  73: "Use Controlar Alterações para revisar modificações.",
  74: "Aceitar e rejeitar são operações distintas.",
  75: "Campo de mesclagem traz o valor da fonte de dados.",
  77: "Cole mantendo só o texto para limpar formatação estranha.",
  78: "Opções de colagem controlam se a formatação vem junto.",
  79: "Use quebras/configurações de parágrafo, não Enter à toa.",
  80: "Enter repetido é má prática estrutural.",
  81: "AutoTexto guarda entradas reutilizáveis.",
  82: "Hifenização parte palavras no fim da linha.",
  83: "Sinônimos sugere palavras de sentido semelhante.",
};

function cleanText(t) {
  return String(t)
    .replace(/^Questão\s+\d+\s*[—\-]\s*[^\n]*?\s*/i, "")
    .replace(/^Múltipla escolha\s*/i, "")
    .replace(/\s+-\s+/g, "-")
    .replace(/\s+/g, " ")
    .replace(/\s*Gabarito:\s*[A-E]\s*$/i, "")
    .trim();
}

function pickAlts(page, meta, formato) {
  const src = parsed[String(page)];
  if (!src) throw new Error(`missing page ${page}`);
  if (meta.altsOverride) return meta.altsOverride;

  if (formato === "verdadeiro_falso") {
    const v = meta.ok === "A";
    return [
      { texto: "Verdadeiro", correta: v, ordem: 0 },
      { texto: "Falso", correta: !v, ordem: 1 },
    ];
  }
  if (meta.tipo === "ordenacao_blocos") {
    return meta.blocos.map((texto, i) => ({ texto, correta: true, ordem: i }));
  }

  let alts = src.alts.filter((a) => a.letter !== (meta.drop || ""));
  // page 9: D is broken "Ctrl + E E ) Ctrl + D" — drop D
  if (page === 9) alts = src.alts.filter((a) => a.letter !== "D" && a.letter !== "E");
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

/**
 * Temas amplos; mesmo conceito ≥3 lições de distância.
 */
const ORDER = [
  // L0 formatação base / página
  5, 6, 9, 10, 11,
  // L1 localizar + tabela guia + cabeçalho
  7, 8, 12, 14, 15,
  // L2 rodapé VF + desfazer + docx
  16, 17, 18, 19, 20,
  // L3 justificado (≥3 de alinhamentos gerais) + zoom + paisagem + atalhos
  3, 4, 21, 23, 24,
  // L4 imprimir + estilos intro
  25, 27, 28, 29, 30,
  // L5 negrito≠título + seção
  31, 32, 33, 34, 35,
  // L6 revisão
  36, 37, 38, 39, 40,
  // L7 pincel VF + navegação + ortografia
  41, 42, 43, 44, 45,
  // L8 mala + tabela mesclar
  46, 47, 48, 49, 50,
  // L9 notas + imagem + margens
  51, 52, 53, 54, 55,
  // L10 multinível + cabeçalho seções
  57, 58, 59, 60, 62,
  // L11 sumário VF + legendas + campos
  64, 65, 66, 67, 68,
  // L12 ref cruzada + proteção + revisão
  69, 70, 71, 72, 73,
  // L13 aceitar/rejeitar + mala ordem + colar
  74, 75, 76, 77, 78,
  // L14 estrutura + Autotexto + hifen + sinônimos
  79, 80, 81, 82, 83,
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
  console.warn("expected 75 got", ordered.length, "missing", [...selectedPages].filter((p) => !ordered.includes(p)));
}

const byPage = Object.fromEntries(selected.map((s) => [s.pagina, s]));

const LESSON_TITLES = [
  "Páginas, seleção e listas",
  "Localizar, tabelas e cabeçalho",
  "Rodapé, desfazer e arquivos",
  "Formatação, zoom e atalhos",
  "Impressão e estilos",
  "Títulos, seções e orientação",
  "Revisão e comentários",
  "Pincel, navegação e ortografia",
  "Mala direta e células",
  "Notas, imagens e margens",
  "Numeração e cabeçalhos por seção",
  "Sumário, legendas e campos",
  "Referências e proteção",
  "Mesclagem e colagem",
  "Estrutura, AutoTexto e idioma",
];

const chunks = [];
for (let i = 0; i < ordered.length; i += 5) chunks.push(ordered.slice(i, i + 5));

let qSeq = 1;
let aSeq = 1;
const lines = [];
const push = (...xs) => lines.push(...xs);
const report = { lessons: [], questions: [] };
const pageToQid = {};

push(`-- Seed Hebert: QUESTÕES WORD.pdf → trilha word
-- 15 lições × 5 = 75; MC 4 opções; lacuna/VF/ordenação conforme KEY
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD}', '${TRILHA}', '5. Word na prática (Hebert)', 'Formatação, seções, revisão, mala direta e estrutura', 4, '📝')
ON CONFLICT (id) DO NOTHING;
`);

const licaoRows = [];
const quizRows = [];
for (let i = 0; i < chunks.length; i++) {
  const lid = LICAO_START + i;
  licaoRows.push(
    `  ('${LICAO(lid)}', '${MOD}', '${esc(LESSON_TITLES[i])}', 'lesson', ${i}, true, '📝')`,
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
    const explicacao = meta.explicacao || EXPLAIN[page] || "Revise o conceito no Word.";
    const dif = tipo === "resposta_digitada" ? "basico" : dec.nivel || "basico";
    const qid = Q(qSeq);
    pageToQid[page] = { qid, qSeq, tipo, lesson: li };
    qSeq += 1;
    lessonRep.qids.push(qid);
    qRows.push(
      `  ('${qid}', '${quizId}', '${SLUG}', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '📝', '${dif}')`,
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

const outSql = path.join(ROOT, "supabase/migrations/20260823_seed_hebert_word.sql");
fs.writeFileSync(outSql, lines.join("\n"));
fs.writeFileSync(
  path.join(ATIV, "_hebert_word_seed_report.json"),
  JSON.stringify(
    {
      migration: "supabase/migrations/20260823_seed_hebert_word.sql",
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
