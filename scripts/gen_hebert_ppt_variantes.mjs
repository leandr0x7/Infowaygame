/**
 * Variantes Hebert PowerPoint → outros formatos.
 * Origem b7b7…; variantes f7f7… / alts f6f6… (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const report = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_ppt_seed_report.json"), "utf8"),
);
const pageToQid = report.pageToQid;

const pad = (n, w = 12) => String(n).padStart(w, "0");
const V = (n) => `b5b5b5b5-0000-4000-8000-${pad(n)}`;
const VA = (n) => `b4b4b4b4-0000-4000-8000-${pad(n)}`;
const esc = (s) => String(s).replace(/'/g, "''");

const variants = [
  {
    page: 4,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual tecla inicia a apresentação do PowerPoint desde o início?",
    explicacao: "F5.",
    alts: [
      { t: "F5", c: true, o: 0 },
      { t: "f5", c: true, o: 1 },
    ],
  },
  {
    page: 6,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para duplicar um objeto selecionado no PowerPoint, usa-se ______.",
    explicacao: "Ctrl+D.",
    cfg: { gabarito: "Ctrl+D" },
    alts: [
      { t: "Ctrl+D", c: true, o: 0 },
      { t: "Ctrl + D", c: true, o: 1 },
      { t: "Ctrl+C", c: false, o: 2 },
      { t: "Ctrl+M", c: false, o: 3 },
    ],
  },
  {
    page: 7,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual atalho insere um novo slide no PowerPoint?",
    explicacao: "Ctrl+M.",
    alts: [
      { t: "Ctrl+M", c: true, o: 0 },
      { t: "Ctrl + M", c: true, o: 1 },
      { t: "ctrl+m", c: true, o: 2 },
    ],
  },
  {
    page: 9,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado:
      "No PowerPoint, transição é a passagem entre slides e animação age sobre objetos do slide.",
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 13,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado: "Qual modo mostra miniaturas de vários slides para reordenar?",
    explicacao: "Classificação de Slides.",
    alts: [
      { t: "Classificação de Slides", c: true, o: 0 },
      { t: "Classificacao de Slides", c: true, o: 1 },
      { t: "classificação de slides", c: true, o: 2 },
    ],
  },
  {
    page: 22,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Diagramas hierárquicos e processos no slide usam principalmente o recurso ______.",
    explicacao: "SmartArt.",
    cfg: { gabarito: "SmartArt" },
    alts: [
      { t: "SmartArt", c: true, o: 0 },
      { t: "smartart", c: true, o: 1 },
      { t: "WordArt", c: false, o: 2 },
      { t: "Morph", c: false, o: 3 },
    ],
  },
  {
    page: 33,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A ordem dos efeitos de animação é controlada no ______ de Animação.",
    explicacao: "Painel.",
    cfg: { gabarito: "Painel" },
    alts: [
      { t: "Painel", c: true, o: 0 },
      { t: "painel", c: true, o: 1 },
      { t: "Mestre", c: false, o: 2 },
      { t: "Layout", c: false, o: 3 },
    ],
  },
  {
    page: 35,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: 'A opção "Com o anterior" executa o efeito ao mesmo tempo que o efeito anterior.',
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 36,
    formato: "complete_lacuna",
    semanas: 3,
    enunciado: 'A opção "Após o anterior" inicia o efeito ______ o anterior terminar.',
    explicacao: "depois / após.",
    cfg: { gabarito: "depois" },
    alts: [
      { t: "depois", c: true, o: 0 },
      { t: "após", c: true, o: 1 },
      { t: "antes", c: false, o: 2 },
      { t: "junto", c: false, o: 3 },
    ],
  },
  {
    page: 42,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual recurso padroniza layouts e elementos em vários slides?",
    explicacao: "Mestre de Slides.",
    alts: [
      { t: "Mestre de Slides", c: true, o: 0 },
      { t: "mestre de slides", c: true, o: 1 },
      { t: "Slide Master", c: true, o: 2 },
    ],
  },
  {
    page: 45,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para listar e selecionar objetos sobrepostos, use o ______ de Seleção.",
    explicacao: "Painel.",
    cfg: { gabarito: "Painel" },
    alts: [
      { t: "Painel", c: true, o: 0 },
      { t: "painel", c: true, o: 1 },
      { t: "Mestre", c: false, o: 2 },
      { t: "Tema", c: false, o: 3 },
    ],
  },
  {
    page: 56,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual tecla encerra o modo de apresentação de slides?",
    explicacao: "Esc.",
    alts: [
      { t: "Esc", c: true, o: 0 },
      { t: "ESC", c: true, o: 1 },
      { t: "Escape", c: true, o: 2 },
    ],
  },
  {
    page: 63,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para exibir só um subconjunto de slides sem apagar os outros, cria-se uma Apresentação ______.",
    explicacao: "Personalizada.",
    cfg: { gabarito: "Personalizada" },
    alts: [
      { t: "Personalizada", c: true, o: 0 },
      { t: "personalizada", c: true, o: 1 },
      { t: "Oculta", c: false, o: 2 },
      { t: "Mestra", c: false, o: 3 },
    ],
  },
  {
    page: 66,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "Ocultar Slide remove o slide do arquivo permanentemente.",
    explicacao: "Falso: só impede a exibição normal.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 70,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual recurso agrupa slides em blocos (ex.: Introdução, Desenvolvimento)?",
    explicacao: "Seções.",
    alts: [
      { t: "Seções", c: true, o: 0 },
      { t: "secoes", c: true, o: 1 },
      { t: "seções", c: true, o: 2 },
    ],
  },
  {
    page: 74,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para reduzir o tamanho de vídeos/áudios no arquivo, usa-se Compactar ______.",
    explicacao: "Mídia.",
    cfg: { gabarito: "Mídia" },
    alts: [
      { t: "Mídia", c: true, o: 0 },
      { t: "Midia", c: true, o: 1 },
      { t: "Tema", c: false, o: 2 },
      { t: "Layout", c: false, o: 3 },
    ],
  },
  {
    page: 79,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual é a extensão padrão moderna de uma apresentação PowerPoint editável?",
    explicacao: ".pptx",
    alts: [
      { t: ".pptx", c: true, o: 0 },
      { t: "pptx", c: true, o: 1 },
    ],
  },
  {
    page: 80,
    formato: "complete_lacuna",
    semanas: 3,
    enunciado: "A extensão ______ abre direto em modo de apresentação.",
    explicacao: ".ppsx",
    cfg: { gabarito: ".ppsx" },
    alts: [
      { t: ".ppsx", c: true, o: 0 },
      { t: "ppsx", c: true, o: 1 },
      { t: ".pptx", c: false, o: 2 },
      { t: ".pptm", c: false, o: 3 },
    ],
  },
  {
    page: 82,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Apresentações com macros usam tipicamente a extensão ______.",
    explicacao: ".pptm",
    cfg: { gabarito: ".pptm" },
    alts: [
      { t: ".pptm", c: true, o: 0 },
      { t: "pptm", c: true, o: 1 },
      { t: ".pptx", c: false, o: 2 },
      { t: ".ppsx", c: false, o: 3 },
    ],
  },
  {
    page: 85,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual atalho desfaz a última ação?",
    explicacao: "Ctrl+Z.",
    alts: [
      { t: "Ctrl+Z", c: true, o: 0 },
      { t: "Ctrl + Z", c: true, o: 1 },
      { t: "ctrl+z", c: true, o: 2 },
    ],
  },
  {
    page: 87,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "O atalho para salvar a apresentação é ______.",
    explicacao: "Ctrl+S.",
    cfg: { gabarito: "Ctrl+S" },
    alts: [
      { t: "Ctrl+S", c: true, o: 0 },
      { t: "Ctrl + S", c: true, o: 1 },
      { t: "Ctrl+P", c: false, o: 2 },
      { t: "Ctrl+Z", c: false, o: 3 },
    ],
  },
  {
    page: 90,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual atalho aplica itálico ao texto selecionado?",
    explicacao: "Ctrl+I.",
    alts: [
      { t: "Ctrl+I", c: true, o: 0 },
      { t: "Ctrl + I", c: true, o: 1 },
      { t: "ctrl+i", c: true, o: 2 },
    ],
  },
  {
    page: 2,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado: "Como se chama o conjunto de cores, fontes e efeitos padronizados do PowerPoint?",
    explicacao: "Tema.",
    alts: [
      { t: "Tema", c: true, o: 0 },
      { t: "tema", c: true, o: 1 },
    ],
  },
  {
    page: 105,
    formato: "verdadeiro_falso",
    semanas: 3,
    enunciado:
      "Mestre de Slides, Seções e recursos de navegação ajudam a padronizar e organizar apresentações grandes.",
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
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

const sql = `-- Variantes Hebert PowerPoint
-- Origem b7b7…; variantes b5b5… / alts b4b4…
-- semanas_apos 2≈14d; 3≈21d

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
${vRows.join(",\n")}
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (id, variante_id, texto, correta, ordem) VALUES
${aRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;
`;

fs.writeFileSync(
  path.join(ROOT, "supabase/migrations/20260825_hebert_powerpoint_variantes.sql"),
  sql,
);
fs.writeFileSync(
  path.join(ATIV, "_hebert_ppt_variantes_report.json"),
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
