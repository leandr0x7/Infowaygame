/**
 * Gera supabase/migrations/20260819_seed_checkbox_61qcb.sql
 * Fonte: atividades/_checkbox_61_parsed.json (SOMA 1+3+4; hiperlink→word)
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const parsed = JSON.parse(
  fs.readFileSync(path.join(ROOT, "atividades/_checkbox_61_parsed.json"), "utf8")
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `c8c8c8c8-0000-4000-8000-${pad(n)}`;
const A = (n) => `c9c9c9c9-0000-4000-8000-${pad(n)}`;
const V = (n) => `c8c8c8c8-0000-4000-8000-${pad(8000 + n)}`;
const VA = (n) => `c9c9c9c9-0000-4000-8000-${pad(8000 + n)}`;

const TRILHA_ID = {
  ipd: "a1a1a1a1-0000-4000-8000-000000000001",
  windows: "a1a1a1a1-0000-4000-8000-000000000002",
  word: "a1a1a1a1-0000-4000-8000-000000000004",
  excel: "a1a1a1a1-0000-4000-8000-000000000005",
};
const MOD = {
  ipd: "a2a2a2a2-0000-4000-8000-000000000601",
  windows: "a2a2a2a2-0000-4000-8000-000000000602",
  word: "a2a2a2a2-0000-4000-8000-000000000603",
  excel: "a2a2a2a2-0000-4000-8000-000000000604",
};
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const bySlug = { ipd: [], windows: [], word: [], excel: [] };
for (const q of parsed) bySlug[q.slug].push(q);

const lines = [];
const push = (...xs) => lines.push(...xs);

push(`-- Seed 61QCB: 61 multipla_selecao + ~19 variantes espaçadas
-- Fonte: perguntas checkbox 61QCB.pdf / atividades/_checkbox_61_parsed.json
-- Correções: SOMA gabarito 1+3+4; hiperlinks Word → trilha word
-- Idempotente. Lições com exatamente 5 questões (INFO_ARCH).
-- Depende de: 20260807_multipla_selecao.sql

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD.ipd}', '${TRILHA_ID.ipd}', '5. Seleção múltipla — fundamentos', 'Hardware, CPU, atalhos e revisão por checkbox', 4, '☑️'),
  ('${MOD.windows}', '${TRILHA_ID.windows}', '4. Seleção múltipla — Windows', 'Interface, arquivos, atalhos e revisão por checkbox', 3, '☑️'),
  ('${MOD.word}', '${TRILHA_ID.word}', '4. Seleção múltipla — Word', 'Formatação, layout, hiperlinks e revisão por checkbox', 3, '☑️'),
  ('${MOD.excel}', '${TRILHA_ID.excel}', '4. Seleção múltipla — Excel', 'Células, fórmulas, funções e revisão por checkbox', 3, '☑️')
ON CONFLICT (id) DO NOTHING;
`);

const lessonDefs = [];
const chunk5 = (arr) => {
  const out = [];
  for (let i = 0; i < arr.length; i += 5) out.push(arr.slice(i, i + 5));
  return out;
};

let licaoSeq = 610;
let qSeq = 1;
let aSeq = 1;
let vSeq = 1;
let vaSeq = 1;

const trailMeta = {
  ipd: { icon: "💻", titles: ["Hardware e periféricos", "CPU, memória e atalhos", "Processador e teclas"] },
  windows: { icon: "🪟", titles: ["Interface e arquivos", "Sistema e atalhos", "Contas e produtividade"] },
  word: {
    icon: "📝",
    titles: ["Editor e formatação", "Página e layout", "Documentos e hiperlinks", "Revisão Word (checkbox + reforço)"],
  },
  excel: { icon: "📊", titles: ["Células e fórmulas", "SOMA e intervalos", "Funções e formatação"] },
};

for (const slug of ["ipd", "windows", "word", "excel"]) {
  chunk5(bySlug[slug]).forEach((chunk, i) => {
    const lid = licaoSeq++;
    lessonDefs.push({
      slug,
      licaoId: LICAO(lid),
      quizId: QUIZ(lid),
      moduloId: MOD[slug],
      titulo: trailMeta[slug].titles[i] || `Revisão checkbox ${i + 1}`,
      ordem: i,
      questions: chunk,
      kind: "checkbox",
    });
  });
}

/** 3×5 variantes (ordem 5) + 4 pad word = 19. Espaçamento ≥3 vs checkbox. */
const variantLessons = [
  {
    slug: "ipd",
    titulo: "Revisão rápida: termos e atalhos",
    ordem: 5,
    items: [
      {
        tipo: "verdadeiro_falso",
        enunciado: "A CPU (processador) armazena arquivos de forma permanente no computador.",
        explicacao: "Falso. A CPU processa; armazenamento permanente fica em HD/SSD.",
        dificuldade: "basico",
        alts: [
          { texto: "Verdadeiro", correta: false },
          { texto: "Falso", correta: true },
        ],
      },
      {
        tipo: "complete_lacuna",
        enunciado: "CPU significa Unidade Central de _____.",
        explicacao: "CPU = Unidade Central de Processamento.",
        dificuldade: "basico",
        alts: [
          { texto: "Processamento", correta: true },
          { texto: "Programação", correta: false },
          { texto: "Permanência", correta: false },
          { texto: "Partição", correta: false },
        ],
      },
      {
        tipo: "resposta_digitada",
        enunciado: "Qual tecla ativa maiúsculas temporárias e símbolos superiores das teclas?",
        explicacao: "SHIFT.",
        dificuldade: "basico",
        alts: [
          { texto: "SHIFT", correta: true },
          { texto: "Shift", correta: true },
          { texto: "shift", correta: true },
        ],
      },
      {
        tipo: "resposta_digitada",
        enunciado: "Qual tecla de função costuma renomear um arquivo ou pasta selecionada?",
        explicacao: "F2.",
        dificuldade: "basico",
        alts: [
          { texto: "F2", correta: true },
          { texto: "f2", correta: true },
        ],
      },
      {
        tipo: "multipla_escolha",
        enunciado: "Para que serve principalmente a memória cache da CPU?",
        explicacao: "Guarda dados/instruções recentes para acelerar a CPU.",
        dificuldade: "intermediario",
        alts: [
          { texto: "Guardar temporariamente dados usados com frequência pela CPU", correta: true },
          { texto: "Substituir completamente o HD ou SSD", correta: false },
          { texto: "Imprimir documentos em alta velocidade", correta: false },
          { texto: "Conectar o computador à internet Wi-Fi", correta: false },
        ],
      },
    ],
  },
  {
    slug: "windows",
    titulo: "Revisão: bloqueio e áreas virtuais",
    ordem: 5,
    items: [
      {
        tipo: "verdadeiro_falso",
        enunciado: "O atalho Win + L bloqueia a sessão do Windows.",
        explicacao: "Verdadeiro.",
        dificuldade: "basico",
        alts: [
          { texto: "Verdadeiro", correta: true },
          { texto: "Falso", correta: false },
        ],
      },
      {
        tipo: "resposta_digitada",
        enunciado: "Qual atalho abre o Explorador de Arquivos no Windows?",
        explicacao: "Win + E.",
        dificuldade: "basico",
        alts: [
          { texto: "Win+E", correta: true },
          { texto: "Win + E", correta: true },
          { texto: "Windows+E", correta: true },
        ],
      },
      {
        tipo: "resposta_digitada",
        enunciado: "Qual atalho desfaz a última ação na maioria dos programas?",
        explicacao: "Ctrl + Z.",
        dificuldade: "basico",
        alts: [
          { texto: "Ctrl+Z", correta: true },
          { texto: "Ctrl + Z", correta: true },
        ],
      },
      {
        tipo: "multipla_escolha",
        enunciado: "Para que servem as áreas de trabalho virtuais no Windows 11?",
        explicacao: "Organizar janelas em espaços separados.",
        dificuldade: "intermediario",
        alts: [
          { texto: "Organizar janelas em espaços separados na mesma máquina", correta: true },
          { texto: "Apagar definitivamente arquivos sem passar pela Lixeira", correta: false },
          { texto: "Substituir o antivírus do sistema", correta: false },
          { texto: "Formatar automaticamente o HD todas as noites", correta: false },
        ],
      },
      {
        tipo: "resposta_digitada",
        enunciado: "Qual atalho abre diretamente o Gerenciador de Tarefas?",
        explicacao: "Ctrl + Shift + Esc.",
        dificuldade: "basico",
        alts: [
          { texto: "Ctrl+Shift+Esc", correta: true },
          { texto: "Ctrl + Shift + Esc", correta: true },
        ],
      },
    ],
  },
  {
    slug: "excel",
    titulo: "Revisão: fórmulas, Mesclar e SE",
    ordem: 5,
    items: [
      {
        tipo: "resposta_digitada",
        enunciado: "Com qual caractere toda fórmula do Excel deve começar?",
        explicacao: "Sinal de igual (=).",
        dificuldade: "basico",
        alts: [
          { texto: "=", correta: true },
          { texto: "igual", correta: true },
        ],
      },
      {
        tipo: "resposta_digitada",
        enunciado: "Qual função do Excel soma valores de um intervalo?",
        explicacao: "SOMA.",
        dificuldade: "basico",
        alts: [
          { texto: "SOMA", correta: true },
          { texto: "soma", correta: true },
        ],
      },
      {
        tipo: "complete_lacuna",
        enunciado: "O comando Mesclar e _____ une células e centraliza o conteúdo.",
        explicacao: "Centralizar.",
        dificuldade: "basico",
        alts: [
          { texto: "Centralizar", correta: true },
          { texto: "Dividir", correta: false },
          { texto: "Ocultar", correta: false },
          { texto: "Filtrar", correta: false },
        ],
      },
      {
        tipo: "multipla_escolha",
        enunciado: "O que faz o comando Mesclar e Centralizar no Excel?",
        explicacao: "Une células e centraliza o texto.",
        dificuldade: "intermediario",
        alts: [
          { texto: "Une as células selecionadas e centraliza o conteúdo", correta: true },
          { texto: "Soma automaticamente todos os valores da planilha", correta: false },
          { texto: "Cria um gráfico de pizza com um clique", correta: false },
          { texto: "Protege a planilha com senha de administrador", correta: false },
        ],
      },
      {
        tipo: "ordenacao_blocos",
        enunciado: "Ordene os pedaços para montar a estrutura básica da função SE no Excel (PT-BR):",
        explicacao: "=SE( → condição; → se_verdadeiro; → se_falso)",
        dificuldade: "intermediario",
        alts: [
          { texto: "=SE(", correta: true, ordem: 1 },
          { texto: "condição;", correta: true, ordem: 2 },
          { texto: "se_verdadeiro;", correta: true, ordem: 3 },
          { texto: "se_falso)", correta: true, ordem: 4 },
        ],
      },
    ],
  },
];

