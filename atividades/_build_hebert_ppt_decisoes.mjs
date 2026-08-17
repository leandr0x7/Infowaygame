/**
 * Decisões Hebert PowerPoint — QUESTÕES POWER POINT.pdf → trilha powerpoint
 * Banco atual ≈ 32 qs (slide, F5/atual, transição×animação, SmartArt, hiperlink, .pptx…).
 */
import fs from "fs";

/** @typedef {{ decisao: string, formato: string, trilha: string, nivel: string, conceito: string, nota: string }} Dec */
/** @type {Record<number, Dec>} */
const D = {};
const set = (n, o) => {
  D[n] = o;
};
const T = "powerpoint";

set(1, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Básico", nota: "Só título" });
set(15, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Intermediário", nota: "Só título" });
set(58, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Capa Avançado", nota: "Só título" });

// —— BÁSICO 2–14 ——
set(2, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Tema (cores/fontes/efeitos)", nota: "Banco já tem guia Tema; lacuna reforça" });
set(3, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Layouts de slide", nota: "Estruturas predefinidas ao criar slide" });
set(4, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "F5 inicia do começo", nota: "Banco cobre início; reforço F5" });
set(5, { decisao: "variante", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Shift+F5 do slide atual", nota: "Banco já pergunta slide atual; lacuna útil" });
set(6, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Duplicar objeto (Ctrl+D)", nota: "Atalho pouco coberto" });
set(7, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Ctrl+M novo slide", nota: "Banco tem atalho novo slide" });
set(8, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Excluir slide", nota: "Operação básica útil" });
set(9, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Transição vs animação", nota: "Já VF no banco" });
set(10, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Caixa de texto", nota: "Nome do recurso" });
set(11, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Objetos no slide", nota: "Conceito geral" });
set(12, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Orientação retrato/paisagem", nota: "Pouco no banco" });
set(13, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "basico", conceito: "Classificação de Slides", nota: "Modo com miniaturas" });
set(14, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Classificação: reordenar slides", nota: "Uso do modo" });

// —— INTERMEDIÁRIO 16–57 ——
set(16, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Aplicar tema a vários slides", nota: "Reforço tema" });
set(17, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Temas — alternativa INCORRETA", nota: "Basta tema 2+16" });
set(18, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Ferramentas de imagem", nota: "Edição de foto" });
set(19, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Recortar imagem", nota: "Crop" });
set(20, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Agrupar objetos", nota: "Grupo" });
set(21, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Desagrupar para editar um", nota: "Par do agrupamento" });
set(22, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SmartArt", nota: "Banco já define SmartArt" });
set(23, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "SmartArt hierarquia", nota: "Caso de uso (cargos)" });
set(24, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "WordArt", nota: "Texto estilizado" });
set(25, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Inserir tabela", nota: "Tabela no slide" });
set(26, { decisao: "nova", formato: "complete_lacuna", trilha: T, nivel: "intermediario", conceito: "Gráfico", nota: "Dados → gráfico" });
set(27, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Editar dados do gráfico", nota: "Planilha embutida" });
set(28, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Gráficos (conceito)", nota: "Geral" });
set(29, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Hiperlink ao clicar", nota: "Banco já tem hiperlink" });
set(30, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Hiperlinks (correta)", nota: "Reforço" });
set(31, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Destinos de hiperlink", nota: "Reforço" });
set(32, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Pincel de Formatação", nota: "Copiar formato" });
set(33, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Painel de Animação", nota: "Sequência de efeitos" });
set(34, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Animação Ao clicar", nota: "Gatilho" });
set(35, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Com o anterior", nota: "Timing" });
set(36, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Após o anterior", nota: "Timing" });
set(37, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Repetir animação", nota: "Loop" });
set(38, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Transição entre slides", nota: "Já coberto" });
set(39, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Transição diferente por slide", nota: "Nuance" });
set(40, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Aplicar a Todos (transição)", nota: "Comando" });
set(41, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Morph / Transformação", nota: "Banco tem VF Morph" });
set(42, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Mestre de Slides", nota: "Pouco no banco — prioridade" });
set(43, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Alteração no mestre afeta slides", nota: "Par mestre" });
set(44, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Logotipo no mestre", nota: "Caso prático" });
set(45, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Painel de Seleção", nota: "Objetos" });
set(46, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Seleção com objetos sobrepostos", nota: "Par painel" });
set(47, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Trazer para Frente / Enviar", nota: "Camadas" });
set(48, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Alinhar objetos", nota: "Alinhamento" });
set(49, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Distribuir Horizontalmente", nota: "Espaçamento" });
set(50, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Guias / grade", nota: "Organização" });
set(51, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Ajustar à Grade", nota: "Snap" });
set(52, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Notas do Apresentador", nota: "Notas" });
set(53, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Notas na apresentação", nota: "Basta 52+54" });
set(54, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Modo do Apresentador", nota: "Info ao apresentador" });
set(55, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Apresentação de slides (geral)", nota: "Conceito" });
set(56, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Esc encerra apresentação", nota: "Atalho" });
set(57, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Esc (clone p.56)", nota: "Idêntica à 56 — conteúdo já incluso" });

// —— AVANÇADO 59–106 ——
set(59, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Avanço automático", nota: "Banco já tem avanço automático" });
set(60, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Vídeo inicia automaticamente", nota: "Mídia" });
set(61, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Configurações de áudio", nota: "Banco tem inserir música" });
set(62, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Áudio em vários slides", nota: "Reproduzir durante" });
set(63, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Apresentação Personalizada", nota: "Recurso novo — prioridade" });
set(64, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Personalizada: subset de slides", nota: "Caso" });
set(65, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Personalizada (conceito)", nota: "Reforço" });
set(66, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ocultar Slide", nota: "Ocultar" });
set(67, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ocultar slide (caso professor)", nota: "Caso" });
set(68, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Zoom (recurso PPT)", nota: "Zoom de slide/resumo" });
set(69, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Zoom de Resumo", nota: "Navegação" });
set(70, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Seções", nota: "Organizar slides" });
set(71, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Seção (conceito)", nota: "Par seções" });
set(72, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Gráfico de crescimento", nota: "Tipo de gráfico" });
set(73, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Animar partes do gráfico", nota: "Animação em gráfico" });
set(74, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Compactar Mídia", nota: "Tamanho" });
set(75, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Compactação de mídia", nota: "Reforço" });
set(76, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Compactar imagens", nota: "Arquivo pesado" });
set(77, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Remover Plano de Fundo", nota: "Imagem" });
set(78, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Exportar / vídeo", nota: "Banco tem VF → vídeo" });
set(79, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Extensão .pptx", nota: "Banco já tem" });
set(80, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Extensão .ppsx", nota: "Somente apresentação" });
set(81, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: ".ppsx vs .pptx", nota: "Diferença" });
set(82, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: ".pptm macros", nota: "Macros" });
set(83, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Formato com macros", nota: "Par .pptm" });
set(84, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Verificação ortográfica", nota: "Ortografia" });
set(85, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ctrl+Z", nota: "Atalho genérico Office" });
set(86, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ctrl+Y", nota: "Atalho genérico" });
set(87, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ctrl+S", nota: "Atalho genérico" });
set(88, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ctrl+P", nota: "Atalho genérico" });
set(89, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ctrl+Shift+S", nota: "Atalho genérico" });
set(90, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Ctrl+I itálico", nota: "Atalho genérico" });
set(91, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Animação vs transição na prática", nota: "Distinção aplicada" });
set(92, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Slide não herda mestre", nota: "Layout/desconexão" });
set(93, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Layout alterado no mestre", nota: "Propagação" });
set(94, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Tema × mestre × layout", nota: "Hierarquia visual" });
set(95, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Painel Animação (eco 33)", nota: "Redundante com p.33" });
set(96, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Painel Animação (sequência)", nota: "Caso prático do painel; espaçar de 33" });
set(97, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Com o anterior (caso)", nota: "Eco 35; manter se espaçado" });
set(98, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Após o anterior (caso)", nota: "Eco 36" });
set(99, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Logotipo padronizado (eco mestre)", nota: "Redundante com 44" });
set(100, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Override local vs mestre", nota: "Nuance" });
set(101, { decisao: "variante", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Seções em 100 slides", nota: "Caso seções; espaçar de 70" });
set(102, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Zoom / sumário no 1º slide", nota: "Menu de navegação" });
set(103, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Personalizada (caso 80 slides)", nota: "Basta 63+64" });
set(104, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Distribuir sem edição (.ppsx/vídeo)", nota: "Entrega" });
set(105, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Pacote: mestre+seções+navegação", nota: "Síntese" });
set(106, { decisao: "—", formato: "—", trilha: "—", nivel: "—", conceito: "Pacote (clone 105)", nota: "Idêntica à 105 — conteúdo já incluso" });

// Extra adiar to close 75: hiperlink triple + avanço + tema INCORRETA if needed
set(30, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Hiperlinks (correta)", nota: "Saturação hiperlink" });
set(31, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Destinos de hiperlink", nota: "Saturação hiperlink" });
set(65, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Personalizada (conceito)", nota: "Basta 63+64+103" });
set(75, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Compactação de mídia", nota: "Basta 74+76" });
set(83, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Formato com macros", nota: "Basta 82" });
set(97, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Com o anterior (caso)", nota: "Basta 35" });
set(98, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "avancado", conceito: "Após o anterior (caso)", nota: "Basta 36" });
set(28, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Gráficos (conceito)", nota: "Basta 26+27+72" });
set(55, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "intermediario", conceito: "Apresentação de slides (geral)", nota: "Vago" });
set(11, { decisao: "nova", formato: "multipla_escolha", trilha: T, nivel: "basico", conceito: "Objetos no slide", nota: "Vago" });

const inv = JSON.parse(fs.readFileSync("atividades/_hebert_ppt_inventory.json", "utf8")).rows;
const rows = inv.map((r) => {
  const d = D[r.pagina] || {
    decisao: "nova",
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
  "atividades/_hebert_ppt_decisoes.json",
  JSON.stringify({ resumo, lote1_count: lote.length, rows }, null, 2),
);

const md = [
  "# Decisões — QUESTÕES POWER POINT.pdf (Hebert)",
  "",
  "Trilha: **powerpoint**. Banco atual ≈ 32 qs.",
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
fs.writeFileSync("atividades/_hebert_ppt_decisoes.md", md.join("\n"));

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
