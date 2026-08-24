import type { PracticeMeta } from "./practice-meta";

export type WordAlign = "left" | "center" | "right" | "justify";
export type WordRibbonTab = "inicio" | "inserir" | "design";

export interface WordParagraph {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: WordAlign;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
}

export interface WordPageStyle {
  backgroundColor?: string;
  border?: boolean;
  borderColor?: string;
}

export interface WordMustContain {
  text: string;
  in?: "body" | "header" | "footer";
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: WordAlign;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
}

export interface WordVictory {
  paragraphIndex?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: WordAlign;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  mustContain?: WordMustContain[];
  headerIncludes?: string;
  footerIncludes?: string;
  page?: WordPageStyle;
}

export interface WordPracticeConfig extends PracticeMeta {
  mode: "word";
  scenarioId: string;
  mission: string;
  hint?: string;
  documentTitle?: string;
  paragraphs: WordParagraph[];
  header?: string;
  footer?: string;
  page?: WordPageStyle;
  victory: WordVictory;
}

export const WORD_FONT_SIZES = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72, 96, 120,
] as const;

/** Tamanho mínimo/máximo digitável na guia Início. */
export const WORD_FONT_SIZE_MIN = 1;
export const WORD_FONT_SIZE_MAX = 120;

export const WORD_FONTS = [
  "Calibri",
  "Cambria",
  "Arial",
  "Times New Roman",
  "Georgia",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Comic Sans MS",
  "Courier New",
  "Consolas",
  "Lucida Sans",
  "Garamond",
  "Palatino Linotype",
  "Impact",
] as const;

/** Grade no estilo da paleta de fonte do Word (tema + tons). */
export const WORD_THEME_GRID: readonly (readonly string[])[] = [
  [
    "#ffffff",
    "#000000",
    "#eeece1",
    "#1f4e79",
    "#4f81bd",
    "#c0504d",
    "#9bbb59",
    "#8064a2",
    "#4bacc6",
    "#f79646",
  ],
  [
    "#f2f2f2",
    "#7f7f7f",
    "#ddd9c3",
    "#c6d9f0",
    "#dbe5f1",
    "#f2dcdb",
    "#ebf1dd",
    "#e5e0ec",
    "#dbeef3",
    "#fdeada",
  ],
  [
    "#d8d8d8",
    "#595959",
    "#c4bd97",
    "#8db3e2",
    "#b8cce4",
    "#e5b9b7",
    "#d7e3bc",
    "#ccc1d9",
    "#b7dde8",
    "#fbd5b5",
  ],
  [
    "#bfbfbf",
    "#3f3f3f",
    "#938953",
    "#548dd4",
    "#95b3d7",
    "#d99694",
    "#c3d69b",
    "#b2a2c7",
    "#92cddc",
    "#fac08f",
  ],
  [
    "#a5a5a5",
    "#262626",
    "#494429",
    "#17365d",
    "#366092",
    "#953734",
    "#76923c",
    "#5f497a",
    "#31859b",
    "#e36c09",
  ],
  [
    "#7f7f7f",
    "#0c0c0c",
    "#1d1b10",
    "#0f243e",
    "#244061",
    "#632423",
    "#4f6128",
    "#3f3151",
    "#205867",
    "#974806",
  ],
];

export const WORD_STANDARD_COLORS = [
  "#c00000",
  "#ff0000",
  "#ffc000",
  "#ffff00",
  "#92d050",
  "#00b050",
  "#00b0f0",
  "#0070c0",
  "#002060",
  "#7030a0",
] as const;

export const WORD_COLORS = [
  { id: "black", hex: "#000000", label: "Preto" },
  { id: "red", hex: "#c00000", label: "Vermelho" },
  { id: "blue", hex: "#2b579a", label: "Azul" },
  { id: "green", hex: "#548235", label: "Verde" },
  { id: "orange", hex: "#c65911", label: "Laranja" },
  { id: "purple", hex: "#7030a0", label: "Roxo" },
] as const;