/** Word lição 3 (editores checkbox): pad com conceitos da lição 0 (distância 3). */
const wordPadVariants = [
  {
    tipo: "verdadeiro_falso",
    enunciado: "O Zoom do Word altera permanentemente o tamanho da fonte do documento.",
    explicacao: "Falso. Zoom só muda a visualização.",
    dificuldade: "basico",
    alts: [
      { texto: "Verdadeiro", correta: false },
      { texto: "Falso", correta: true },
    ],
  },
  {
    tipo: "resposta_digitada",
    enunciado: "No Word, arquivos prontos com formatação pré-definida para currículos ou cartas são chamados de quê?",
    explicacao: "Modelos (templates).",
    dificuldade: "basico",
    alts: [
      { texto: "modelos", correta: true },
      { texto: "Modelos", correta: true },
      { texto: "modelo", correta: true },
    ],
  },
  {
    tipo: "resposta_digitada",
    enunciado: "Qual guia do Word concentra fonte, tamanho e formatação básica de texto?",
    explicacao: "Página Inicial.",
    dificuldade: "basico",
    alts: [
      { texto: "Página Inicial", correta: true },
      { texto: "Pagina Inicial", correta: true },
      { texto: "página inicial", correta: true },
    ],
  },
  {
    tipo: "resposta_digitada",
    enunciado: "Como se chama o alinhamento que distribui o texto igualmente entre as margens?",
    explicacao: "Justificado.",
    dificuldade: "basico",
    alts: [
      { texto: "justificado", correta: true },
      { texto: "Justificado", correta: true },
    ],
  },
];

