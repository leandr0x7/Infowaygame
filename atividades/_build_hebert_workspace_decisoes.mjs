/**
 * Decisões Hebert Google Workspace — QUESTÕES GOOGLE WORKSPACE.pdf → trilha workspace
 * Banco atual ≈ 33 qs (Drive/Docs/Sheets/Slides/Meet/Keep/Forms intro).
 */
import fs from "fs";

/** @typedef {{ decisao: string, formato: string, trilha: string, nivel: string, conceito: string, nota: string }} Dec */
/** @type {Record<number, Dec>} */
const D = {};
const set = (n, o) => {
  D[n] = o;
};
const T = "workspace";

set(1, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Básico", nota: "Só título" });
set(12, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Intermediário", nota: "Só título" });
set(22, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Avançado", nota: "Só título" });

// —— BÁSICO 2–11 ——
set(2, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Serviços do Workspace", nota: "Banco já define Workspace; lista só apps Google" });
set(3, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Drive aceita outros arquivos", nota: "Nuance: não é exclusivo Docs/Sheets/Slides" });
set(4, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Gmail = e-mail", nota: "Pouco nomeado no banco atual" });
set(5, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Docs colaborativo", nota: "Banco já Docs vs Word / trabalho em grupo" });
set(6, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Drive compartilhável", nota: "Banco cobre compartilhar pasta/arquivo" });
set(7, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Google Sheets", nota: "Banco já tem lacuna Sheets" });
set(8, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Google Meet", nota: "Banco já Meet/reunião" });
set(9, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Google Slides", nota: "Banco já Apresentações" });
set(10, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Associação INCORRETA (Forms≠vídeo)", nota: "Discriminação útil" });
set(11, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Colaboração em tempo real", nota: "Já coberto" });

// —— INTERMEDIÁRIO 13–21 ——
set(13, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Permissão leitor/visualizador", nota: "Níveis de permissão — prioridade" });
set(14, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Editor ≠ dono (compartilhamento)", nota: "Nuance de papéis" });
set(15, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Trocar visualizador → editor", nota: "Caso prático" });
set(16, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "intermediario", conceito: "Pastas organizam arquivos", nota: "Organização Drive" });
set(17, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Mover ≠ apagar", nota: "Conceito de nuvem" });
set(18, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Busca no Drive", nota: "Localizar arquivo" });
set(19, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Compartilhar com pessoas específicas", nota: "Reforço compartilhado" });
set(20, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Arquivo interno: restringir acesso", nota: "Segurança no Drive" });
set(21, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Share com 1 ≠ share com todos", nota: "Escopo do compartilhamento" });

// —— AVANÇADO 23–43 ——
set(23, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "avancado", conceito: "Caixa de entrada (Gmail)", nota: "Gmail operacional — pouco no banco" });
set(24, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Responder e-mail", nota: "Gmail" });
set(25, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Anexar arquivos", nota: "Gmail" });
set(26, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Arquivar mensagem", nota: "Gmail" });
set(27, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Pesquisa no Gmail", nota: "Gmail" });
set(28, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Rascunhos", nota: "Gmail" });
set(29, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Cco / Bcc", nota: "Campo oculto — prioridade" });
set(30, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Google Calendar", nota: "Agenda — ausente no banco" });
set(31, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Evento: data/hora/participantes", nota: "Calendar" });
set(32, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Agendar reunião no Calendar", nota: "Caso" });
set(33, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Calendar + Meet", nota: "Integração" });
set(34, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Google Forms", nota: "Banco já lacuna Forms" });
set(35, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Forms: pesquisa de satisfação", nota: "Caso de uso" });
set(36, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Forms → Sheets", nota: "Export/análise — prioridade" });
set(37, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Forms + Sheets juntos", nota: "Pipeline" });
set(38, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Pergunta múltipla escolha no Forms", nota: "Tipo de pergunta" });
set(39, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Admin Console", nota: "Admin org — novo" });
set(40, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Políticas do administrador", nota: "Par Admin" });
set(41, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Arquivo confidencial: checar permissões", nota: "Boas práticas" });
set(42, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Editar para um, só ver para outro", nota: "Permissões seletivas" });
set(43, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Nuvem ainda precisa de permissões", nota: "Mito — ERRADO/falso" });

const inv = JSON.parse(fs.readFileSync("atividades/_hebert_workspace_inventory.json", "utf8")).rows;
const rows = inv.map((r) => {
  const d = D[r.pagina] || {
    decisao: "adiar",
    formato: r.formato,
    trilha: T,
    nivel: r.nivel,
    conceito: `p.${r.pagina}`,
    nota: "Sem decisão — revisar",
  };
  return { pagina: r.pagina, ...d, enunciado_curto: r.enunciado };
});

const resumo = rows.reduce((a, r) => {
  a[r.decisao] = (a[r.decisao] || 0) + 1;
  return a;
}, {});
const lote = rows.filter((r) => r.decisao === "nova" || r.decisao === "variante");

fs.writeFileSync(
  "atividades/_hebert_workspace_decisoes.json",
  JSON.stringify({ resumo, lote1_count: lote.length, rows }, null, 2),
);

const md = [
  "# Decisões — QUESTÕES GOOGLE WORKSPACE.pdf (Hebert)",
  "",
  "Trilha: **workspace**. Banco atual ≈ 33 qs.",
  "",
  "## Resumo",
  "",
  ...Object.entries(resumo).map(([k, v]) => `- **${k}**: ${v}`),
  "",
  `**Lote 1 (nova + variante): ${lote.length}**`,
  "",
  "| Pág | Decisão | Formato | Nível | Conceito | Nota |",
  "|---:|---|---|---|---|---|",
  ...rows.map(
    (r) =>
      `| ${r.pagina} | ${r.decisao} | ${r.formato} | ${r.nivel} | ${r.conceito} | ${r.nota} |`,
  ),
  "",
];
fs.writeFileSync("atividades/_hebert_workspace_decisoes.md", md.join("\n"));

console.log(
  JSON.stringify(
    {
      resumo,
      lote1: lote.length,
      byNivel: lote.reduce((a, r) => {
        a[r.nivel] = (a[r.nivel] || 0) + 1;
        return a;
      }, {}),
      byFmt: lote.reduce((a, r) => {
        a[r.formato] = (a[r.formato] || 0) + 1;
        return a;
      }, {}),
      novas: lote.filter((r) => r.decisao === "nova").length,
      variantes: lote.filter((r) => r.decisao === "variante").length,
    },
    null,
    2,
  ),
);