export const WORD_PAGE_COLORS = [
  { id: "white", hex: "#ffffff", label: "Branco" },
  { id: "cream", hex: "#fff2cc", label: "Creme" },
  { id: "blue", hex: "#deebf7", label: "Azul claro" },
  { id: "gray", hex: "#f2f2f2", label: "Cinza" },
] as const;

export const WORD_BORDER_COLORS = [
  { id: "navy", hex: "#1b4f8a", label: "Azul" },
  { id: "black", hex: "#222222", label: "Preto" },
  { id: "red", hex: "#c00000", label: "Vermelho" },
] as const;

const ALIGNS: WordAlign[] = ["left", "center", "right", "justify"];

export function isWordAlign(value: unknown): value is WordAlign {
  return typeof value === "string" && ALIGNS.includes(value as WordAlign);
}

export function normalizeHexColor(value: string | undefined): string | null {
  if (!value) return null;
  const named = [...WORD_COLORS, ...WORD_PAGE_COLORS, ...WORD_BORDER_COLORS].find(
    (c) => c.id === value.toLowerCase() || c.hex === value.toLowerCase()
  );
  if (named) return named.hex;
  const hex = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(hex)) return hex;
  if (/^#[0-9a-f]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function cssColorToHex(value: string): string | null {
  const v = value.trim().toLowerCase();
  const hex = normalizeHexColor(v);
  if (hex) return hex;
  const rgb = v.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+)?\s*\)$/
  );
  if (rgb) return rgbToHex(Number(rgb[1]), Number(rgb[2]), Number(rgb[3]));
  return null;
}

export function colorsClose(a: string, b: string, maxDelta = 48): boolean {
  const ha = cssColorToHex(a);
  const hb = cssColorToHex(b);
  if (!ha || !hb) return false;
  if (ha === hb) return true;
  const pa = [
    parseInt(ha.slice(1, 3), 16),
    parseInt(ha.slice(3, 5), 16),
    parseInt(ha.slice(5, 7), 16),
  ];
  const pb = [
    parseInt(hb.slice(1, 3), 16),
    parseInt(hb.slice(3, 5), 16),
    parseInt(hb.slice(5, 7), 16),
  ];
  return (
    Math.abs(pa[0] - pb[0]) + Math.abs(pa[1] - pb[1]) + Math.abs(pa[2] - pb[2]) <=
    maxDelta
  );
}

export function parseWordParagraph(raw: unknown): WordParagraph | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.text !== "string" || !obj.text.trim()) return null;
  const fontSize =
    typeof obj.fontSize === "number" && Number.isFinite(obj.fontSize)
      ? Math.round(obj.fontSize)
      : undefined;
  const fontFamily =
    typeof obj.fontFamily === "string" &&
    WORD_FONTS.includes(obj.fontFamily as (typeof WORD_FONTS)[number])
      ? obj.fontFamily
      : undefined;
  return {
    text: obj.text,
    bold: obj.bold === true,
    italic: obj.italic === true,
    underline: obj.underline === true,
    align: isWordAlign(obj.align) ? obj.align : "left",
    fontSize: fontSize && fontSize >= 8 && fontSize <= 120 ? fontSize : 12,
    fontFamily,
    color: normalizeHexColor(
      typeof obj.color === "string" ? obj.color : undefined
    ) ?? undefined,
  };
}

function parseMustContain(raw: unknown): WordMustContain | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.text !== "string" || !obj.text.trim()) return null;
  const where =
    obj.in === "header" || obj.in === "footer" || obj.in === "body"
      ? obj.in
      : "body";
  const fontSize =
    typeof obj.fontSize === "number" && Number.isFinite(obj.fontSize)
      ? Math.round(obj.fontSize)
      : undefined;
  const fontFamily =
    typeof obj.fontFamily === "string" ? obj.fontFamily : undefined;
  return {
    text: obj.text.trim(),
    in: where,
    bold: typeof obj.bold === "boolean" ? obj.bold : undefined,
    italic: typeof obj.italic === "boolean" ? obj.italic : undefined,
    underline: typeof obj.underline === "boolean" ? obj.underline : undefined,
    align: isWordAlign(obj.align) ? obj.align : undefined,
    fontSize,
    fontFamily,
    color: normalizeHexColor(
      typeof obj.color === "string" ? obj.color : undefined
    ) ?? undefined,
  };
}