for (const vl of variantLessons) {
  const lid = licaoSeq++;
  lessonDefs.push({
    slug: vl.slug,
    licaoId: LICAO(lid),
    quizId: QUIZ(lid),
    moduloId: MOD[vl.slug],
    titulo: vl.titulo,
    ordem: vl.ordem,
    questions: vl.items,
    kind: "variant",
  });
}

push(`INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES`);
push(
  ...lessonDefs.map(
    (L, i) =>
      `  ('${L.licaoId}', '${L.moduloId}', '${esc(L.titulo)}', 'lesson', ${L.ordem}, true, '${trailMeta[L.slug].icon}')${
        i === lessonDefs.length - 1 ? "" : ","
      }`
  )
);
push(
  `ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;\n`
);

push(`INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES`);
push(
  ...lessonDefs.map(
    (L, i) => `  ('${L.quizId}', '${L.licaoId}', 20, 6)${i === lessonDefs.length - 1 ? "" : ","}`
  )
);
push(`ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;\n`);

function emitQuestao({ id, quizId, slug, enunciado, tipo, ordem, explicacao, dificuldade, ilustracao, alts }) {
  push(
    `INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES`
  );
  push(
    `  ('${id}', '${quizId}', '${slug}', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '${ilustracao}', '${dificuldade}')`
  );
  push(`ON CONFLICT (id) DO NOTHING;\n`);
  push(`INSERT INTO alternativas (id, questao_id, texto, correta, ordem)`);
  push(`SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES`);
  push(
    alts
      .map((a, i) => {
        const ordemAlt = tipo === "ordenacao_blocos" ? a.ordem : i;
        return `  ('${a.id}'::uuid, '${id}'::uuid, '${esc(a.texto)}', ${a.correta}, ${ordemAlt})`;
      })
      .join(",\n")
  );
  push(`) AS v(id, questao_id, texto, correta, ordem)`);
  push(`WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);\n`);
}

