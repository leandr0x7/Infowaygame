/**
 * Variantes Hebert Windows → outros formatos (questao_variantes).
 * semanas_apos: 2 (padrão) ou 3/4 para 2ª onda.
 * UUID: e8 variantes / e9 alts
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

const pad = (n, w = 12) => String(n).padStart(w, "0");
const V = (n) => `e8e8e8e8-0000-4000-8000-${pad(n)}`;
const VA = (n) => `e9e9e9e9-0000-4000-8000-${pad(n)}`;
const Q = (n) => `d8d8d8d8-0000-4000-8000-${pad(n)}`;
const esc = (s) => String(s).replace(/'/g, "''");

/** @type {Array<{origem:number, formato:string, semanas:number, ordem:number, enunciado:string, explicacao:string, cfg?:object, alts:Array<{t:string,c:boolean,o:number}>}>} */
const variants = [
  {
    origem: 1,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "A tecla _____ envia o arquivo selecionado para a Lixeira (quando aplicável).",
    explicacao: "Delete (ou Del) envia à Lixeira; Shift+Delete exclui permanente.",
    cfg: { gabarito: "Delete" },
    alts: [
      { t: "Delete", c: true, o: 0 },
      { t: "Enter", c: false, o: 1 },
      { t: "Esc", c: false, o: 2 },
      { t: "Tab", c: false, o: 3 },
    ],
  },
  {
    origem: 2,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "Com a janela maximizada, o botão _____ a devolve ao tamanho anterior sem fechar.",
    explicacao: "Restaurar; Minimizar manda para a barra; Fechar encerra.",
    cfg: { gabarito: "Restaurar" },
    alts: [
      { t: "Restaurar", c: true, o: 0 },
      { t: "Minimizar", c: false, o: 1 },
      { t: "Maximizar", c: false, o: 2 },
      { t: "Fechar", c: false, o: 3 },
    ],
  },
  {
    origem: 3,
    formato: "resposta_digitada",
    semanas: 2,
    ordem: 1,
    enunciado: "Qual letra completa o atalho Windows + ___ que abre a Central de Ações/notificações?",
    explicacao: "Windows + A abre notificações / Configurações rápidas conforme a versão.",
    alts: [
      { t: "A", c: true, o: 0 },
      { t: "a", c: true, o: 1 },
    ],
  },
  {
    origem: 5,
    formato: "multipla_escolha",
    semanas: 2,
    ordem: 1,
    enunciado: "Um atalho na Área de Trabalho representa:",
    explicacao: "É um ponteiro para o original, não uma segunda cópia física do arquivo.",
    alts: [
      { t: "Um ponteiro para o arquivo ou app original", c: true, o: 0 },
      { t: "Sempre uma cópia completa do arquivo", c: false, o: 1 },
      { t: "Um backup automático na nuvem", c: false, o: 2 },
      { t: "Um vírus disfarçado de ícone", c: false, o: 3 },
    ],
  },
  {
    origem: 7,
    formato: "resposta_digitada",
    semanas: 2,
    ordem: 1,
    enunciado: "Qual tecla costuma cancelar ou interromper uma operação em andamento?",
    explicacao: "Esc (Escape) cancela diálogos e operações em muitos contextos.",
    alts: [
      { t: "Esc", c: true, o: 0 },
      { t: "ESC", c: true, o: 1 },
      { t: "Escape", c: true, o: 2 },
    ],
  },
  {
    origem: 9,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O atalho Windows + _____ abre a Pesquisa do Windows.",
    explicacao: "Windows + S abre a busca.",
    cfg: { gabarito: "S" },
    alts: [
      { t: "S", c: true, o: 0 },
      { t: "E", c: false, o: 1 },
      { t: "L", c: false, o: 2 },
      { t: "R", c: false, o: 3 },
    ],
  },
  {
    origem: 11,
    formato: "resposta_digitada",
    semanas: 2,
    ordem: 1,
    enunciado: "Qual atalho bloqueia rapidamente a sessão do Windows?",
    explicacao: "Windows + L (ou Win + L) bloqueia a tela.",
    alts: [
      { t: "Win + L", c: true, o: 0 },
      { t: "Windows + L", c: true, o: 1 },
      { t: "Win+L", c: true, o: 2 },
    ],
  },
  {
    origem: 12,
    formato: "resposta_digitada",
    semanas: 2,
    ordem: 1,
    enunciado: "Qual atalho alterna entre as janelas abertas?",
    explicacao: "Alt + Tab alterna entre janelas.",
    alts: [
      { t: "Alt + Tab", c: true, o: 0 },
      { t: "Alt+Tab", c: true, o: 1 },
    ],
  },
  {
    origem: 14,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "No Windows 11, o recurso que organiza janelas em regiões da tela chama-se Layouts de _____ (Snap Layouts).",
    explicacao: "Snap Layouts / Layouts de Ajuste dividem a tela.",
    cfg: { gabarito: "Ajuste" },
    alts: [
      { t: "Ajuste", c: true, o: 0 },
      { t: "Arquivo", c: false, o: 1 },
      { t: "Backup", c: false, o: 2 },
      { t: "Registro", c: false, o: 3 },
    ],
  },
  {
    origem: 15,
    formato: "verdadeiro_falso",
    semanas: 2,
    ordem: 1,
    enunciado: "Copiar e colar mantém o arquivo original no local de origem; recortar remove do local original.",
    explicacao: "Copiar duplica; recortar move.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    origem: 17,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O atalho Windows + Shift + _____ abre a ferramenta de captura de tela.",
    explicacao: "Windows + Shift + S inicia o recorte/captura.",
    cfg: { gabarito: "S" },
    alts: [
      { t: "S", c: true, o: 0 },
      { t: "P", c: false, o: 1 },
      { t: "C", c: false, o: 2 },
      { t: "V", c: false, o: 3 },
    ],
  },
  {
    origem: 20,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "Windows + _____ abre a caixa de diálogo Executar.",
    explicacao: "Windows + R abre Executar.",
    cfg: { gabarito: "R" },
    alts: [
      { t: "R", c: true, o: 0 },
      { t: "E", c: false, o: 1 },
      { t: "X", c: false, o: 2 },
      { t: "D", c: false, o: 3 },
    ],
  },
  {
    origem: 21,
    formato: "complete_lacuna",
    semanas: 3,
    ordem: 1,
    enunciado: "No Windows 11, Windows + _____ abre os Layouts de Ajuste (Snap).",
    explicacao: "Windows + Z mostra os layouts de encaixe.",
    cfg: { gabarito: "Z" },
    alts: [
      { t: "Z", c: true, o: 0 },
      { t: "S", c: false, o: 1 },
      { t: "A", c: false, o: 2 },
      { t: "L", c: false, o: 3 },
    ],
  },
  {
    origem: 23,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O histórico da Área de Transferência abre com Windows + _____.",
    explicacao: "Windows + V abre o histórico do clipboard.",
    cfg: { gabarito: "V" },
    alts: [
      { t: "V", c: true, o: 0 },
      { t: "C", c: false, o: 1 },
      { t: "X", c: false, o: 2 },
      { t: "B", c: false, o: 3 },
    ],
  },
  {
    origem: 24,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "Para escolher como projetar em outro monitor, usa-se Windows + _____.",
    explicacao: "Windows + P abre as opções de projeção.",
    cfg: { gabarito: "P" },
    alts: [
      { t: "P", c: true, o: 0 },
      { t: "D", c: false, o: 1 },
      { t: "M", c: false, o: 2 },
      { t: "H", c: false, o: 3 },
    ],
  },
  {
    origem: 26,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "Para usar dois monitores como uma área de trabalho ampliada, a opção é _____.",
    explicacao: "Estender; Duplicar mostra a mesma imagem.",
    cfg: { gabarito: "Estender" },
    alts: [
      { t: "Estender", c: true, o: 0 },
      { t: "Duplicar", c: false, o: 1 },
      { t: "Somente segunda tela", c: false, o: 2 },
      { t: "Desconectar", c: false, o: 3 },
    ],
  },
  {
    origem: 28,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O software que permite ao sistema operacional conversar com um hardware específico chama-se _____.",
    explicacao: "Driver (controlador).",
    cfg: { gabarito: "driver" },
    alts: [
      { t: "driver", c: true, o: 0 },
      { t: "Driver", c: true, o: 1 },
      { t: "firewall", c: false, o: 2 },
      { t: "atalho", c: false, o: 3 },
    ],
  },
  {
    origem: 30,
    formato: "verdadeiro_falso",
    semanas: 2,
    ordem: 1,
    enunciado: "O Modo Avião tem como finalidade principal restringir comunicações sem fio do dispositivo.",
    explicacao: "Desativa/restringe Wi-Fi, Bluetooth etc.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    origem: 32,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O modo de energia que mantém o estado em baixo consumo para retomada rápida chama-se _____.",
    explicacao: "Suspender (sleep); hibernar grava no disco.",
    cfg: { gabarito: "Suspender" },
    alts: [
      { t: "Suspender", c: true, o: 0 },
      { t: "Formatar", c: false, o: 1 },
      { t: "Desfragmentar", c: false, o: 2 },
      { t: "Reiniciar forçado", c: false, o: 3 },
    ],
  },
  {
    origem: 36,
    formato: "complete_lacuna",
    semanas: 3,
    ordem: 1,
    enunciado: "Na _____, o estado da sessão pode ser salvo no disco para retomada posterior.",
    explicacao: "Hibernação grava o estado no armazenamento.",
    cfg: { gabarito: "hibernação" },
    alts: [
      { t: "hibernação", c: true, o: 0 },
      { t: "Hibernação", c: true, o: 1 },
      { t: "formatação", c: false, o: 2 },
      { t: "compactação", c: false, o: 3 },
    ],
  },
  {
    origem: 47,
    formato: "verdadeiro_falso",
    semanas: 2,
    ordem: 1,
    enunciado: "Ao arrastar um arquivo de C: para D: (unidades diferentes), o Windows normalmente copia o arquivo, mantendo o original.",
    explicacao: "Entre unidades diferentes o padrão é copiar; na mesma unidade costuma mover.",
    alts: [
      { t: "Verdadeiro", c: true, o: 0 },
      { t: "Falso", c: false, o: 1 },
    ],
  },
  {
    origem: 50,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O comando _____ consulta configurações IP das interfaces de rede no Windows.",
    explicacao: "ipconfig exibe/configura informações TCP/IP.",
    cfg: { gabarito: "ipconfig" },
    alts: [
      { t: "ipconfig", c: true, o: 0 },
      { t: "chkdsk", c: false, o: 1 },
      { t: "format", c: false, o: 2 },
      { t: "notepad", c: false, o: 3 },
    ],
  },
  {
    origem: 56,
    formato: "complete_lacuna",
    semanas: 2,
    ordem: 1,
    enunciado: "O comando sfc /_____ verifica e tenta reparar arquivos protegidos do Windows.",
    explicacao: "sfc /scannow varre e repara arquivos do sistema.",
    cfg: { gabarito: "scannow" },
    alts: [
      { t: "scannow", c: true, o: 0 },
      { t: "delete", c: false, o: 1 },
      { t: "format", c: false, o: 2 },
      { t: "install", c: false, o: 3 },
    ],
  },
  {
    origem: 58,
    formato: "multipla_escolha",
    semanas: 2,
    ordem: 1,
    enunciado: "No Prompt de Comando, qual comando lista arquivos e pastas do diretório atual?",
    explicacao: "dir lista o conteúdo; cd muda de pasta.",
    alts: [
      { t: "dir", c: true, o: 0 },
      { t: "cd", c: false, o: 1 },
      { t: "cls", c: false, o: 2 },
      { t: "exit", c: false, o: 3 },
    ],
  },
];

