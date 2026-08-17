/**
 * Seed Hebert PowerPoint — QUESTÕES POWER POINT.pdf → trilha powerpoint
 * 20×5 = 100 (101 candidatas; clones 57/106 fora). UUIDs b7 qs / b6 alts.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const decisoes = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_ppt_decisoes.json"), "utf8"),
).rows;
const parsed = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_ppt_parsed_pages.json"), "utf8"),
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `b7b7b7b7-0000-4000-8000-${pad(n)}`;
const A = (n) => `b6b6b6b6-0000-4000-8000-${pad(n)}`;
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const TRILHA = "a1a1a1a1-0000-4000-8000-000000000006";
const MOD = "a2a2a2a2-0000-4000-8000-000000000690";
const LICAO_START = 705;
const SLUG = "powerpoint";

/** @type {Record<number, {ok:string, drop?:string, lacuna?:boolean, enunciado?:string, tipo?:string, explicacao?:string}>} */
const KEY = {
  2: {
    ok: "B",
    drop: "E",
    lacuna: true,
    enunciado:
      "No PowerPoint, o conjunto de cores, fontes e efeitos visuais padronizados chama-se ______.",
  },
  3: { ok: "C", drop: "E" },
  4: { ok: "B", drop: "E" },
  5: {
    ok: "D",
    drop: "E",
    lacuna: true,
    enunciado:
      "Para iniciar a apresentação a partir do slide atual, usa-se a tecla ______.",
  },
  6: { ok: "A", drop: "E" },
  7: { ok: "B", drop: "E" },
  8: { ok: "C", drop: "E" },
  9: { ok: "C", drop: "E" },
  10: {
    ok: "A",
    drop: "E",
    lacuna: true,
    enunciado:
      "O recurso para digitar texto livre em qualquer ponto do slide é a ______.",
  },
  11: { ok: "B", drop: "E" },
  12: { ok: "A", drop: "E" },
  13: {
    ok: "B",
    drop: "E",
    lacuna: true,
    enunciado:
      "O modo que mostra miniaturas de vários slides ao mesmo tempo é a ______ de Slides.",
  },
  14: { ok: "B", drop: "E" },
  16: { ok: "A", drop: "E" },
  17: { ok: "D", drop: "E" }, // INCORRETA
  18: { ok: "A", drop: "E" },
  19: { ok: "B", drop: "E" },
  20: { ok: "B", drop: "E" },
  21: { ok: "C", drop: "E" },
  22: { ok: "A", drop: "E" },
  23: { ok: "A", drop: "E" },
  24: { ok: "B", drop: "E" },
  25: { ok: "A", drop: "E" },
  26: {
    ok: "B",
    drop: "E",
    lacuna: true,
    enunciado:
      "Dados numéricos representados por categorias e séries no slide usam um ______.",
  },
  27: { ok: "A", drop: "E" },
  28: { ok: "B", drop: "E" },
  29: { ok: "A", drop: "E" },
  30: { ok: "B", drop: "E" },
  31: { ok: "E", drop: "D" }, // Todas — keep E
  32: { ok: "A", drop: "E" },
  33: { ok: "A", drop: "E" },
  34: { ok: "C", drop: "E" },
  35: { ok: "A", drop: "E" },
  36: { ok: "B", drop: "E" },
  37: { ok: "A", drop: "E" },
  38: { ok: "B", drop: "E" },
  39: { ok: "B", drop: "E" },
  40: { ok: "A", drop: "E" },
  41: { ok: "A", drop: "E" },
  42: { ok: "A", drop: "E" },
  43: { ok: "B", drop: "E" },
  44: { ok: "A", drop: "E" },
  45: { ok: "A", drop: "E" },
  46: { ok: "A", drop: "E" },
  47: { ok: "A", drop: "E" },
  48: { ok: "A", drop: "E" },
  49: { ok: "A", drop: "E" },
  50: { ok: "A", drop: "E" },
  51: { ok: "A", drop: "E" },
  52: { ok: "A", drop: "E" },
  53: { ok: "B", drop: "E" },
  54: { ok: "A", drop: "E" },
  55: { ok: "A", drop: "E" },
  56: { ok: "B", drop: "E" },
  59: { ok: "B", drop: "E" },
  60: { ok: "A", drop: "E" },
  61: { ok: "A", drop: "E" },
  62: { ok: "A", drop: "E" },
  63: { ok: "A", drop: "E" },
  64: { ok: "A", drop: "E" },
  65: { ok: "B", drop: "E" },
  66: { ok: "B", drop: "E" },
  67: { ok: "A", drop: "E" },
  68: { ok: "A", drop: "E" },
  69: { ok: "A", drop: "E" },
  70: { ok: "A", drop: "E" },
  71: { ok: "E", drop: "C" }, // Todas
  72: { ok: "A", drop: "E" },
  73: { ok: "A", drop: "E" },
  74: { ok: "A", drop: "E" },
  75: { ok: "A", drop: "E" },
  76: { ok: "A", drop: "E" },
  77: { ok: "A", drop: "E" },
  78: { ok: "A", drop: "E" },
  79: { ok: "C", drop: "E" },
  80: { ok: "A", drop: "E" },
  81: { ok: "A", drop: "E" },
  82: { ok: "A", drop: "E" },
  83: { ok: "A", drop: "E" },
  84: { ok: "A", drop: "E" },
  85: { ok: "A", drop: "E" },
  86: { ok: "A", drop: "E" },
  87: { ok: "E", drop: "A" }, // salvar — keep E
  88: { ok: "A", drop: "E" },
  89: { ok: "D", drop: "E" },
  90: { ok: "C", drop: "E" },
  91: { ok: "A", drop: "E" },
  92: { ok: "A", drop: "E" },
  93: { ok: "B", drop: "E" },
  94: { ok: "B", drop: "E" },
  95: { ok: "A", drop: "E" },
  96: { ok: "B", drop: "E" },
  97: { ok: "D", drop: "E" },
  98: { ok: "E", drop: "A" }, // após conclusão do anterior
  99: { ok: "D", drop: "E" },
  100: { ok: "E", drop: "A" },
  101: { ok: "B", drop: "E" },
  102: { ok: "D", drop: "E" },
  103: { ok: "D", drop: "E" },
  104: { ok: "B", drop: "E" },
  105: { ok: "D", drop: "E" },
};

