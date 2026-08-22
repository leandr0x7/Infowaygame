/** Catálogo de formas (galeria estilo Word). */

export type WordShapeGroupId =
  | "lines"
  | "rects"
  | "basic"
  | "arrows";

export type WordShapeId =
  | "line"
  | "line-arrow"
  | "line-double-arrow"
  | "rect"
  | "round-rect"
  | "snip-rect"
  | "ellipse"
  | "triangle"
  | "right-triangle"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "star"
  | "heart"
  | "cross"
  | "cloud"
  | "parallelogram"
  | "trapezoid"
  | "arrow-right"
  | "arrow-left"
  | "arrow-up"
  | "arrow-down"
  | "chevron"
  | "textbox";

/** @deprecated alias — use WordShapeId */
export type WordShapeKind = WordShapeId;

export type WordShapeDef = {
  id: WordShapeId;
  label: string;
  group: WordShapeGroupId;
  /** Conteúdo SVG (viewBox 0 0 32 32). */
  path: string;
};

const STROKE = `fill="none" stroke="#222" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
const FILL = `fill="#deebf7" stroke="#2b579a" stroke-width="1.4" stroke-linejoin="round"`;

export const WORD_SHAPE_GROUPS: { id: WordShapeGroupId; label: string }[] = [
  { id: "lines", label: "Linhas" },
  { id: "rects", label: "Retângulos" },
  { id: "basic", label: "Formas Básicas" },
  { id: "arrows", label: "Setas Largas" },
];

export const WORD_SHAPES: WordShapeDef[] = [
  {
    id: "line",
    label: "Linha",
    group: "lines",
    path: `<line x1="4" y1="28" x2="28" y2="4" ${STROKE} />`,
  },
  {
    id: "line-arrow",
    label: "Seta",
    group: "lines",
    path: `<line x1="4" y1="28" x2="24" y2="8" ${STROKE} /><path d="M18 6l8 2-2 8" ${STROKE} />`,
  },
  {
    id: "line-double-arrow",
    label: "Seta dupla",
    group: "lines",
    path: `<line x1="8" y1="24" x2="24" y2="8" ${STROKE} /><path d="M6 20l2 6 6-2" ${STROKE} /><path d="M20 4l6 2-2 6" ${STROKE} />`,
  },
  {
    id: "rect",
    label: "Retângulo",
    group: "rects",
    path: `<rect x="5" y="8" width="22" height="16" ${FILL} />`,
  },
  {
    id: "round-rect",
    label: "Retângulo arredondado",
    group: "rects",
    path: `<rect x="5" y="8" width="22" height="16" rx="4" ${FILL} />`,
  },
  {
    id: "snip-rect",
    label: "Retângulo recortado",
    group: "rects",
    path: `<path d="M9 8h18v16H5V12z" ${FILL} />`,
  },
  {
    id: "ellipse",
    label: "Elipse",
    group: "basic",
    path: `<ellipse cx="16" cy="16" rx="11" ry="9" ${FILL} />`,
  },
  {
    id: "triangle",
    label: "Triângulo",
    group: "basic",
    path: `<path d="M16 5l12 22H4z" ${FILL} />`,
  },
  {
    id: "right-triangle",
    label: "Triângulo retângulo",
    group: "basic",
    path: `<path d="M6 26V6l20 20z" ${FILL} />`,
  },
  {
    id: "diamond",
    label: "Losango",
    group: "basic",
    path: `<path d="M16 4l12 12-12 12L4 16z" ${FILL} />`,
  },
  {
    id: "pentagon",
    label: "Pentágono",
    group: "basic",
    path: `<path d="M16 3l12 9-4.5 14h-15L4 12z" ${FILL} />`,
  },
  {
    id: "hexagon",
    label: "Hexágono",
    group: "basic",
    path: `<path d="M10 4h12l7 12-7 12H10L3 16z" ${FILL} />`,
  },
  {
    id: "star",
    label: "Estrela",
    group: "basic",
    path: `<path d="M16 3l3.2 9.8H29l-8 5.8 3 9.4L16 22.2 8 28l3-9.4-8-5.8h9.8z" ${FILL} />`,
  },
  {
    id: "heart",
    label: "Coração",
    group: "basic",
    path: `<path d="M16 27S4 18 4 11a6 6 0 0112-2 6 6 0 0112 2c0 7-12 16-12 16z" ${FILL} />`,
  },
  {
    id: "cross",
    label: "Cruz",
    group: "basic",
    path: `<path d="M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8z" ${FILL} />`,
  },
  {
    id: "cloud",
    label: "Nuvem",
    group: "basic",
    path: `<path d="M8 22h16a6 6 0 000-12 7 7 0 00-13-2A5 5 0 008 22z" ${FILL} />`,
  },
  {
    id: "parallelogram",
    label: "Paralelogramo",
    group: "basic",
    path: `<path d="M10 8h16l-4 16H6z" ${FILL} />`,
  },
  {
    id: "trapezoid",
    label: "Trapézio",
    group: "basic",
    path: `<path d="M8 8h16l4 16H4z" ${FILL} />`,
  },
  {
    id: "textbox",
    label: "Caixa de texto",
    group: "basic",
    path: `<rect x="5" y="7" width="22" height="18" ${STROKE} /><text x="10" y="20" font-size="12" font-family="Calibri,sans-serif" fill="#222">A</text>`,
  },
  {
    id: "arrow-right",
    label: "Seta direita",
    group: "arrows",
    path: `<path d="M4 12h14V7l10 9-10 9v-5H4z" ${FILL} />`,
  },
  {
    id: "arrow-left",
    label: "Seta esquerda",
    group: "arrows",
    path: `<path d="M28 12H14V7L4 16l10 9v-5h14z" ${FILL} />`,
  },
  {
    id: "arrow-up",
    label: "Seta cima",
    group: "arrows",
    path: `<path d="M12 28V14H7l9-10 9 10h-5v14z" ${FILL} />`,
  },
  {
    id: "arrow-down",
    label: "Seta baixo",
    group: "arrows",
    path: `<path d="M12 4v14H7l9 10 9-10h-5V4z" ${FILL} />`,
  },
  {
    id: "chevron",
    label: "Chevron",
    group: "arrows",
    path: `<path d="M4 6l12 10L4 26h8l12-10L12 6z" ${FILL} />`,
  },
];

const RECENT_KEY = "infoplay-word-shapes-recent-v1";

export function getWordShape(id: string): WordShapeDef | undefined {
  return WORD_SHAPES.find((s) => s.id === id);
}

export function readRecentWordShapes(): WordShapeId[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((id): id is WordShapeId =>
        WORD_SHAPES.some((s) => s.id === id)
      )
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function pushRecentWordShape(id: WordShapeId) {
  try {
    const next = [id, ...readRecentWordShapes().filter((x) => x !== id)].slice(
      0,
      8
    );
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function wordShapeSvgMarkup(def: WordShapeDef, size = 32): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">${def.path}</svg>`;
}

/** HTML inserível no documento. */
export function wordShapeHtml(kind: WordShapeId | string): string {
  const def = getWordShape(kind);
  if (!def) {
    const fallback = getWordShape("rect")!;
    return wrapShape(fallback);
  }
  if (def.id === "textbox") {
    return `<div class="word-textbox word-shape" data-shape="textbox" style="display:inline-block;min-width:8rem;min-height:2.5rem;margin:6px 8px;padding:8px 10px;border:1.5px solid #2b579a;background:#fff;vertical-align:middle"><p style="margin:0">Texto</p></div>&nbsp;`;
  }
  if (def.id === "line" || def.id === "line-arrow" || def.id === "line-double-arrow") {
    return `<span class="word-shape" contenteditable="false" data-shape="${def.id}" style="display:inline-block;vertical-align:middle;margin:6px 8px;line-height:0">${wordShapeSvgMarkup(def, 120)}</span>&nbsp;`;
  }
  return wrapShape(def);
}

function wrapShape(def: WordShapeDef): string {
  return `<span class="word-shape" contenteditable="false" data-shape="${def.id}" style="display:inline-block;vertical-align:middle;margin:6px 8px;line-height:0">${wordShapeSvgMarkup(def, 96)}</span>&nbsp;`;
}