const vRows = [];
const aRows = [];
let va = 1;
const report = [];

variants.forEach((v, i) => {
  const vid = V(i + 1);
  const oid = Q(v.origem);
  const cfg = v.cfg ? `'${esc(JSON.stringify(v.cfg))}'::jsonb` : "'{}'::jsonb";
  vRows.push(
    `  ('${vid}', '${oid}', '${v.formato}', '${esc(v.enunciado)}', '${esc(v.explicacao)}', ${v.semanas}, ${v.ordem}, ${cfg})`,
  );
  for (const a of v.alts) {
    aRows.push(`  ('${VA(va++)}', '${vid}', '${esc(a.t)}', ${a.c}, ${a.o})`);
  }
  report.push({
    variante: vid,
    origem: oid,
    origem_n: v.origem,
    formato: v.formato,
    semanas_apos: v.semanas,
  });
});

const sql = `-- Variantes Hebert Windows: reescrita em outros formatos (revisão espaçada por tempo)
-- Origem: d8d8… questões do seed 20260820_seed_hebert_windows
-- semanas_apos: 2 = ~14 dias; 3 = ~21 dias (agendada_para = início da semana + N*7)
-- Idempotente.

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
${vRows.join(",\n")}
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (id, variante_id, texto, correta, ordem) VALUES
${aRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;
`;

fs.writeFileSync(
  path.join(ROOT, "supabase/migrations/20260821_hebert_windows_variantes.sql"),
  sql,
);
fs.writeFileSync(
  path.join(ROOT, "atividades/_hebert_windows_variantes_report.json"),
  JSON.stringify({ total: variants.length, variants: report }, null, 2),
);
console.log(JSON.stringify({ total: variants.length, byFmt: variants.reduce((a, v) => { a[v.formato]=(a[v.formato]||0)+1; return a; }, {}) }, null, 2));