push(`-- ===== 61 CHECKBOX =====`);
for (const L of lessonDefs.filter((x) => x.kind === "checkbox")) {
  let ordem = 0;
  for (const q of L.questions) {
    const indices = new Set(q.indices);
    const alts = q.alts.map((texto, i) => ({
      texto,
      correta: indices.has(i + 1),
      id: A(aSeq++),
    }));
    if (alts.filter((a) => a.correta).length < 2) {
      console.error("BUG <2 correct", q.enunciado, q.indices);
      process.exit(1);
    }
    emitQuestao({
      id: Q(qSeq++),
      quizId: L.quizId,
      slug: L.slug,
      enunciado: q.enunciado,
      tipo: "multipla_selecao",
      ordem: ordem++,
      explicacao: `Marque todas as alternativas corretas. Gabarito: ${q.corretas.join(" | ")}`,
      dificuldade: "intermediario",
      ilustracao: "☑️",
      alts,
    });
  }
  if (L.slug === "word" && L.questions.length === 1) {
    for (const v of wordPadVariants) {
      emitQuestao({
        id: V(vSeq++),
        quizId: L.quizId,
        slug: L.slug,
        enunciado: v.enunciado,
        tipo: v.tipo,
        ordem: ordem++,
        explicacao: v.explicacao,
        dificuldade: v.dificuldade,
        ilustracao: "📝",
        alts: v.alts.map((a) => ({ ...a, id: VA(vaSeq++) })),
      });
    }
  }
}

push(`-- ===== VARIANTES =====`);
let vCount = 0;
for (const L of lessonDefs.filter((x) => x.kind === "variant")) {
  let ordem = 0;
  for (const v of L.questions) {
    emitQuestao({
      id: V(vSeq++),
      quizId: L.quizId,
      slug: L.slug,
      enunciado: v.enunciado,
      tipo: v.tipo,
      ordem: ordem++,
      explicacao: v.explicacao,
      dificuldade: v.dificuldade,
      ilustracao: trailMeta[L.slug].icon,
      alts: v.alts.map((a) => ({ ...a, id: VA(vaSeq++) })),
    });
    vCount++;
  }
}

push(`COMMIT;`);

const outPath = path.join(ROOT, "supabase/migrations/20260819_seed_checkbox_61qcb.sql");
fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf8");

const counts = { multipla_selecao: 61 };
for (const L of lessonDefs.filter((x) => x.kind === "variant")) {
  for (const v of L.questions) counts[v.tipo] = (counts[v.tipo] || 0) + 1;
}
for (const v of wordPadVariants) counts[v.tipo] = (counts[v.tipo] || 0) + 1;

const report = {
  generated: "2026-08-06",
  fixes: { soma_indices: [1, 3, 4], hiperlink_word_slug: "word" },
  checkbox_by_trilha: Object.fromEntries(Object.entries(bySlug).map(([k, v]) => [k, v.length])),
  variants_count: vCount + wordPadVariants.length,
  counts_by_tipo: counts,
  lessons: lessonDefs.map((L) => ({
    slug: L.slug,
    titulo: L.titulo,
    ordem: L.ordem,
    kind: L.kind,
    n:
      L.kind === "checkbox"
        ? L.questions.length + (L.questions.length === 1 && L.slug === "word" ? 4 : 0)
        : L.questions.length,
  })),
  migration: "supabase/migrations/20260819_seed_checkbox_61qcb.sql",
  depends_on: "20260807_multipla_selecao.sql",
  remote_applied: false,
  note: "Supabase MCP auth timed out — apply 20260807 + 20260819 remotely when authenticated.",
};

fs.writeFileSync(
  path.join(ROOT, "atividades/_checkbox_61_seed_report.json"),
  JSON.stringify(report, null, 2) + "\n"
);

console.log("Wrote", outPath);
console.log(JSON.stringify(report.counts_by_tipo, null, 2));
console.log("variants", report.variants_count, "lessons", report.lessons.length);