const EXPLAIN = {
  2: "Tema define cores, fontes e efeitos de forma padronizada.",
  3: "Layout é a estrutura predefinida de espaços no slide.",
  4: "F5 inicia a apresentação desde o primeiro slide.",
  5: "Shift+F5 começa a partir do slide atual.",
  6: "Ctrl+D duplica o objeto selecionado.",
  7: "Ctrl+M insere um novo slide.",
  8: "O slide selecionado pode ser excluído (Delete/Backspace, conforme contexto).",
  9: "Transição = passagem entre slides; animação = efeitos em objetos.",
  10: "Caixa de Texto permite digitar texto em qualquer ponto.",
  11: "Imagens (e outros objetos) podem ser redimensionadas e reposicionadas.",
  12: "Orientação/tamanho do slide fica em Tamanho do Slide.",
  13: "Classificação de Slides mostra miniaturas lado a lado.",
  14: "Nesse modo dá para reordenar os slides arrastando.",
  16: "Tema aplica aparência geral a vários slides.",
  17: "Aplicar tema não elimina obrigatoriamente todo o conteúdo — essa é a INCORRETA.",
  18: "Ferramentas de imagem incluem cortar/ajustar a foto.",
  19: "Cortar (crop) remove visualmente partes da imagem.",
  20: "Agrupar trata vários objetos como uma unidade.",
  21: "Desagrupar permite editar um objeto do grupo.",
  22: "SmartArt cria diagramas de informação.",
  23: "Hierarquia de cargos → SmartArt.",
  24: "WordArt aplica estilos e efeitos a texto.",
  25: "Tabelas ficam na guia Inserir.",
  26: "Gráfico representa dados numericamente.",
  27: "Os dados do gráfico podem ser editados na planilha embutida.",
  28: "É possível mudar o tipo de gráfico depois de inserido.",
  29: "Hiperlink/ação mostra conteúdo ao clicar.",
  30: "Hiperlinks podem apontar para slides da própria apresentação.",
  31: "Web, slide, arquivo e e-mail são destinos possíveis.",
  32: "Pincel copia formatação de um objeto para outro.",
  33: "Painel de Animação controla a ordem dos efeitos.",
  34: "Ao clicar = executa no clique do apresentador.",
  35: "Com o anterior = simultâneo ao efeito anterior.",
  36: "Após o anterior = começa quando o anterior termina.",
  37: "Repetir faz o efeito rodar mais de uma vez.",
  38: "Transição age na passagem de um slide ao outro.",
  39: "Sim: cada slide pode ter transição própria.",
  40: "Aplicar a Todos replica a transição em todos os slides.",
  41: "Morph/Transformação suaviza movimento entre slides.",
  42: "Mestre padroniza layouts e elementos visuais.",
  43: "Mudanças no mestre afetam slides dos layouts associados.",
  44: "Logotipo padronizado → Mestre de Slides.",
  45: "Painel de Seleção lista e gerencia objetos do slide.",
  46: "Ajuda a achar objetos sobrepostos.",
  47: "Trazer para Frente/Enviar altera a ordem de camadas.",
  48: "Alinhar organiza objetos por regras de alinhamento.",
  49: "Distribuir Horizontalmente equaliza o espaçamento no eixo X.",
  50: "Guias e grade ajudam o posicionamento preciso.",
  51: "Ajustar à Grade encaixa objetos na grade.",
  52: "Notas do Apresentador são apoio ao orador.",
  53: "Notas apoiam o apresentador; não precisam aparecer ao público.",
  54: "Modo do Apresentador mostra slide atual e ferramentas.",
  55: "Dá para iniciar a apresentação a partir do slide desejado.",
  56: "Esc encerra o modo de apresentação.",
  59: "Avanço automático controla o tempo entre slides.",
  60: "Configura-se o início da reprodução do vídeo.",
  61: "Áudio tem opções de reprodução.",
  62: "Música pode tocar durante vários slides.",
  63: "Apresentação Personalizada usa um subconjunto de slides.",
  64: "Crie uma personalizada só com os slides do público.",
  65: "Permite sequência específica sem duplicar o arquivo.",
  66: "Ocultar Slide não exclui; só some na exibição normal.",
  67: "Ocultar mantém o slide no arquivo sem mostrar à turma.",
  68: "Zoom permite navegação mais dinâmica entre partes.",
  69: "Zoom de Resumo cria uma página inicial de navegação.",
  70: "Seções organizam grupos de slides.",
  71: "Seção pode ser renomeada, movida, excluída e usada para organizar.",
  72: "Crescimento ao longo do tempo → gráfico.",
  73: "É possível animar partes/elementos do gráfico.",
  74: "Compactar Mídia reduz o tamanho de áudio/vídeo no arquivo.",
  75: "A compactação pode reduzir o arquivo (com possível perda de qualidade).",
  76: "Compactar imagens alivia arquivos pesados de fotos.",
  77: "Remover Plano de Fundo isola o objeto da foto.",
  78: "PDF permite visualizar sem editar no PowerPoint.",
  79: ".pptx é a extensão moderna padrão.",
  80: ".ppsx abre diretamente em modo apresentação.",
  81: ".ppsx inicia a apresentação ao abrir.",
  82: ".pptm admite macros.",
  83: "Macros pedem formato .pptm.",
  84: "Verificação ortográfica aponta possíveis erros de escrita.",
  85: "Ctrl+Z desfaz.",
  86: "Ctrl+Y refaz/repete.",
  87: "Ctrl+S salva.",
  88: "Ctrl+P abre impressão.",
  89: "Ctrl+Shift+S → Salvar como.",
  90: "Ctrl+I aplica itálico.",
  91: "Animação no objeto; transição na passagem do slide.",
  92: "O slide pode usar outro mestre/layout.",
  93: "Slides podem herdar a estrutura do mestre/layout.",
  94: "Tema = aparência; mestre/layout = estrutura e espaços.",
  95: "Sequência Entrada/Ênfase/Saída → Painel de Animação.",
  96: "Ordem de vários objetos animados → Painel de Animação.",
  97: "Com o anterior = simultâneo ao efeito anterior.",
  98: "Após o anterior = inicia depois que o anterior termina.",
  99: "Logotipo em todos os slides → Mestre.",
  100: "Override local pode coexistir com o mestre, conforme o elemento.",
  101: "Grandes blocos temáticos → Seções.",
  102: "Sumário clicável → hiperlinks ou Zoom.",
  103: "Subconjunto de 80 slides → Apresentação Personalizada.",
  104: "Distribuir só para ver → PDF (ou similar).",
  105: "Pacote típico: Mestre + Seções + navegação.",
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

/** Espaçamento ≥3 lições entre formas do mesmo conceito (lacunas vs MC). */
const ORDER = [
  // L0 — interface e atalhos base
  3, 4, 6, 7, 8,
  // L1 — tema, layout, texto, orientação
  2, 10, 11, 12, 16,
  // L2 — classificação, transição×animação
  9, 13, 14, 38, 39,
  // L3 — imagens e agrupamento
  18, 19, 20, 21, 32,
  // L4 — SmartArt, WordArt, tabela, gráfico
  22, 23, 24, 25, 26,
  // L5 — gráfico/hiperlink/tema incorreta
  17, 27, 28, 29, 30,
  // L6 — animação timing
  33, 34, 35, 36, 37,
  // L7 — transição Morph + aplicar todos + F5 lacuna reforço espaçado
  5, 40, 41, 55, 56,
  // L8 — mestre
  42, 43, 44, 92, 93,
  // L9 — seleção, camadas, alinhamento
  45, 46, 47, 48, 49,
  // L10 — grade, notas, apresentador
  50, 51, 52, 53, 54,
  // L11 — mídia e avanço
  59, 60, 61, 62, 31,
  // L12 — personalizada e ocultar
  63, 64, 65, 66, 67,
  // L13 — zoom, seções
  68, 69, 70, 71, 101,
  // L14 — compactar, fundo, export
  72, 73, 74, 75, 76,
  // L15 — formatos de arquivo
  77, 78, 79, 80, 81,
  // L16 — macros, ortografia, atalhos Office
  82, 83, 84, 85, 86,
  // L17 — mais atalhos + distinção anim/trans
  87, 88, 89, 90, 91,
  // L18 — painel animação casos + mestre eco
  94, 95, 96, 97, 98,
  // L19 — síntese navegação/pacote (inclui 105; 104 também)
  100, 102, 103, 104, 105,
];

const selectedPages = new Set(selected.map((s) => s.pagina));
const ordered = [];
for (const p of ORDER) {
  if (selectedPages.has(p) && !ordered.includes(p)) ordered.push(p);
}
for (const s of selected) {
  if (!ordered.includes(s.pagina)) ordered.push(s.pagina);
}
while (ordered.length > 100) ordered.pop();
while (ordered.length % 5 !== 0) ordered.pop();
if (ordered.length !== 100) {
  console.warn("expected 100 got", ordered.length);
}

const byPage = Object.fromEntries(selected.map((s) => [s.pagina, s]));

const LESSON_TITLES = [
  "Slides, atalhos e exclusão",
  "Tema, texto e orientação",
  "Classificação e transições",
  "Imagens, grupo e formatação",
  "SmartArt, WordArt e gráficos",
  "Hiperlinks e dados do gráfico",
  "Painel e tempos de animação",
  "Transições Morph e Esc",
  "Mestre de Slides",
  "Seleção, camadas e alinhamento",
  "Grade, notas e apresentador",
  "Mídia e avanço automático",
  "Personalizada e ocultar slide",
  "Zoom e seções",
  "Compactação e gráficos avançados",
  "Exportação e extensões",
  "Macros, ortografia e desfazer",
  "Atalhos e animação na prática",
  "Tema, mestre e painel na prática",
  "Navegação e entrega da apresentação",
];

const chunks = [];
for (let i = 0; i < ordered.length; i += 5) chunks.push(ordered.slice(i, i + 5));

let qSeq = 1;
let aSeq = 1;
const lines = [];
const push = (...xs) => lines.push(...xs);
const report = { lessons: [], questions: [] };
const pageToQid = {};

push(`-- Seed Hebert: QUESTÕES POWER POINT.pdf → trilha powerpoint
-- 20 lições × 5 = 100; MC 4 opções; lacunas conforme KEY
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD}', '${TRILHA}', '4. PowerPoint na prática (Hebert)', 'Mestre, animações, personalizada, mídia, Zoom/Seções e formatos', 3, '📽️')
ON CONFLICT (id) DO NOTHING;
`);

const licaoRows = [];
const quizRows = [];
for (let i = 0; i < chunks.length; i++) {
  const lid = LICAO_START + i;
  licaoRows.push(
    `  ('${LICAO(lid)}', '${MOD}', '${esc(LESSON_TITLES[i])}', 'lesson', ${i}, true, '📽️')`,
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

    const enunciado = cleanText(meta.enunciado || parsed[String(page)].enunciado);
    const explicacao = meta.explicacao || EXPLAIN[page] || "Revise o conceito no PowerPoint.";
    const dif = tipo === "resposta_digitada" ? "basico" : dec.nivel || "basico";
    const qid = Q(qSeq);
    pageToQid[page] = { qid, qSeq, tipo, lesson: li };
    qSeq += 1;
    lessonRep.qids.push(qid);
    qRows.push(
      `  ('${qid}', '${quizId}', '${SLUG}', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '📽️', '${dif}')`,
    );
    const alts = pickAlts(page, meta, tipo);
    if (!alts.some((a) => a.correta)) throw new Error(`no correct alt page ${page}`);
    if (alts.filter((a) => a.correta).length !== 1 && tipo === "multipla_escolha") {
      throw new Error(`MC needs 1 correct page ${page}`);
    }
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

const outSql = path.join(ROOT, "supabase/migrations/20260825_seed_hebert_powerpoint.sql");
fs.writeFileSync(outSql, lines.join("\n"));
fs.writeFileSync(
  path.join(ATIV, "_hebert_ppt_seed_report.json"),
  JSON.stringify(
    {
      migration: "supabase/migrations/20260825_seed_hebert_powerpoint.sql",
      total_questoes: report.questions.length,
      licoes: report.lessons.length,
      pageToQid,
      missingKey: selected.filter((s) => !KEY[s.pagina]).map((s) => s.pagina),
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
