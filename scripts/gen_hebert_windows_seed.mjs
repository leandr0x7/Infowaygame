/**
 * Seed Hebert Windows (só trilha windows).
 * Segurança (48,49,64–67) → fila em _hebert_windows_fila_seguranca.json
 * Fonte: QUESTÕES WINDOWS.pdf + _hebert_windows_decisoes.json + parsed pages
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const decisoes = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_windows_decisoes.json"), "utf8"),
).rows;
const parsed = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_windows_parsed_pages.json"), "utf8"),
);

const esc = (s) => String(s).replace(/'/g, "''");
const pad = (n, w = 12) => String(n).padStart(w, "0");
const Q = (n) => `d8d8d8d8-0000-4000-8000-${pad(n)}`;
const A = (n) => `d9d9d9d9-0000-4000-8000-${pad(n)}`;
const LICAO = (n) => `a3a3a3a3-0000-4000-8000-${pad(n)}`;
const QUIZ = (n) => `a4a4a4a4-0000-4000-8000-${pad(n)}`;

const TRILHA_WINDOWS = "a1a1a1a1-0000-4000-8000-000000000002";
const MOD = "a2a2a2a2-0000-4000-8000-000000000630";
const LICAO_START = 630;

/** Correct letter (A–E) or V/F. Dropped distractor letter when 5 opts → keep 4. */
const KEY = {
  2: { ok: "A" }, // V
  3: { ok: "C", drop: "E" },
  4: { ok: "A", drop: "E", lacuna: "A", enunciado: "No Windows, a combinação Windows + _____ abre a Central de Ações/área de notificações (em versões com esse atalho)." },
  5: {
    ok: "B",
    tipo: "ordenacao_blocos",
    blocos: [
      "Abrir o local onde a pasta será criada",
      "Escolher a opção Nova pasta",
      "Informar o nome da nova pasta",
      "Confirmar o nome",
    ],
    enunciado: "Ordene os passos para criar uma nova pasta no Explorador de Arquivos:",
    explicacao: "Abra o local → Nova pasta → digite o nome → confirme.",
  },
  6: { ok: "A" },
  9: { ok: "A" },
  10: { ok: "A", drop: "E" },
  11: { ok: "A", drop: "E" },
  12: { ok: "B", drop: "E", lacuna: "L", enunciado: "O atalho Windows + _____ bloqueia rapidamente a sessão atual do usuário." },
  13: { ok: "B", drop: "E" },
  14: { ok: "B", drop: "E", lacuna: "janelas", enunciado: "No Windows, Alt + Tab é usado principalmente para alternar entre _____ abertas." },
  15: { ok: "A", drop: "E" },
  16: {
    ok: "A",
    tipo: "ordenacao_blocos",
    blocos: [
      "Abrir o Explorador de Arquivos",
      "Identificar a pasta de Downloads",
      "Localizar o arquivo",
      "Abrir o arquivo",
    ],
    enunciado: "Ordene os passos para abrir um arquivo baixado da Internet:",
    explicacao: "Explorador → pasta Downloads → localizar → abrir.",
  },
  17: { ok: "A" },
  19: { ok: "B", drop: "E" },
  20: { ok: "B", drop: "E" },
  21: { ok: "B", drop: "E" },
  22: { ok: "C", drop: "E" },
  23: { ok: "B", drop: "E" },
  24: { ok: "B", drop: "E" },
  25: { ok: "B", drop: "E" },
  26: { ok: "B", drop: "E" },
  28: { ok: "B", drop: "E" },
  31: { ok: "C", drop: "E" },
  32: { ok: "A", drop: "E" },
  33: { ok: "B", drop: "E" },
  34: { ok: "B", drop: "E" },
  35: { ok: "A", drop: "E" },
  36: { ok: "B", drop: "E" },
  37: { ok: "A", drop: "E" },
  38: { ok: "C", drop: "E" },
  39: { ok: "B", drop: "E" },
  40: { ok: "A", drop: "E" },
  41: { ok: "A", drop: "E" },
  42: { ok: "A", drop: "E" },
  43: { ok: "A", drop: "E" },
  44: { ok: "B", drop: "E" },
  45: { ok: "A", drop: "E" },
  46: { ok: "A", drop: "E" },
  47: { ok: "A", drop: "E" },
  50: { ok: "A", drop: "E" },
  51: { ok: "A" },
  52: { ok: "B", drop: "E", lacuna: "Sistema", enunciado: "O utilitário msconfig é tradicionalmente conhecido como Configuração do _____." },
  53: { ok: "A", drop: "E" },
  54: { ok: "A" },
  55: {
    ok: "A",
    tipo: "ordenacao_blocos",
    blocos: [
      "Acessar o Windows Update",
      "Verificar atualizações disponíveis",
      "Baixar as atualizações",
      "Instalar conforme as condições aplicáveis",
    ],
    enunciado: "Ordene o fluxo geral de atualização pelo Windows Update:",
    explicacao: "Abrir Update → verificar → baixar → instalar.",
  },
  56: { ok: "A", drop: "E" },
  57: { ok: "A" },
  58: { ok: "A", drop: "E" },
  59: { ok: "A" },
  60: { ok: "B", drop: "E" },
  63: { ok: "B", drop: "E" },
  68: { ok: "A", drop: "E" },
  70: { ok: "A", drop: "E" },
  71: { ok: "A", drop: "E" },
  72: { ok: "B", drop: "E" },
  73: { ok: "B", drop: "E" },
  74: { ok: "A", drop: "E" },
  75: { ok: "B", drop: "E" },
  76: { ok: "A", drop: "E" },
  78: { ok: "B", drop: "E" },
  80: { ok: "A", drop: "E" },
  81: { ok: "A", drop: "E" },
  82: { ok: "A", drop: "E" },
  83: {
    tipo: "resposta_digitada",
    digitada: ["dir"],
    enunciado: "No Prompt de Comando, qual comando lista arquivos e pastas do diretório atual?",
    explicacao: "O comando dir lista o conteúdo do diretório atual.",
  },
  84: {
    tipo: "resposta_digitada",
    digitada: ["cd"],
    enunciado: "No Prompt de Comando, qual comando altera o diretório atual?",
    explicacao: "O comando cd (change directory) muda a pasta atual.",
  },
};

