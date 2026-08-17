/**
 * Variantes Hebert Word → outros formatos (questao_variantes).
 * Origem: d7d7…; variantes e7e7… / alts e6e6… (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const report = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_word_seed_report.json"), "utf8"),
);
const pageToQid = report.pageToQid;

const pad = (n, w = 12) => String(n).padStart(w, "0");
const V = (n) => `e7e7e7e7-0000-4000-8000-${pad(n)}`;
const VA = (n) => `e6e6e6e6-0000-4000-8000-${pad(n)}`;
const esc = (s) => String(s).replace(/'/g, "''");

const variants = [
  {
    page: 5,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para começar uma página nova sem apertar Enter várias vezes, use uma _____.",
    explicacao: "Quebra de página.",
    cfg: { gabarito: "quebra de página" },
    alts: [
      { t: "quebra de página", c: true, o: 0 },
      { t: "Quebra de página", c: true, o: 1 },
      { t: "marca d'água", c: false, o: 2 },
      { t: "legenda", c: false, o: 3 },
    ],
  },
  {
    page: 9,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "No Word em português (Brasil), qual atalho seleciona todo o documento?",
    explicacao: "Ctrl+T (Selecionar tudo).",
    alts: [
      { t: "Ctrl + T", c: true, o: 0 },
      { t: "Ctrl+T", c: true, o: 1 },
      { t: "CTRL+T", c: true, o: 2 },
    ],
  },
  {
    page: 10,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Lista com símbolos antes de cada item usa _____.",
    explicacao: "Marcadores.",
    cfg: { gabarito: "marcadores" },
    alts: [
      { t: "marcadores", c: true, o: 0 },
      { t: "Marcadores", c: true, o: 1 },
      { t: "colunas", c: false, o: 2 },
      { t: "zoom", c: false, o: 3 },
    ],
  },
  {
    page: 15,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Como se chama a área inferior repetida nas páginas do documento?",
    explicacao: "Rodapé.",
    alts: [
      { t: "rodapé", c: true, o: 0 },
      { t: "Rodapé", c: true, o: 1 },
    ],
  },
  {
    page: 17,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual atalho desfaz a última ação no Word?",
    explicacao: "Ctrl+Z.",
    alts: [
      { t: "Ctrl + Z", c: true, o: 0 },
      { t: "Ctrl+Z", c: true, o: 1 },
    ],
  },
  {
    page: 19,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A extensão padrão moderna de documentos do Word é _____.",
    explicacao: ".docx",
    cfg: { gabarito: ".docx" },
    alts: [
      { t: ".docx", c: true, o: 0 },
      { t: "docx", c: true, o: 1 },
      { t: ".xlsx", c: false, o: 2 },
      { t: ".pptx", c: false, o: 3 },
    ],
  },
  {
    page: 29,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado: "Para o sumário automático funcionar bem, os títulos devem usar o quê?",
    explicacao: "Estilos de título.",
    alts: [
      { t: "estilos de título", c: true, o: 0 },
      { t: "Estilos de título", c: true, o: 1 },
      { t: "estilos", c: true, o: 2 },
    ],
  },
  {
    page: 31,
    formato: "multipla_escolha",
    semanas: 2,
    enunciado: "Só deixar o texto em negrito e maior faz o Word tratá-lo como Título do sumário?",
    explicacao: "Não: é preciso aplicar o estilo Título.",
    alts: [
      { t: "Não, é preciso o estilo Título", c: true, o: 0 },
      { t: "Sim, sempre automaticamente", c: false, o: 1 },
      { t: "Sim, se o zoom estiver em 100%", c: false, o: 2 },
      { t: "Sim, se o arquivo for .docx", c: false, o: 3 },
    ],
  },
  {
    page: 32,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para layouts diferentes em partes do mesmo arquivo, use quebra de _____.",
    explicacao: "Seção.",
    cfg: { gabarito: "seção" },
    alts: [
      { t: "seção", c: true, o: 0 },
      { t: "secao", c: true, o: 1 },
      { t: "linha", c: false, o: 2 },
      { t: "coluna", c: false, o: 3 },
    ],
  },
  {
    page: 36,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "O recurso que registra modificações para aceitar ou rejeitar depois é _____.",
    explicacao: "Controlar Alterações.",
    cfg: { gabarito: "Controlar Alterações" },
    alts: [
      { t: "Controlar Alterações", c: true, o: 0 },
      { t: "controlar alterações", c: true, o: 1 },
      { t: "WordArt", c: false, o: 2 },
      { t: "Zoom", c: false, o: 3 },
    ],
  },
  {
    page: 40,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual ferramenta copia a formatação de um trecho para outro?",
    explicacao: "Pincel de Formatação.",
    alts: [
      { t: "Pincel de Formatação", c: true, o: 0 },
      { t: "pincel de formatação", c: true, o: 1 },
      { t: "Pincel", c: true, o: 2 },
    ],
  },
  {
    page: 45,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Gerar cartas personalizadas a partir de uma lista de nomes é uso típico da _____.",
    explicacao: "Mala Direta.",
    cfg: { gabarito: "Mala Direta" },
    alts: [
      { t: "Mala Direta", c: true, o: 0 },
      { t: "mala direta", c: true, o: 1 },
      { t: "nota de fim", c: false, o: 2 },
      { t: "marca d'água", c: false, o: 3 },
    ],
  },
  {
    page: 47,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Como se chama unir células adjacentes em uma tabela?",
    explicacao: "Mesclar células.",
    alts: [
      { t: "mesclar células", c: true, o: 0 },
      { t: "Mesclar células", c: true, o: 1 },
      { t: "mesclar", c: true, o: 2 },
    ],
  },
  {
    page: 50,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "A nota de rodapé aparece normalmente no rodapé da página em que a referência foi inserida.",
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 57,
    formato: "complete_lacuna",
    semanas: 3,
    enunciado: "Numeração hierárquica de capítulos combina estilos de título com lista _____.",
    explicacao: "Multinível.",
    cfg: { gabarito: "multinível" },
    alts: [
      { t: "multinível", c: true, o: 0 },
      { t: "multinivel", c: true, o: 1 },
      { t: "simples só", c: false, o: 2 },
      { t: "oculta", c: false, o: 3 },
    ],
  },
  {
    page: 60,
    formato: "multipla_escolha",
    semanas: 2,
    enunciado: "Para cabeçalhos diferentes entre seções, o que costuma ser necessário?",
    explicacao: "Desativar Vincular ao Anterior.",
    alts: [
      { t: "Desativar Vincular ao Anterior", c: true, o: 0 },
      { t: "Desativar o zoom", c: false, o: 1 },
      { t: "Apagar todos os estilos", c: false, o: 2 },
      { t: "Converter o arquivo em .txt", c: false, o: 3 },
    ],
  },
  {
    page: 65,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Lista automática de figuras depende de _____ nas ilustrações.",
    explicacao: "Legendas.",
    cfg: { gabarito: "legendas" },
    alts: [
      { t: "legendas", c: true, o: 0 },
      { t: "Legendas", c: true, o: 1 },
      { t: "comentários", c: false, o: 2 },
      { t: "marcadores", c: false, o: 3 },
    ],
  },
  {
    page: 69,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Como se chama a referência dinâmica a outro elemento do documento (figura, título…)?",
    explicacao: "Referência cruzada.",
    alts: [
      { t: "referência cruzada", c: true, o: 0 },
      { t: "Referência cruzada", c: true, o: 1 },
      { t: "referencia cruzada", c: true, o: 2 },
    ],
  },
  {
    page: 72,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "Restringir a edição do documento é a mesma coisa que criptografá-lo com senha de abertura.",
    explicacao: "Falso: são proteções diferentes.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 76,
    formato: "multipla_escolha",
    semanas: 3,
    enunciado: "Na mala direta, depois de definir o documento principal, o passo seguinte mais lógico é:",
    explicacao: "Selecionar/criar a fonte de dados.",
    alts: [
      { t: "Selecionar ou criar a fonte de dados", c: true, o: 0 },
      { t: "Concluir a mesclagem imediatamente", c: false, o: 1 },
      { t: "Apagar todos os estilos", c: false, o: 2 },
      { t: "Desativar a verificação ortográfica", c: false, o: 3 },
    ],
  },
  {
    page: 77,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Ao colar da web, use colagem que mantenha somente o _____ para limpar formatação.",
    explicacao: "Texto.",
    cfg: { gabarito: "texto" },
    alts: [
      { t: "texto", c: true, o: 0 },
      { t: "Texto", c: true, o: 1 },
      { t: "HTML completo", c: false, o: 2 },
      { t: "vídeo", c: false, o: 3 },
    ],
  },
  {
    page: 80,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "Pressionar Enter várias vezes é a melhor forma profissional de espaçar capítulos em docs longos.",
    explicacao: "Falso: prefira quebras e estilos.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 81,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual recurso guarda trechos reutilizáveis de texto no Word?",
    explicacao: "AutoTexto.",
    alts: [
      { t: "AutoTexto", c: true, o: 0 },
      { t: "Autotexto", c: true, o: 1 },
      { t: "auto texto", c: true, o: 2 },
    ],
  },
  {
    page: 82,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Dividir palavras automaticamente no fim da linha é função da _____.",
    explicacao: "Hifenização.",
    cfg: { gabarito: "hifenização" },
    alts: [
      { t: "hifenização", c: true, o: 0 },
      { t: "Hifenização", c: true, o: 1 },
      { t: "hifenizacao", c: true, o: 2 },
      { t: "mala direta", c: false, o: 3 },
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

const sql = `-- Variantes Hebert Word
-- Origem d7d7…; variantes e7e7… / alts e6e6…
-- semanas_apos 2≈14d; 3≈21d

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
${vRows.join(",\n")}
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (id, variante_id, texto, correta, ordem) VALUES
${aRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;
`;

fs.writeFileSync(
  path.join(ROOT, "supabase/migrations/20260823_hebert_word_variantes.sql"),
  sql,
);
fs.writeFileSync(
  path.join(ATIV, "_hebert_word_variantes_report.json"),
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