export function parseWordPage(raw: unknown): WordPageStyle | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const page: WordPageStyle = {};
  const bg = normalizeHexColor(
    typeof obj.backgroundColor === "string" ? obj.backgroundColor : undefined
  );
  if (bg) page.backgroundColor = bg;
  if (typeof obj.border === "boolean") page.border = obj.border;
  const bc = normalizeHexColor(
    typeof obj.borderColor === "string" ? obj.borderColor : undefined
  );
  if (bc) page.borderColor = bc;
  return Object.keys(page).length > 0 ? page : undefined;
}

export function parseWordVictory(raw: unknown): WordVictory | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const victory: WordVictory = {};
  if (typeof obj.paragraphIndex === "number" && obj.paragraphIndex >= 0) {
    victory.paragraphIndex = Math.floor(obj.paragraphIndex);
  }
  if (typeof obj.bold === "boolean") victory.bold = obj.bold;
  if (typeof obj.italic === "boolean") victory.italic = obj.italic;
  if (typeof obj.underline === "boolean") victory.underline = obj.underline;
  if (isWordAlign(obj.align)) victory.align = obj.align;
  if (typeof obj.fontSize === "number" && Number.isFinite(obj.fontSize)) {
    victory.fontSize = Math.round(obj.fontSize);
  }
  if (typeof obj.fontFamily === "string") victory.fontFamily = obj.fontFamily;
  const color = normalizeHexColor(
    typeof obj.color === "string" ? obj.color : undefined
  );
  if (color) victory.color = color;
  if (Array.isArray(obj.mustContain)) {
    const items = obj.mustContain
      .map(parseMustContain)
      .filter((x): x is WordMustContain => x != null);
    if (items.length > 0) victory.mustContain = items;
  }
  if (typeof obj.headerIncludes === "string" && obj.headerIncludes.trim()) {
    victory.headerIncludes = obj.headerIncludes.trim();
  }
  if (typeof obj.footerIncludes === "string" && obj.footerIncludes.trim()) {
    victory.footerIncludes = obj.footerIncludes.trim();
  }
  const page = parseWordPage(obj.page);
  if (page) victory.page = page;

  const hasLegacy =
    victory.paragraphIndex != null ||
    victory.bold != null ||
    victory.italic != null ||
    victory.underline != null ||
    victory.align != null ||
    victory.fontSize != null ||
    victory.fontFamily != null ||
    victory.color != null;
  const hasRich =
    (victory.mustContain?.length ?? 0) > 0 ||
    victory.headerIncludes != null ||
    victory.footerIncludes != null ||
    victory.page != null;

  return hasLegacy || hasRich ? victory : null;
}

export function paragraphsToHtml(paragraphs: WordParagraph[]): string {
  return paragraphs
    .map((p) => {
      const align = p.align ?? "left";
      const size = p.fontSize ?? 12;
      const family = p.fontFamily ?? "Calibri";
      const color = p.color ?? "#000000";
      const weight = p.bold ? 700 : 400;
      const style = [
        `text-align:${align}`,
        `font-size:${size}px`,
        `font-family:${family}, sans-serif`,
        `color:${color}`,
        `font-weight:${weight}`,
        `font-style:${p.italic ? "italic" : "normal"}`,
        `text-decoration:${p.underline ? "underline" : "none"}`,
        "line-height:1.5",
        "margin:0 0 0.85em",
      ].join(";");
      const escaped = p.text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `<p style="${style}">${escaped}</p>`;
    })
    .join("");
}

export function normalizeWordText(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}