const EXPLAIN = {
  2: "Delete envia o item à Lixeira (quando aplicável), permitindo restaurar depois.",
  3: "Restaurar devolve a janela maximizada ao tamanho anterior, sem fechar.",
  4: "Windows + A abre a Central de Ações / notificações no Windows 10/11.",
  6: "Atalho aponta para o original; não é uma segunda cópia física do arquivo.",
  9: "O duplo clique abre com o aplicativo associado ao tipo do arquivo.",
  10: "Esc costuma cancelar ou interromper a operação em andamento.",
  11: "O menu de contexto traz ações como copiar, renomear e excluir.",
  12: "Windows + L bloqueia a sessão imediatamente.",
  13: "Ctrl + Z desfaz a última operação.",
  14: "Alt + Tab alterna entre janelas abertas.",
  15: "Windows + S abre a Pesquisa.",
  17: "A interface muda entre Win10 e Win11, mas a lógica de arquivos permanece semelhante.",
  19: "Snap Layouts organiza janelas em regiões da tela.",
  20: "Sem exclusão permanente, o arquivo vai para a Lixeira.",
  21: "Windows + Z abre os Layouts de Ajuste.",
  22: "Copiar e colar mantém o original; recortar move.",
  23: "O Gerenciador de Tarefas mostra processos e uso de recursos.",
  24: "A extensão ajuda o Windows a escolher o aplicativo associado.",
  25: "Alt + Tab alterna entre janelas.",
  26: "Windows + Shift + S abre a ferramenta de captura.",
  28: "Esvaziar a Lixeira remove os itens excluídos pelo fluxo normal.",
  31: "NTFS suporta permissões e journaling.",
  32: "cmd.exe é a interface de linha de comando clássica.",
  33: "Windows + R abre a caixa Executar.",
  34: "A Área de Transferência guarda o que foi copiado ou recortado.",
  35: "Windows + V abre o histórico da Área de Transferência.",
  36: "Windows + P controla projeção/exibição em monitores.",
  37: "Windows + H inicia a digitação por voz.",
  38: "Estender usa os monitores como uma área de trabalho ampliada.",
  39: "Duplicar mostra a mesma imagem nos monitores.",
  40: "O Gerenciador de Dispositivos gerencia hardware e drivers.",
  41: "Problemas de driver investigam-se no Gerenciador de Dispositivos.",
  42: "Driver é o software que permite ao SO falar com o hardware.",
  43: "Não Perturbe silencia notificações temporariamente.",
  44: "Modo Avião restringe comunicações sem fio.",
  45: "Suspender mantém estado em baixo consumo para retomada rápida.",
  46: "Hibernação grava o estado no disco para retomar depois.",
  47: "Inicialização Rápida usa técnicas parecidas com hibernação no boot.",
  50: "Configurações rápidas ficam nos ícones de rede, volume e bateria.",
  51: "Cada conta tem arquivos e configurações próprios.",
  52: "msconfig = Configuração do Sistema.",
  53: "shutdown controla desligamento/reinício.",
  54: "O Windows Update também pode trazer drivers e componentes.",
  56: "O Visualizador de Eventos consulta logs do sistema e apps.",
  57: "Logs ajudam a investigar erros e avisos.",
  58: "O Agendador executa tarefas automaticamente sob condições.",
  59: "Atributos como Somente leitura e Oculto mudam exibição/tratamento.",
  60: "Impressoras ficam em Impressoras e dispositivos / configurações.",
  63: "O Gerenciador de Tarefas mostra CPU e memória por processo.",
  68: "Modo de Segurança carrega o mínimo para diagnosticar.",
  70: "Arrastar entre unidades diferentes copia por padrão.",
  71: "Ctrl + arrastar força cópia.",
  72: "PowerShell é ambiente de linha de comando e automação.",
  73: "regedit.exe edita o Registro do Windows.",
  74: "ipconfig consulta/configura informações IP das interfaces.",
  75: "Serviços podem iniciar automaticamente com o Windows.",
  76: "A aba Inicialização do Gerenciador de Tarefas lista apps no boot.",
  78: "Restauração do Sistema volta configurações a um ponto anterior.",
  80: "chkdsk verifica a integridade do sistema de arquivos.",
  81: "sfc /scannow repara arquivos protegidos do Windows.",
  82: "hostname mostra o nome do computador na rede.",
};

