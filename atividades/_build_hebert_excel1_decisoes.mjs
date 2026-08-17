/**
 * Decisões Hebert Excel 1º — QUESTÕES EXCEL.pdf → trilha excel
 * Banco já tem ~139 qs (incl. Excel 2 Hebert = 75). Este PDF = 35 (concurso CESPE/FGV/FEPESE).
 */
import fs from "fs";

/** @typedef {{ decisao: string, formato: string, trilha: string, nivel: string, conceito: string, nota: string }} Dec */
/** @type {Record<number, Dec>} */
const D = {};
const set = (n, o) => {
  D[n] = o;
};
const T = "excel";

set(1, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Básico", nota: "Só título" });
set(13, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Intermediário", nota: "Só título" });
set(25, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Avançado", nota: "Só título" });

// —— BÁSICO ——
set(2, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Ajuste automático de coluna (duplo clique)", nota: "Nuance de interface — pouco no banco" });
set(3, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Célula = interseção", nota: "Saturado (banco + Excel 2)" });
set(4, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Fórmula começa com =", nota: "Saturado" });
set(5, { decisao: "adiar", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Selecionar linha/coluna pelo cabeçalho", nota: "Banco já cobre; VF útil se espaçado" });
set(6, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "A1+B1 aritmética", nota: "Trivial / saturado" });
set(7, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Extensão .xlsx", nota: "Já no Excel 2" });
set(8, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "SOMA(A1:A4)", nota: "Saturado" });
set(9, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "O que é o Excel", nota: "Intro óbvia; banco tem" });
set(10, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "SOMA intervalo", nota: "Saturado" });
set(11, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Quebrar texto automaticamente (botão)", nota: "Distingue de Mesclar — útil" });
set(12, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Mesclar células", nota: "Saturado (banco + Excel 2)" });

// —— INTERMEDIÁRIO ——
set(14, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Símbolo $ (absoluta)", nota: "Excel 2 já tem $; reforço curto" });
set(15, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Precedência * e -", nota: "Excel 2 já tem" });
set(16, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "MÉDIA e células vazias", nota: "Excel 2 já tem" });
set(17, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "MÁXIMO", nota: "Saturado" });
set(18, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Célula com dados da Internet", nota: "CESPE 2023 — nuance pouco coberta" });
set(19, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE comparação A1>B1", nota: "Reforço SE" });
set(20, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "CONT.SE", nota: "Excel 2 tem; reforço" });
set(21, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SOMASE >50", nota: "Excel 2 cobre SOMASE" });
set(22, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SOMASE critérios", nota: "Saturado" });
set(23, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Função SOMA", nota: "Saturado" });
set(24, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE Negativo/Positivo", nota: "Caso SE simples" });

// —— AVANÇADO ——
set(26, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "PDF com tabela → Excel", nota: "CESPE 2023 — fluxo real" });
set(27, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Mesclar e Centralizar (título)", nota: "Caso FGV; espaçar de mesclar básico" });
set(28, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Preenchimento Ctrl+C (série Fibonacci)", nota: "Caso FGV único — prioridade" });
set(29, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Planilha compartilhada / coedição", nota: "CESPE PC-PE — pouco no banco" });
set(30, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Excluir coluna e impacto nas células", nota: "FGV — efeito de exclusão" });
set(31, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Função OU (resultado)", nota: "Caso FEPESE" });
set(32, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SOMA conjunto", nota: "Saturado" });
set(33, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Cópia $A2+B$1 → D3", nota: "Excel 2 já tem mista; reforço" });
set(34, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SOMASE >100", nota: "Saturado" });
set(35, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "MÁXIMO − MÍNIMO", nota: "Combinação curta útil" });
set(36, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SE com * ou +", nota: "Caso SE" });
set(37, { decisao: "descartar", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Selecionar linha/coluna (clone p.5)", nota: "Idêntica à p.5" });
set(38, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Formatar intervalo como moeda", nota: "CESPE — formatação em lote" });

const inv = JSON.parse(fs.readFileSync("atividades/_hebert_excel1_inventory.json", "utf8")).rows;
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
  "atividades/_hebert_excel1_decisoes.json",
  JSON.stringify({ resumo, lote1_count: lote.length, rows }, null, 2),
);

const md = [
  "# Decisões — QUESTÕES EXCEL.pdf (1º Hebert)",
  "",
  "Trilha: **excel**. Banco atual ≈ 139 qs (já inclui Excel 2 Hebert).",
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
fs.writeFileSync("atividades/_hebert_excel1_decisoes.md", md.join("\n"));

console.log(
  JSON.stringify(
    {
      resumo,
      lote1: lote.length,
      novas: lote.filter((r) => r.decisao === "nova").length,
      variantes: lote.filter((r) => r.decisao === "variante").length,
      byNivel: lote.reduce((a, r) => {
        a[r.nivel] = (a[r.nivel] || 0) + 1;
        return a;
      }, {}),
    },
    null,
    2,
  ),
);
