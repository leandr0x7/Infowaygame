/** Catálogo de ferramentas do Word Online p/ busca (mobile). */

export type WordStudioTab =
  | "inicio"
  | "inserir"
  | "design"
  | "layout"
  | "referencia"
  | "revisao";

/** Menus da guia Inserir que podem abrir ao confirmar a busca. */
export type WordInsertFocusTool =
  | "paginas"
  | "tabela"
  | "imagens"
  | "formas"
  | "link"
  | "cabecalho"
  | "rodape"
  | "numpagina"
  | "caixa"
  | "wordart"
  | "capitular"
  | "datetime";

export type WordToolSearchItem = {
  id: string;
  label: string;
  /** Palavras que “começam com” a busca (além do label). */
  keywords: string[];
  tab: WordStudioTab;
  /** Abre o menu correspondente na guia Inserir. */
  insertFocus?: WordInsertFocusTool;
};

export const WORD_TOOL_SEARCH_ITEMS: WordToolSearchItem[] = [
  {
    id: "paginas",
    label: "Páginas",
    keywords: ["página", "pagina", "quebra", "branco"],
    tab: "inserir",
    insertFocus: "paginas",
  },
  {
    id: "tabela",
    label: "Tabela",
    keywords: ["tabelas", "grade", "desenhar"],
    tab: "inserir",
    insertFocus: "tabela",
  },
  {
    id: "imagens",
    label: "Imagens",
    keywords: ["imagem", "galeria", "câmera", "camera", "foto"],
    tab: "inserir",
    insertFocus: "imagens",
  },
  {
    id: "formas",
    label: "Formas",
    keywords: ["forma", "retângulo", "retangulo", "elipse", "triângulo"],
    tab: "inserir",
    insertFocus: "formas",
  },
  {
    id: "link",
    label: "Link",
    keywords: ["links", "endereço", "endereco", "url", "hiperlink"],
    tab: "inserir",
    insertFocus: "link",
  },
  {
    id: "cabecalho",
    label: "Cabeçalho",
    keywords: ["cabecalho", "cabeçalhos"],
    tab: "inserir",
    insertFocus: "cabecalho",
  },
  {
    id: "rodape",
    label: "Rodapé",
    keywords: ["rodape", "rodapés"],
    tab: "inserir",
    insertFocus: "rodape",
  },
  {
    id: "numpagina",
    label: "Número de página",
    keywords: ["numero", "número", "página", "pagina"],
    tab: "inserir",
    insertFocus: "numpagina",
  },
  {
    id: "caixa",
    label: "Caixa de texto",
    keywords: ["caixa", "texto"],
    tab: "inserir",
    insertFocus: "caixa",
  },
  {
    id: "wordart",
    label: "WordArt",
    keywords: ["word", "arte"],
    tab: "inserir",
    insertFocus: "wordart",
  },
  {
    id: "capitular",
    label: "Letra capitular",
    keywords: ["capitular", "letra"],
    tab: "inserir",
    insertFocus: "capitular",
  },
  {
    id: "datetime",
    label: "Data e hora",
    keywords: ["data", "hora"],
    tab: "inserir",
    insertFocus: "datetime",
  },
  {
    id: "inicio",
    label: "Início",
    keywords: ["fonte", "negrito", "itálico", "italico", "alinhamento"],
    tab: "inicio",
  },
  {
    id: "design",
    label: "Design",
    keywords: ["tema", "cores", "marca d'água", "marca dagua"],
    tab: "design",
  },
  {
    id: "temas",
    label: "Temas",
    keywords: ["tema", "office", "facetado", "orgânico", "organico"],
    tab: "design",
  },
  {
    id: "cores-tema",
    label: "Cores",
    keywords: ["cores", "paleta", "tema"],
    tab: "design",
  },
  {
    id: "fontes-tema",
    label: "Fontes do tema",
    keywords: ["fontes", "calibri", "heading"],
    tab: "design",
  },
  {
    id: "espacamento-paragrafo",
    label: "Espaçamento entre Parágrafos",
    keywords: ["espaçamento", "espacamento", "parágrafo", "paragrafo"],
    tab: "design",
  },
  {
    id: "efeitos-tema",
    label: "Efeitos",
    keywords: ["efeitos", "sutil", "intenso"],
    tab: "design",
  },
  {
    id: "marca-dagua",
    label: "Marca-d'água",
    keywords: ["marca", "água", "agua", "watermark", "rascunho"],
    tab: "design",
  },
  {
    id: "cor-pagina",
    label: "Cor da Página",
    keywords: ["cor", "página", "pagina", "fundo"],
    tab: "design",
  },
  {
    id: "bordas-pagina",
    label: "Bordas de Página",
    keywords: ["borda", "bordas", "página", "pagina"],
    tab: "design",
  },
  {
    id: "layout",
    label: "Layout",
    keywords: ["margens", "orientação", "orientacao", "tamanho"],
    tab: "layout",
  },
  {
    id: "sumario",
    label: "Sumário",
    keywords: ["sumário", "sumario", "índice", "indice", "toc"],
    tab: "referencia",
  },
  {
    id: "citacao",
    label: "Inserir Citação",
    keywords: ["citação", "citacao", "cita", "fonte"],
    tab: "referencia",
  },
  {
    id: "fontes",
    label: "Gerenciar Fontes",
    keywords: ["bibliográficas", "bibliograficas", "fontes", "referência"],
    tab: "referencia",
  },
  {
    id: "bibliografia",
    label: "Bibliografia",
    keywords: ["referências", "referencias", "apa", "abnt"],
    tab: "referencia",
  },
  {
    id: "legenda",
    label: "Inserir Legenda",
    keywords: ["legenda", "figura", "caption"],
    tab: "referencia",
  },
  {
    id: "nota-rodape",
    label: "Nota de Rodapé",
    keywords: ["nota", "rodapé", "rodape", "footnote"],
    tab: "referencia",
  },
  {
    id: "ortografia",
    label: "Ortografia e Gramática",
    keywords: ["ortografia", "gramática", "gramatica", "spell"],
    tab: "revisao",
  },
  {
    id: "sinonimos",
    label: "Dicionário de Sinônimos",
    keywords: ["sinônimos", "sinonimos", "thesaurus"],
    tab: "revisao",
  },
  {
    id: "contagem",
    label: "Contagem de Palavras",
    keywords: ["contagem", "palavras", "caracteres"],
    tab: "revisao",
  },
  {
    id: "falar",
    label: "Ler em Voz Alta",
    keywords: ["ler", "voz", "fala", "speech"],
    tab: "revisao",
  },
  {
    id: "acessibilidade",
    label: "Verificar Acessibilidade",
    keywords: ["acessibilidade", "a11y", "alt"],
    tab: "revisao",
  },
  {
    id: "comentarios",
    label: "Comentários",
    keywords: ["comentário", "comentario", "comment"],
    tab: "revisao",
  },
  {
    id: "controle",
    label: "Controle de Alterações",
    keywords: ["controle", "marcação", "marcacao", "revisão"],
    tab: "revisao",
  },
  {
    id: "proteger",
    label: "Proteger Documento",
    keywords: ["proteger", "bloquear", "somente leitura"],
    tab: "revisao",
  },
];

/** Sugestões cujo label ou keyword começa com o texto digitado. */
export function searchWordTools(query: string, limit = 8): WordToolSearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { item: WordToolSearchItem; score: number }[] = [];
  for (const item of WORD_TOOL_SEARCH_ITEMS) {
    const label = item.label.toLowerCase();
    if (label.startsWith(q)) {
      scored.push({ item, score: 0 });
      continue;
    }
    const kwHit = item.keywords.some((k) => k.toLowerCase().startsWith(q));
    if (kwHit) scored.push({ item, score: 1 });
  }
  scored.sort((a, b) => a.score - b.score || a.item.label.localeCompare(b.item.label));
  return scored.slice(0, limit).map((s) => s.item);
}