function cleanText(t) {
  return String(t)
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

  if (meta.tipo === "ordenacao_blocos") {
    return meta.blocos.map((texto, i) => ({
      texto,
      correta: true,
      ordem: i,
    }));
  }

  if (meta.tipo === "resposta_digitada") {
    return meta.digitada.map((texto, i) => ({
      texto,
      correta: true,
      ordem: i,
    }));
  }

  if (meta.lacuna) {
    // chips: correct + 3 wrongs from remaining letters
    const alts = src.alts.filter((a) => a.letter !== (meta.drop || ""));
    const correct = alts.find((a) => a.letter === meta.ok);
    const wrongs = alts.filter((a) => a.letter !== meta.ok).slice(0, 3);
    const list = [correct, ...wrongs].filter(Boolean);
    return list.map((a, i) => ({
      texto: cleanText(a.text).replace(/\.$/, ""),
      correta: a.letter === meta.ok,
      ordem: i,
    }));
  }

  // MC: 4 options
  let alts = src.alts.filter((a) => a.letter !== (meta.drop || "E"));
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

const SEG_PAGES = new Set([48, 49, 64, 65, 66, 67]);
const SKIP_EXTRA = new Set([13, 20, 23, 25, 28, 63]); // saturados opcionais

const filaSeg = decisoes.filter(
  (r) => SEG_PAGES.has(r.pagina) || r.trilha === "seguranca_informacao",
);
fs.writeFileSync(
  path.join(ATIV, "_hebert_windows_fila_seguranca.json"),
  JSON.stringify(
    {
      nota: "Não entram no seed Windows. Seed futuro em seguranca_informacao.",
      pages: filaSeg,
    },
    null,
    2,
  ),
);

// Update decisoes rows for security → fila
for (const r of decisoes) {
  if (SEG_PAGES.has(r.pagina)) {
    r.decisao = "fila_seguranca";
    r.trilha = "seguranca_informacao";
    r.nota = "Fora do seed Windows; aguarda trilha segurança";
  }
}
fs.writeFileSync(
  path.join(ATIV, "_hebert_windows_decisoes.json"),
  JSON.stringify(
    {
      resumo: decisoes.reduce((a, r) => {
        a[r.decisao] = (a[r.decisao] || 0) + 1;
        return a;
      }, {}),
      rows: decisoes,
    },
    null,
    2,
  ),
);

const selected = decisoes.filter(
  (r) =>
    (r.decisao === "nova" || r.decisao === "variante") &&
    r.trilha === "windows" &&
    KEY[r.pagina] &&
    !SKIP_EXTRA.has(r.pagina),
);

/**
 * Ordem didática com pares espaçados:
 * Snap 19 cedo / 21 depois; monitores 38/39; energia 45/46; arrastar 70/71; dir/cd 83/84
 */
const ORDER = [
  // Lição temas amplos — misturar
  2, 3, 4, 5, 6, // L0 interface/arquivos base
  9, 10, 11, 15, 17, // L1 interação
  12, 14, 16, 19, 22, // L2 atalhos + snap intro (21 longe)
  24, 26, 31, 32, 33, // L3 arquivos/cmd intro
  21, 34, 35, 36, 37, // L4 snap atalho + clipboard/proj (21 ≥3 de 19)
  38, 40, 42, 43, 44, // L5 monitores+drivers (39 longe)
  39, 45, 47, 50, 51, // L6 duplicar + energia parcial + contas
  46, 52, 53, 54, 55, // L7 hibernar (≥3 de 45) + update
  56, 58, 59, 60, 68, // L8 admin tools
  57, 70, 72, 73, 74, // L9 logs VF + arrastar start + shell
  71, 75, 76, 78, 80, // L10 ctrl-arrastar (≥3 de 70) + serviços
  81, 82, 83, 84, // need +1 — pad with leftover if any
];

// leftovers not in ORDER but selected
const selectedPages = new Set(selected.map((s) => s.pagina));
const ordered = [];
for (const p of ORDER) if (selectedPages.has(p)) ordered.push(p);
for (const s of selected) if (!ordered.includes(s.pagina)) ordered.push(s.pagina);

// pad to multiple of 5 by dropping from end of low priority if needed — or keep and fill
while (ordered.length % 5 !== 0) {
  // prefer not dropping — if remainder, we need fillers from SKIP_EXTRA that are still windows
  const filler = [...SKIP_EXTRA].find((p) => KEY[p] && !ordered.includes(p));
  if (!filler) {
    ordered.pop();
    break;
  }
  ordered.push(filler);
}

const byPage = Object.fromEntries(selected.map((s) => [s.pagina, s]));
// ensure fillers have meta from decisoes or synthetic
for (const p of ordered) {
  if (!byPage[p]) {
    byPage[p] = {
      pagina: p,
      formato: KEY[p].tipo || "multipla_escolha",
      nivel: "intermediario",
      conceito: `p.${p}`,
    };
  }
}

const LESSON_TITLES = [
  "Arquivos e interface",
  "Mouse, teclado e busca",
  "Atalhos e organização na tela",
  "Tipos de arquivo e linha de comando",
  "Clipboard, projeção e ajuste de janelas",
  "Monitores, drivers e foco",
  "Energia, contas e configurações rápidas",
  "Atualização e configuração do sistema",
  "Ferramentas administrativas",
  "Shell, registro e transferência entre discos",
  "Inicialização, serviços e manutenção",
  "Comandos e reparo do sistema",
];

const chunks = [];
for (let i = 0; i < ordered.length; i += 5) chunks.push(ordered.slice(i, i + 5));

let qSeq = 1;
let aSeq = 1;
const lines = [];
const push = (...xs) => lines.push(...xs);
const report = { lessons: [], questions: [], skipped_security: [...SEG_PAGES], skipped_saturated: [...SKIP_EXTRA] };

push(`-- Seed Hebert: QUESTÕES WINDOWS (só trilha windows)
-- Fonte: Downloads/QUESTÕES WINDOWS.pdf
-- Segurança (Firewall, Defender, Hello, BitLocker, UAC) → fila_seguranca (não incluída)
-- MC A–E → 4 opções; lições com exatamente 5 questões (INFO_ARCH)
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('${MOD}', '${TRILHA_WINDOWS}', '5. Windows na prática (Hebert)', 'Interface, atalhos, arquivos, energia e manutenção', 4, '🪟')
ON CONFLICT (id) DO NOTHING;
`);

const licaoRows = [];
const quizRows = [];
for (let i = 0; i < chunks.length; i++) {
  const lid = LICAO_START + i;
  licaoRows.push(
    `  ('${LICAO(lid)}', '${MOD}', '${esc(LESSON_TITLES[i] || `Prática Windows ${i + 1}`)}', 'lesson', ${i}, true, '🪟')`,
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
    if (tipo === "complete_lacuna_candidata") tipo = "complete_lacuna";
    if (tipo === "ordenacao_candidata") tipo = "ordenacao_blocos";
    if (meta.lacuna) tipo = "complete_lacuna";

    const enunciado = cleanText(meta.enunciado || parsed[String(page)].enunciado);
    const explicacao = meta.explicacao || EXPLAIN[page] || "Revise o conceito no Windows.";
    const nivel = dec.nivel || "intermediario";
    if (tipo === "resposta_digitada" && nivel !== "basico") {
      // force basico for digitada
    }
    const dif = tipo === "resposta_digitada" ? "basico" : nivel;

    const qid = Q(qSeq++);
    lessonRep.qids.push(qid);
    qRows.push(
      `  ('${qid}', '${quizId}', 'windows', '${esc(enunciado)}', '${tipo}', ${ordem}, '${esc(explicacao)}', '🪟', '${dif}')`,
    );

    const alts = pickAlts(page, meta, tipo);
    if (!alts.some((a) => a.correta)) throw new Error(`no correct alt page ${page}`);
    for (const alt of alts) {
      const aid = A(aSeq++);
      aRows.push(
        `  ('${aid}', '${qid}', '${esc(alt.texto)}', ${alt.correta}, ${alt.ordem})`,
      );
    }

    report.questions.push({
      page,
      qid,
      tipo,
      dif,
      conceito: dec.conceito,
      lesson: LESSON_TITLES[li],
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

const outSql = path.join(ROOT, "supabase/migrations/20260820_seed_hebert_windows.sql");
fs.writeFileSync(outSql, lines.join("\n"));
fs.writeFileSync(
  path.join(ATIV, "_hebert_windows_seed_report.json"),
  JSON.stringify(
    {
      migration: "supabase/migrations/20260820_seed_hebert_windows.sql",
      total_questoes: report.questions.length,
      licoes: report.lessons.length,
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
      seg_fila: filaSeg.length,
      skipped_sat: [...SKIP_EXTRA],
      file: outSql,
    },
    null,
    2,
  ),
);
