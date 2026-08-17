/**
 * Decisões Hebert WORD — QUESTÕES WORD.pdf → trilha word
 * Cruzado com ~169 qs já existentes (negrito, sumário, cabeçalho, tabela…).
 */
import fs from "fs";

/** @typedef {{ decisao: string, formato: string, trilha: string, nivel: string, conceito: string, nota: string }} Dec */
/** @type {Record<number, Dec>} */
const D = {};
const set = (n, o) => {
  D[n] = o;
};

const T = "word";

set(1, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Básico", nota: "Só título" });
set(26, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Intermediário", nota: "Só título" });
set(56, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Avançado", nota: "Só título" });

// —— BÁSICO 2–25 ——
set(2, { decisao: "descartar", formato: "—", trilha: "—", nivel: "basico", conceito: "Negrito (definição)", nota: "Já saturado (MC/digitada/lacuna Ctrl+B)" });
set(3, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Ctrl+B negrito", nota: "VF de reforço; espaçar ≥3 lições da digitada existente" });
set(4, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Alinhamento justificado", nota: "Já há VF dos 4 alinhamentos; lacuna útil" });
set(5, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Quebra de página vs Enter", nota: "Poucas qs explícitas; erro comum com Enter" });
set(6, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Enter ≠ quebra de página", nota: "Mito frequente; complemente p.5" });
set(7, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Localizar", nota: "Já há ordenação Localizar/Substituir" });
set(8, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Localizar e Substituir", nota: "VF de reforço" });
set(9, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Ctrl+A selecionar tudo", nota: "Pouco coberto vs Ctrl+B/S" });
set(10, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Lista com marcadores", nota: "Marcadores pouco explícitos no banco" });
set(11, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Lista numerada sem limite 1–10", nota: "Mito; útil" });
set(12, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Inserir tabela (guia Inserir)", nota: "Já há guia Inserir; reforço" });
set(13, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Tabela: linhas/colunas variáveis", nota: "Já há VF de linhas/colunas" });
set(14, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Cabeçalho", nota: "Já coberto; manter se espaçado" });
set(15, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Rodapé", nota: "Lacuna complementar ao cabeçalho" });
set(16, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Cabeçalho/rodapé: conteúdo possível", nota: "Reforço" });
set(17, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Ctrl+Z desfazer", nota: "Desfazer pouco cobrado em Word" });
set(18, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Refazer após desfazer", nota: "Par com p.17" });
set(19, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Extensão .docx", nota: "Formato moderno pouco explícito" });
set(20, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: ".docx = Office Open XML", nota: "Par com p.19" });
set(21, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Zoom = visualização", nota: "Já há VF zoom" });
set(22, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Zoom não muda fonte impressa", nota: "Mesmo conceito; pode adiar se saturar" });
set(23, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Orientação Paisagem", nota: "Já há VF Retrato/Paisagem" });
set(24, { decisao: "nova", formato: "ordenacao_blocos", trilha: T, nivel: "basico", conceito: "Atalhos C/X/V/Z (relacionar)", nota: "PDF é associação; virar ordenação/relação de atalhos" });
set(25, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Imprimir páginas selecionadas", nota: "Impressão seletiva pouco coberta" });

// —— INTERMEDIÁRIO 27–55 ——
set(27, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Vantagem dos estilos", nota: "Estilos pouco explorados além do sumário" });
set(28, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Estilos → sumário automático", nota: "Já há checkbox/MC sumário" });
set(29, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "intermediario", conceito: "Sumário precisa estilos de título", nota: "Lacuna pedagógica forte" });
set(30, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Título 1/2/3 → hierarquia/sumário", nota: "Reforço sumário" });
set(31, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Negrito manual ≠ estilo Título", nota: "Erro clássico; ótimo" });
set(32, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Quebra de seção (quando usar)", nota: "Seção pouco coberta" });
set(33, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Seções com orientações distintas", nota: "Par com p.32" });
set(34, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Uma página paisagem no meio", nota: "Cenário prático com quebra de seção" });
set(35, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Quebra página ≠ quebra seção", nota: "Distinção essencial" });
set(36, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Controlar Alterações", nota: "Revisão colaborativa pouco coberta" });
set(37, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Controlar Alterações registra mods", nota: "Par p.36" });
set(38, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Comentários", nota: "Comentários pouco cobertos" });
set(39, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Comentário ≠ rejeitar alteração", nota: "Nuance útil" });
set(40, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Pincel de Formatação", nota: "Ausente/raro no banco" });
set(41, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Pincel copia formatação", nota: "Par p.40" });
set(42, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Painel de Navegação", nota: "Já há ordenação Navegação" });
set(43, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "intermediario", conceito: "Verificação ortográfica/Editor", nota: "Ortografia como nome do recurso" });
set(44, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Ortografia ≠ erro factual", nota: "Limite da ferramenta" });
set(45, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Mala Direta (uso)", nota: "Mala direta praticamente ausente" });
set(46, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Mala Direta + fonte de dados", nota: "Par p.45" });
set(47, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "intermediario", conceito: "Mesclar células", nota: "Tabela avançada pouco coberta" });
set(48, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Mesclar células → uma célula", nota: "Par p.47" });
set(49, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Converter texto em tabela", nota: "Recurso prático novo" });
set(50, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Nota de rodapé (posição)", nota: "Nota de rodapé pouco coberta" });
set(51, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Nota rodapé vs nota de fim", nota: "Diferença de localização" });
set(52, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Quebra automática de texto (imagem)", nota: "Layout de imagem" });
set(53, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Texto ao redor da imagem", nota: "Par p.52" });
set(54, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Margens do documento", nota: "Margens pouco explícitas" });
set(55, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "intermediario", conceito: "Seções → cabeçalho/rodapé distintos", nota: "Liga seção + cabeçalho" });

// —— AVANÇADO 57–83 ——
set(57, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Estilos + lista multinível", nota: "Numeração hierárquica de capítulos" });
set(58, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Lista multinível + estilos", nota: "Par p.57" });
set(59, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Cabeçalho vinculado ao anterior", nota: "Já há MC Vincular; cenário reforça" });
set(60, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Desvincular cabeçalho", nota: "Reforço do existente" });
set(61, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Paisagem no meio = seções", nota: "Eco p.34; manter uma, adiar outra se saturar" });
set(62, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Quebra de seção e layout", nota: "Reforço seção" });
set(63, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Atualizar sumário", nota: "Já existe MC atualizar sumário" });
set(64, { decisao: "variante", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Sumário precisa atualizar", nota: "VF do mesmo conceito" });
set(65, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Legendas → lista de figuras", nota: "Lista de ilustrações / ABNT" });
set(66, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Legendas estruturam índice de figuras", nota: "Par p.65" });
set(67, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Campos do Word", nota: "Campos pouco explorados" });
set(68, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Campos atualizáveis", nota: "Par p.67" });
set(69, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Referência cruzada", nota: "Só 1 qs no banco; reforçar" });
set(70, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Referência cruzada atualiza", nota: "Par p.69" });
set(71, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Proteção / restringir edição", nota: "Já há proteção/senha" });
set(72, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Restringir edição ≠ criptografar", nota: "Nuance importante" });
set(73, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Revisar com Controlar Alterações", nota: "Eco p.36; OK se espaçado" });
set(74, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Aceitar ≠ rejeitar alteração", nota: "Nuance revisão" });
set(75, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Campo de mesclagem na mala direta", nota: "Aprofundamento mala direta" });
set(76, { decisao: "nova", formato: "ordenacao_blocos", trilha: T, nivel: "avancado", conceito: "Etapas da Mala Direta", nota: "Ordem importa de verdade" });
set(77, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Colar só texto / limpar formatação", nota: "Opções de colagem" });
set(78, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Opções de colagem e formatação", nota: "Par p.77" });
set(79, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Capítulo em nova página (estrutura)", nota: "Quebra/página vs Enter" });
set(80, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Enter repetido ≠ boa estrutura", nota: "Boas práticas de layout" });
set(81, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "AutoTexto", nota: "Recurso novo no banco" });
set(82, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Hifenização", nota: "Recurso novo" });
set(83, { decisao: "nova", formato: "verdadeiro_falso", trilha: T, nivel: "avancado", conceito: "Dicionário de sinônimos", nota: "Recurso novo" });

// adiar saturação zoom clone
set(22, { decisao: "adiar", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Zoom não muda fonte impressa", nota: "Quase idêntico ao VF já existente" });
set(61, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Paisagem no meio = seções", nota: "Redundante com p.34 no mesmo lote" });
set(63, { decisao: "adiar", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Atualizar sumário", nota: "Já coberto; p.64 VF basta como variante" });
set(13, { decisao: "adiar", formato: "verdadeiro_falso", trilha: T, nivel: "basico", conceito: "Tabela linhas/colunas", nota: "VF quase idêntico ao existente" });

const inv = JSON.parse(fs.readFileSync("atividades/_hebert_word_inventory.json", "utf8")).rows;
const rows = inv.map((r) => {
  const d = D[r.pagina] || {
    decisao: "adiar",
    formato: r.formato,
    trilha: T,
    nivel: r.nivel,
    conceito: `p.${r.pagina}`,
    nota: "Sem decisão explícita — revisar",
  };
  return {
    pagina: r.pagina,
    ...d,
    enunciado_curto: r.enunciado,
  };
});

const resumo = rows.reduce((a, r) => {
  a[r.decisao] = (a[r.decisao] || 0) + 1;
  return a;
}, {});

const lote = rows.filter((r) => r.decisao === "nova" || r.decisao === "variante");

fs.writeFileSync(
  "atividades/_hebert_word_decisoes.json",
  JSON.stringify({ resumo, lote1_count: lote.length, rows }, null, 2),
);

const md = [
  "# Decisões — QUESTÕES WORD.pdf (Hebert)",
  "",
  `Trilha: **word**. Banco atual ≈ 169 qs (4 módulos).`,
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
fs.writeFileSync("atividades/_hebert_word_decisoes.md", md.join("\n"));

console.log(JSON.stringify({ resumo, lote1: lote.length, byNivel: lote.reduce((a, r) => { a[r.nivel]=(a[r.nivel]||0)+1; return a; }, {}), byFmt: lote.reduce((a, r) => { a[r.formato]=(a[r.formato]||0)+1; return a; }, {}) }, null, 2));
