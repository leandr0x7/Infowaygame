/**
 * Variantes Hebert Workspace → outros formatos.
 * Origem c9c9…; variantes e5e5… / alts e4e4… (hex válido).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const ATIV = path.join(ROOT, "atividades");

const report = JSON.parse(
  fs.readFileSync(path.join(ATIV, "_hebert_workspace_seed_report.json"), "utf8"),
);
const pageToQid = report.pageToQid;

const pad = (n, w = 12) => String(n).padStart(w, "0");
const V = (n) => `e5e5e5e5-0000-4000-8000-${pad(n)}`;
const VA = (n) => `e4e4e4e4-0000-4000-8000-${pad(n)}`;
const esc = (s) => String(s).replace(/'/g, "''");

const variants = [
  {
    page: 4,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual serviço do Google Workspace gerencia e-mails?",
    explicacao: "Gmail.",
    alts: [
      { t: "Gmail", c: true, o: 0 },
      { t: "gmail", c: true, o: 1 },
    ],
  },
  {
    page: 3,
    formato: "multipla_escolha",
    semanas: 2,
    enunciado: "O Google Drive pode armazenar arquivos que não foram criados no Docs/Sheets/Slides?",
    explicacao: "Sim: PDF, imagens, Office etc.",
    alts: [
      { t: "Sim", c: true, o: 0 },
      { t: "Não, só Docs/Sheets/Slides", c: false, o: 1 },
      { t: "Só PDFs", c: false, o: 2 },
      { t: "Só imagens", c: false, o: 3 },
    ],
  },
  {
    page: 7,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual app do Google cria planilhas eletrônicas?",
    explicacao: "Google Sheets.",
    alts: [
      { t: "Google Sheets", c: true, o: 0 },
      { t: "Sheets", c: true, o: 1 },
      { t: "sheets", c: true, o: 2 },
    ],
  },
  {
    page: 8,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Videoconferência no Workspace usa principalmente o Google ______.",
    explicacao: "Meet.",
    cfg: { gabarito: "Meet" },
    alts: [
      { t: "Meet", c: true, o: 0 },
      { t: "meet", c: true, o: 1 },
      { t: "Drive", c: false, o: 2 },
      { t: "Forms", c: false, o: 3 },
    ],
  },
  {
    page: 9,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado: "Qual app do Google cria apresentações de slides?",
    explicacao: "Google Slides.",
    alts: [
      { t: "Google Slides", c: true, o: 0 },
      { t: "Slides", c: true, o: 1 },
      { t: "slides", c: true, o: 2 },
    ],
  },
  {
    page: 13,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Quem só pode ver o arquivo, sem editar, tem permissão de ______.",
    explicacao: "Leitor/Visualizador.",
    cfg: { gabarito: "visualizador" },
    alts: [
      { t: "visualizador", c: true, o: 0 },
      { t: "leitor", c: true, o: 1 },
      { t: "Visualizador", c: true, o: 2 },
      { t: "editor", c: false, o: 3 },
    ],
  },
  {
    page: 15,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual permissão permite alterar o conteúdo de um arquivo no Drive?",
    explicacao: "Editor.",
    alts: [
      { t: "Editor", c: true, o: 0 },
      { t: "editor", c: true, o: 1 },
    ],
  },
  {
    page: 16,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "No Drive, o que usamos para agrupar e organizar arquivos?",
    explicacao: "Pastas.",
    alts: [
      { t: "Pasta", c: true, o: 0 },
      { t: "Pastas", c: true, o: 1 },
      { t: "pasta", c: true, o: 2 },
    ],
  },
  {
    page: 17,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "Mover um arquivo de pasta no Drive apaga o arquivo original e cria outro novo.",
    explicacao: "Falso: o arquivo é o mesmo, só muda de pasta.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 23,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Como se chama a pasta das mensagens recebidas no Gmail?",
    explicacao: "Caixa de entrada.",
    alts: [
      { t: "Caixa de entrada", c: true, o: 0 },
      { t: "caixa de entrada", c: true, o: 1 },
      { t: "Inbox", c: true, o: 2 },
    ],
  },
  {
    page: 26,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Arquivar uma mensagem a remove principalmente da ______.",
    explicacao: "Caixa de entrada.",
    cfg: { gabarito: "Caixa de entrada" },
    alts: [
      { t: "Caixa de entrada", c: true, o: 0 },
      { t: "caixa de entrada", c: true, o: 1 },
      { t: "Lixeira", c: false, o: 2 },
      { t: "Spam", c: false, o: 3 },
    ],
  },
  {
    page: 28,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "E-mails ainda não enviados ficam em ______.",
    explicacao: "Rascunhos.",
    cfg: { gabarito: "Rascunhos" },
    alts: [
      { t: "Rascunhos", c: true, o: 0 },
      { t: "rascunhos", c: true, o: 1 },
      { t: "Spam", c: false, o: 2 },
      { t: "Enviados", c: false, o: 3 },
    ],
  },
  {
    page: 29,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Qual campo oculta o e-mail do destinatário dos outros?",
    explicacao: "Cco ou Bcc.",
    alts: [
      { t: "Cco", c: true, o: 0 },
      { t: "Bcc", c: true, o: 1 },
      { t: "CCO", c: true, o: 2 },
      { t: "BCC", c: true, o: 3 },
    ],
  },
  {
    page: 30,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Agenda e compromissos no Workspace usam o Google ______.",
    explicacao: "Calendar.",
    cfg: { gabarito: "Calendar" },
    alts: [
      { t: "Calendar", c: true, o: 0 },
      { t: "calendar", c: true, o: 1 },
      { t: "Meet", c: false, o: 2 },
      { t: "Drive", c: false, o: 3 },
    ],
  },
  {
    page: 33,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "Um evento do Calendar pode incluir um link de reunião do Google Meet.",
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 34,
    formato: "resposta_digitada",
    semanas: 3,
    enunciado: "Qual app do Google cria formulários e questionários?",
    explicacao: "Google Forms.",
    alts: [
      { t: "Google Forms", c: true, o: 0 },
      { t: "Forms", c: true, o: 1 },
      { t: "forms", c: true, o: 2 },
    ],
  },
  {
    page: 36,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Para analisar respostas do Forms em tabela, usa-se o Google ______.",
    explicacao: "Sheets.",
    cfg: { gabarito: "Sheets" },
    alts: [
      { t: "Sheets", c: true, o: 0 },
      { t: "sheets", c: true, o: 1 },
      { t: "Slides", c: false, o: 2 },
      { t: "Meet", c: false, o: 3 },
    ],
  },
  {
    page: 39,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "A administração centralizada da organização fica no Google ______ Console.",
    explicacao: "Admin.",
    cfg: { gabarito: "Admin" },
    alts: [
      { t: "Admin", c: true, o: 0 },
      { t: "admin", c: true, o: 1 },
      { t: "Forms", c: false, o: 2 },
      { t: "Drive", c: false, o: 3 },
    ],
  },
  {
    page: 14,
    formato: "verdadeiro_falso",
    semanas: 3,
    enunciado: "Ter permissão de editor garante automaticamente o mesmo controle de compartilhamento do proprietário.",
    explicacao: "Falso.",
    alts: [
      { t: "Verdadeiro", c: false, o: 0 },
      { t: "Falso", c: true, o: 1 },
    ],
  },
  {
    page: 43,
    formato: "complete_lacuna",
    semanas: 2,
    enunciado: "Mesmo na nuvem, ainda é necessário controlar ______ de acesso aos arquivos.",
    explicacao: "Permissões.",
    cfg: { gabarito: "permissões" },
    alts: [
      { t: "permissões", c: true, o: 0 },
      { t: "permissoes", c: true, o: 1 },
      { t: "Permissões", c: true, o: 2 },
      { t: "temas", c: false, o: 3 },
    ],
  },
  {
    page: 20,
    formato: "resposta_digitada",
    semanas: 2,
    enunciado: "Arquivo interno: com quem devemos compartilhar?",
    explicacao: "Só com autorizados.",
    alts: [
      { t: "autorizados", c: true, o: 0 },
      { t: "pessoas autorizadas", c: true, o: 1 },
      { t: "usuários autorizados", c: true, o: 2 },
    ],
  },
  {
    page: 25,
    formato: "verdadeiro_falso",
    semanas: 2,
    enunciado: "No Gmail é possível anexar arquivos a uma mensagem (respeitando limites).",
    explicacao: "Verdadeiro.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    page: 5,
    formato: "complete_lacuna",
    semanas: 3,
    enunciado: "Documento de texto colaborativo no Workspace: Google ______.",
    explicacao: "Docs.",
    cfg: { gabarito: "Docs" },
    alts: [
      { t: "Docs", c: true, o: 0 },
      { t: "docs", c: true, o: 1 },
      { t: "Sheets", c: false, o: 2 },
      { t: "Meet", c: false, o: 3 },
    ],
  },
  {
    page: 42,
    formato: "verdadeiro_falso",
    semanas: 3,
    enunciado: "O mesmo arquivo no Drive pode ter um usuário como editor e outro só como visualizador.",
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

const sql = `-- Variantes Hebert Workspace
-- Origem c9c9…; variantes e5e5… / alts e4e4…
-- semanas_apos 2≈14d; 3≈21d

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
${vRows.join(",\n")}
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (id, variante_id, texto, correta, ordem) VALUES
${aRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;
`;

fs.writeFileSync(
  path.join(ROOT, "supabase/migrations/20260826_hebert_workspace_variantes.sql"),
  sql,
);
fs.writeFileSync(
  path.join(ATIV, "_hebert_workspace_variantes_report.json"),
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
