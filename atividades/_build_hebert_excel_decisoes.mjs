/**
 * Decisões Hebert EXCEL — QUESTÕES EXCEL 2.pdf → trilha excel
 * Banco atual ~64 qs (sem $ absoluto, filtro, PROCV, SOMASES fortes).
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
set(28, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Intermediário", nota: "Só título" });
set(69, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Avançado", nota: "Só título" });

// BÁSICO 2–27
set(2, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Célula = interseção", nota: "Já saturado no banco" });
set(3, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Referência D7 (coluna+linha)", nota: "Leitura de endereço" });
set(4, { decisao: "adiar", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Colunas=letras / linhas=números", nota: "Overlap alto com banco" });
set(5, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Fórmula começa com =", nota: "Já MC/digitada no banco" });
set(6, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "A1−A2 = 11", nota: "Aritmética trivial; satura" });
set(7, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Extensão .xlsx", nota: "Formato moderno" });
set(8, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Função MÉDIA", nota: "Já saturado (VF + checkbox)" });
set(9, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "MÍNIMO = menor valor", nota: "Lacuna de reforço" });
set(10, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "SOMA aceita intervalo", nota: "Reforço SOMA" });
set(11, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "A1*B1 multiplicação", nota: "Operador trivial" });
set(12, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "A1/B1 divisão", nota: "Operador trivial" });
set(13, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Selecionar coluna (letra)", nota: "UI prática" });
set(14, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Clicar nº seleciona linha", nota: "UI" });
set(15, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Célula: tipos de conteúdo", nota: "Texto/núm/fórmula" });
set(16, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Qual fórmula dá 11", nota: "Trivial com p.6" });
set(17, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "MÁXIMO", nota: "Já há MÁXIMO + checkbox" });
set(18, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Exibido ≠ fórmula armazenada", nota: "Conceito importante" });
set(19, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Quebrar texto automaticamente", nota: "Formatação de célula" });
set(20, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Ajuste automático de coluna", nota: "Duplo clique na borda" });
set(21, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Mesclar células", nota: "Banco já tem mesclar" });
set(22, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Mesclar e Centralizar", nota: "Banco já tem" });
set(23, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "SOMA(C2:C6) intervalo", nota: "Reforço SOMA" });
set(24, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Notação A1:A10", nota: "Já há VF dos dois pontos" });
set(25, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Editar na barra de fórmulas", nota: "UI" });
set(26, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "F2 edita célula", nota: "Atalho útil" });
set(27, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Precedência * sobre +", nota: "Ordem de operações (=A1+A2*2)" });

// INTERMEDIÁRIO 29–68
set(29, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE básico (APROVADO)", nota: "SE já existe; cenário útil" });
set(30, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "OU: pelo menos uma verdadeira", nota: "Lógica OU" });
set(31, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "E vs OU", nota: "Diferença lógica" });
set(32, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE com 6,5 → Reprovado", nota: "Caso numérico SE" });
set(33, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "SE com ramos diferentes", nota: "VF sobre SE" });
set(34, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "MÍNIMO(A1:B1)", nota: "Comparar duas células" });
set(35, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "CONT.SE (conceito)", nota: "Contagem condicional" });
set(36, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "CONT.SE contagem =9", nota: "Caso prático" });
set(37, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "CONT.SE >10", nota: "Critério relacional" });
set(38, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "SOMASE com critério", nota: "Já há SOMASE" });
set(39, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SOMASE >25", nota: "Cálculo SOMASE" });
set(40, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SOMASES (vários critérios)", nota: "Ausente/fraco no banco" });
set(41, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Referência a outra planilha", nota: "Interplanilha" });
set(42, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Cópia relativa A2+B2→A3+B3", nota: "Referência relativa" });
set(43, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "$A$1+B1 ao copiar", nota: "Mista/absoluta" });
set(44, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Símbolo $ fixa referência", nota: "Zero no banco — prioridade" });
set(45, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "$C7 coluna absoluta", nota: "Mista" });
set(46, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "D$9 linha absoluta", nota: "Mista" });
set(47, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "$B$4 não muda ao copiar", nota: "Absoluta total" });
set(48, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Cópia mista $A3+B$2", nota: "Caso avançado de mista" });
set(49, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "SE combina com outras funções", nota: "Composição" });
set(50, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE aninhado (nota A/B/C)", nota: "Aninhamento" });
set(51, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Nome: SE aninhado", nota: "Terminologia" });
set(52, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE+E (ambas)", nota: "E lógico" });
set(53, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SE+OU (uma)", nota: "OU lógico" });
set(54, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "E: todas verdadeiras", nota: "VF função E" });
set(55, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SOMASE >=10", nota: "Caso SOMASE" });
set(56, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SOMASE salários por critério", nota: "Cenário textual SOMASE" });
set(57, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "CONT.VALORES conta texto", nota: "Contagem de preenchidas" });
set(58, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Operador & concatenação", nota: "Texto" });
set(59, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Concatenar João Silva", nota: "Caso &" });
set(60, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "ARRED", nota: "Arredondamento" });
set(61, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Casas decimais ≠ valor armazenado", nota: "Formatação vs valor" });
set(62, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Exibição 15,67", nota: "Caso visual" });
set(63, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Formatação condicional", nota: "Pouco no banco" });
set(64, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Classificar crescente/decrescente", nota: "Classificação" });
set(65, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Filtro por nota >8", nota: "Filtro ausente no banco" });
set(66, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Excluir coluna afeta fórmulas", nota: "Efeito colateral" });
set(67, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Ajuste de fórmula ao excluir coluna", nota: "Comportamento Excel" });
set(68, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Tabela do Excel", nota: "Estrutura Tabela" });

// AVANÇADO 70–87
set(70, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Absoluta + relativa juntas", nota: "VF mista" });
set(71, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Taxa em $F$1 * B2", nota: "Padrão absoluto" });
set(72, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "SOMASES múltiplos critérios", nota: "VF SOMASES" });
set(73, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SE+OU+E combinados", nota: "Lógica composta" });
set(74, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SE aninhado X/Y/Z", nota: "Aninhamento" });
set(75, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SE célula vazia", nota: "Teste de vazio" });
set(76, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Fórmula pode testar vazio", nota: "VF" });
set(77, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SE+E ambas para AUTORIZADO", nota: "E" });
set(78, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Classificar $A$1 B$2 $C3 D4", nota: "Tipos de referência" });
set(79, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SOMA dois intervalos", nota: "SOMA(A1:A5;C1:C5)" });
set(80, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "MÉDIA ignora vazias (não como 0)", nota: "Comportamento MÉDIA" });
set(81, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Erro #DIV/0!", nota: "Erros" });
set(82, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Erro #REF!", nota: "Erros" });
set(83, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Erro #NOME?", nota: "Erros" });
set(84, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SOMASES cenário multi-critério", nota: "Aplicação" });
set(85, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "CONT.SES múltiplos critérios", nota: "Contagem multi" });
set(86, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "SE+CONT.SE composto", nota: "Funções compostas" });
set(87, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "MÉDIASE", nota: "Média condicional" });

const inv = JSON.parse(fs.readFileSync("atividades/_hebert_excel_inventory.json", "utf8")).rows;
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
  "atividades/_hebert_excel_decisoes.json",
  JSON.stringify({ resumo, lote1_count: lote.length, rows }, null, 2),
);

const md = [
  "# Decisões — QUESTÕES EXCEL 2.pdf (Hebert)",
  "",
  "Trilha: **excel**. Banco atual ≈ 64 qs (sem $ absoluto / filtro / SOMASES fortes).",
  "",
  "## Resumo",
  "",
  ...Object.entries(resumo).map(([k, v]) => `- **${k}**: ${v}`),
  "",
  `**Lote 1 (nova + variante): ${lote.length}** → fecha ${Math.floor(lote.length / 5) * 5} com 5q/lição.`,
  "",
  "| Pág | Decisão | Formato | Nível | Conceito | Nota |",
  "|---:|---|---|---|---|---|",
  ...rows.map(
    (r) =>
      `| ${r.pagina} | ${r.decisao} | ${r.formato} | ${r.nivel} | ${r.conceito} | ${r.nota} |`,
  ),
  "",
];
fs.writeFileSync("atividades/_hebert_excel_decisoes.md", md.join("\n"));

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
    },
    null,
    2,
  ),
);
