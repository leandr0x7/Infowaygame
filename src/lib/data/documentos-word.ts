import type { SupabaseClient } from "@supabase/supabase-js";
import {
  clonePageChrome,
  DEFAULT_PAGE_CHROME,
  normalizePageChromes,
  type WordPageChrome,
} from "@/lib/simulator/word-pages";

export type { WordPageChrome } from "@/lib/simulator/word-pages";
export {
  DEFAULT_PAGE_CHROME,
  freshPageChrome,
  joinWordPageHtml,
  newPageId,
  splitWordPageHtml,
  WORD_PAGE_SEP,
} from "@/lib/simulator/word-pages";

export type WordOrientation = "portrait" | "landscape";
export type WordMargins = "normal" | "narrow" | "moderate" | "wide" | "custom";

export type WordMarginSides = {
  top: number;
  bottom: number;
  left: number;
  right: number;
};
export type WordPaper = "a4" | "letter" | "legal" | "a5" | "a3" | "oficio";
export type WordColumns = 1 | 2 | 3 | 4 | 5 | 6;

export type WordPageBorder =
  | "none"
  | "box"
  | "shadow"
  | "double"
  | "three_d"
  | "custom";

export type WordPageBorderLineStyle =
  | "solid"
  | "dashed"
  | "dotted"
  | "double"
  | "dash_dot";

export type WordPageBorderWidthPt =
  | 0.5
  | 0.75
  | 1
  | 1.5
  | 2.25
  | 3
  | 4.5
  | 6;

export type WordPageBorderSides = {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
};

export type WordThemeId =
  | "office"
  | "office_theme"
  | "cacho"
  | "facet"
  | "fatia"
  | "galeria"
  | "integral"
  | "ion"
  | "ion_boardroom"
  | "organic"
  | "retrospect"
  | "ardosia"
  | "base"
  | "berlim"
  | "circuito"
  | "citavel"
  | "cortar"
  | "damasco"
  | "dividendo"
  | "em_tiras";

export type WordWatermarkId =
  | "none"
  | "confidential"
  | "draft"
  | "sample"
  | "do_not_copy"
  | "urgent"
  | "custom";

export type WordParagraphSpacingId =
  | "no_space"
  | "compact"
  | "tight"
  | "open"
  | "relaxed"
  | "double";

export type WordThemeEffectId = "none" | "subtle" | "moderate" | "intense";

export type WordThemeColorSchemeId =
  | "office"
  | "grayscale"
  | "blue_warm"
  | "orange"
  | "green"
  | "red"
  | "violet"
  | "paper"
  | "aqua"
  | "gold";

export interface WordCustomStyle {
  id: string;
  nome: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

export interface WordDocLayout {
  paper: WordPaper;
  orientation: WordOrientation;
  margins: WordMargins;
  /** Usado quando margins === "custom" (valores em cm). */
  marginCustom: WordMarginSides;
  columns: WordColumns;
  pageColor: string;
  pageBorder: WordPageBorder;
  pageBorderColor: string;
  pageBorderLineStyle: WordPageBorderLineStyle;
  pageBorderWidthPt: WordPageBorderWidthPt;
  pageBorderSides: WordPageBorderSides;
  theme: WordThemeId;
  headingFont: string;
  bodyFont: string;
  headingColor: string;
  /** Paleta de cores do tema (guia Design → Cores). */
  themeColorScheme: WordThemeColorSchemeId;
  paragraphSpacing: WordParagraphSpacingId;
  themeEffect: WordThemeEffectId;
  watermark: WordWatermarkId;
  watermarkText: string;
  customStyles: WordCustomStyle[];
  headerEnabled: boolean;
  footerEnabled: boolean;
  headerHtml: string;
  footerHtml: string;
  /** Cabeçalho/rodapé por folha (independentes). Espelha página 0 nos campos legacy acima. */
  pageChromes: WordPageChrome[];
}

export interface WordDocTheme {
  id: WordThemeId;
  label: string;
  pageColor: string;
  pageBorder: WordPageBorder;
  pageBorderColor: string;
  headingFont: string;
  bodyFont: string;
  headingColor: string;
  accent: string;
  /** Faixa de cores no cartão do tema (como no Word). */
  colors: string[];
}

export interface WordThemeColorScheme {
  id: WordThemeColorSchemeId;
  label: string;
  headingColor: string;
  accent: string;
  colors: string[];
}

export interface WordParagraphSpacingPreset {
  id: WordParagraphSpacingId;
  label: string;
  lineHeight: number;
  paraMarginEm: number;
}

export interface DocumentoWord {
  id: string;
  titulo: string;
  html: string;
  layout: WordDocLayout;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_WORD_LAYOUT: WordDocLayout = {
  paper: "a4",
  orientation: "portrait",
  margins: "normal",
  marginCustom: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 },
  columns: 1,
  pageColor: "#ffffff",
  pageBorder: "none",
  pageBorderColor: "#1b4f8a",
  pageBorderLineStyle: "solid",
  pageBorderWidthPt: 0.5,
  pageBorderSides: { top: false, right: false, bottom: false, left: false },
  theme: "office",
  headingFont: "Calibri",
  bodyFont: "Calibri",
  headingColor: "#1f4e79",
  themeColorScheme: "office",
  paragraphSpacing: "open",
  themeEffect: "none",
  watermark: "none",
  watermarkText: "",
  customStyles: [],
  headerEnabled: false,
  footerEnabled: false,
  headerHtml: "",
  footerHtml: "",
  pageChromes: [{ ...DEFAULT_PAGE_CHROME }],
};

function themeColors(
  a: string,
  b: string,
  c: string,
  d: string,
  e: string,
  f: string,
  g = "#ffffff"
): string[] {
  return [a, b, c, d, e, f, g];
}

export const WORD_DOC_THEMES: WordDocTheme[] = [
  {
    id: "office",
    label: "Office",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#1b4f8a",
    headingFont: "Calibri",
    bodyFont: "Calibri",
    headingColor: "#1f4e79",
    accent: "#2b579a",
    colors: themeColors("#ffffff", "#000000", "#1f4e79", "#5b9bd5", "#ed7d31", "#70ad47"),
  },
  {
    id: "office_theme",
    label: "Tema do Office",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#2b579a",
    headingFont: "Calibri Light",
    bodyFont: "Calibri",
    headingColor: "#2b579a",
    accent: "#5b9bd5",
    colors: themeColors("#ffffff", "#44546a", "#5b9bd5", "#ed7d31", "#a5a5a5", "#ffc000"),
  },
  {
    id: "cacho",
    label: "Cacho",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#833c0c",
    headingFont: "Georgia",
    bodyFont: "Calibri",
    headingColor: "#833c0c",
    accent: "#c65911",
    colors: themeColors("#ffffff", "#1e1e1e", "#833c0c", "#c65911", "#ed7d31", "#f4b183"),
  },
  {
    id: "facet",
    label: "Facetado",
    pageColor: "#ffffff",
    pageBorder: "box",
    pageBorderColor: "#4f81bd",
    headingFont: "Trebuchet MS",
    bodyFont: "Calibri",
    headingColor: "#2b579a",
    accent: "#4f81bd",
    colors: themeColors("#ffffff", "#212121", "#2b579a", "#4f81bd", "#9bbb59", "#8064a2"),
  },
  {
    id: "fatia",
    label: "Fatia",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#c00000",
    headingFont: "Arial",
    bodyFont: "Arial",
    headingColor: "#c00000",
    accent: "#ff5050",
    colors: themeColors("#ffffff", "#000000", "#c00000", "#ff5050", "#ffc000", "#92d050"),
  },
  {
    id: "galeria",
    label: "Galeria",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#7030a0",
    headingFont: "Century Gothic",
    bodyFont: "Calibri",
    headingColor: "#7030a0",
    accent: "#9e5bc7",
    colors: themeColors("#ffffff", "#262626", "#7030a0", "#9e5bc7", "#00b0f0", "#00b050"),
  },
  {
    id: "integral",
    label: "Integral",
    pageColor: "#fff8e7",
    pageBorder: "none",
    pageBorderColor: "#c65911",
    headingFont: "Arial",
    bodyFont: "Georgia",
    headingColor: "#c65911",
    accent: "#f4b183",
    colors: themeColors("#fff8e7", "#3b3838", "#c65911", "#ed7d31", "#f4b183", "#9bbb59"),
  },
  {
    id: "ion",
    label: "Íon",
    pageColor: "#deebf7",
    pageBorder: "box",
    pageBorderColor: "#1b4f8a",
    headingFont: "Calibri",
    bodyFont: "Calibri",
    headingColor: "#1b4f8a",
    accent: "#5b9bd5",
    colors: themeColors("#deebf7", "#1f4e79", "#1b4f8a", "#5b9bd5", "#9dc3e6", "#70ad47"),
  },
  {
    id: "ion_boardroom",
    label: "Íon - Sala de Reunião",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#0d47a1",
    headingFont: "Calibri Light",
    bodyFont: "Calibri",
    headingColor: "#0d47a1",
    accent: "#1976d2",
    colors: themeColors("#ffffff", "#212121", "#0d47a1", "#1976d2", "#42a5f5", "#90caf9"),
  },
  {
    id: "organic",
    label: "Orgânico",
    pageColor: "#f4f7f0",
    pageBorder: "none",
    pageBorderColor: "#548235",
    headingFont: "Garamond",
    bodyFont: "Garamond",
    headingColor: "#548235",
    accent: "#9bbb59",
    colors: themeColors("#f4f7f0", "#1e1e1e", "#548235", "#70ad47", "#9bbb59", "#c6e0b4"),
  },
  {
    id: "retrospect",
    label: "Retrospectiva",
    pageColor: "#ffffff",
    pageBorder: "double",
    pageBorderColor: "#222222",
    headingFont: "Times New Roman",
    bodyFont: "Times New Roman",
    headingColor: "#000000",
    accent: "#7f7f7f",
    colors: themeColors("#ffffff", "#000000", "#595959", "#7f7f7f", "#a6a6a6", "#c00000"),
  },
  {
    id: "ardosia",
    label: "Ardósia",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#44546a",
    headingFont: "Calibri",
    bodyFont: "Calibri",
    headingColor: "#44546a",
    accent: "#5b9bd5",
    colors: themeColors("#ffffff", "#0d0d0d", "#44546a", "#5b9bd5", "#70ad47", "#ed7d31"),
  },
  {
    id: "base",
    label: "Base",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#1f4e79",
    headingFont: "Arial",
    bodyFont: "Arial",
    headingColor: "#1f4e79",
    accent: "#2e75b6",
    colors: themeColors("#ffffff", "#000000", "#1f4e79", "#2e75b6", "#5b9bd5", "#9dc3e6"),
  },
  {
    id: "berlim",
    label: "Berlim",
    pageColor: "#f2f2f2",
    pageBorder: "box",
    pageBorderColor: "#000000",
    headingFont: "Arial Narrow",
    bodyFont: "Arial",
    headingColor: "#000000",
    accent: "#c00000",
    colors: themeColors("#f2f2f2", "#000000", "#404040", "#c00000", "#ffc000", "#70ad47"),
  },
  {
    id: "circuito",
    label: "Circuito",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#00b050",
    headingFont: "Consolas",
    bodyFont: "Calibri",
    headingColor: "#00b050",
    accent: "#00b0f0",
    colors: themeColors("#ffffff", "#1e1e1e", "#00b050", "#00b0f0", "#7030a0", "#ffc000"),
  },
  {
    id: "citavel",
    label: "Citável",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#833c0c",
    headingFont: "Cambria",
    bodyFont: "Cambria",
    headingColor: "#833c0c",
    accent: "#c65911",
    colors: themeColors("#ffffff", "#1e1e1e", "#833c0c", "#c65911", "#548235", "#2b579a"),
  },
  {
    id: "cortar",
    label: "Cortar",
    pageColor: "#ffffff",
    pageBorder: "shadow",
    pageBorderColor: "#c00000",
    headingFont: "Impact",
    bodyFont: "Arial",
    headingColor: "#c00000",
    accent: "#ed7d31",
    colors: themeColors("#ffffff", "#000000", "#c00000", "#ed7d31", "#ffc000", "#70ad47"),
  },
  {
    id: "damasco",
    label: "Damasco",
    pageColor: "#fffaf0",
    pageBorder: "none",
    pageBorderColor: "#c45911",
    headingFont: "Georgia",
    bodyFont: "Georgia",
    headingColor: "#c45911",
    accent: "#ed7d31",
    colors: themeColors("#fffaf0", "#3b3838", "#c45911", "#ed7d31", "#f4b183", "#9bbb59"),
  },
  {
    id: "dividendo",
    label: "Dividendo",
    pageColor: "#ffffff",
    pageBorder: "none",
    pageBorderColor: "#1f4e79",
    headingFont: "Calibri Light",
    bodyFont: "Calibri",
    headingColor: "#1f4e79",
    accent: "#70ad47",
    colors: themeColors("#ffffff", "#000000", "#1f4e79", "#5b9bd5", "#70ad47", "#ed7d31"),
  },
  {
    id: "em_tiras",
    label: "Em Tiras",
    pageColor: "#ffffff",
    pageBorder: "box",
    pageBorderColor: "#2b579a",
    headingFont: "Verdana",
    bodyFont: "Verdana",
    headingColor: "#2b579a",
    accent: "#5b9bd5",
    colors: themeColors("#ffffff", "#1e1e1e", "#2b579a", "#5b9bd5", "#ed7d31", "#70ad47"),
  },
];

export const WORD_THEME_COLOR_SCHEMES: WordThemeColorScheme[] = [
  {
    id: "office",
    label: "Office",
    headingColor: "#1f4e79",
    accent: "#2b579a",
    colors: themeColors("#ffffff", "#000000", "#1f4e79", "#5b9bd5", "#ed7d31", "#70ad47"),
  },
  {
    id: "grayscale",
    label: "Escala de cinza",
    headingColor: "#404040",
    accent: "#7f7f7f",
    colors: themeColors("#ffffff", "#000000", "#404040", "#7f7f7f", "#a6a6a6", "#d9d9d9"),
  },
  {
    id: "blue_warm",
    label: "Azul",
    headingColor: "#1b4f8a",
    accent: "#5b9bd5",
    colors: themeColors("#ffffff", "#1e1e1e", "#1b4f8a", "#5b9bd5", "#9dc3e6", "#00b0f0"),
  },
  {
    id: "orange",
    label: "Laranja",
    headingColor: "#c65911",
    accent: "#ed7d31",
    colors: themeColors("#ffffff", "#1e1e1e", "#c65911", "#ed7d31", "#f4b183", "#ffc000"),
  },
  {
    id: "green",
    label: "Verde",
    headingColor: "#548235",
    accent: "#70ad47",
    colors: themeColors("#ffffff", "#1e1e1e", "#548235", "#70ad47", "#9bbb59", "#c6e0b4"),
  },
  {
    id: "red",
    label: "Vermelho",
    headingColor: "#c00000",
    accent: "#ff5050",
    colors: themeColors("#ffffff", "#000000", "#c00000", "#ff5050", "#ffc000", "#7030a0"),
  },
  {
    id: "violet",
    label: "Violeta",
    headingColor: "#7030a0",
    accent: "#9e5bc7",
    colors: themeColors("#ffffff", "#1e1e1e", "#7030a0", "#9e5bc7", "#00b0f0", "#ed7d31"),
  },
  {
    id: "paper",
    label: "Papel",
    headingColor: "#833c0c",
    accent: "#c65911",
    colors: themeColors("#fff8e7", "#3b3838", "#833c0c", "#c65911", "#ed7d31", "#9bbb59"),
  },
  {
    id: "aqua",
    label: "Água",
    headingColor: "#0070c0",
    accent: "#00b0f0",
    colors: themeColors("#ffffff", "#1e1e1e", "#0070c0", "#00b0f0", "#00b050", "#7030a0"),
  },
  {
    id: "gold",
    label: "Ouro",
    headingColor: "#bf8f00",
    accent: "#ffc000",
    colors: themeColors("#ffffff", "#1e1e1e", "#bf8f00", "#ffc000", "#ed7d31", "#70ad47"),
  },
];

export const WORD_PARAGRAPH_SPACING: WordParagraphSpacingPreset[] = [
  { id: "no_space", label: "Sem espaçamento de parágrafo", lineHeight: 1.15, paraMarginEm: 0 },
  { id: "compact", label: "Compacto", lineHeight: 1.15, paraMarginEm: 0.2 },
  { id: "tight", label: "Apertado", lineHeight: 1, paraMarginEm: 0.1 },
  { id: "open", label: "Aberto", lineHeight: 1.5, paraMarginEm: 0.55 },
  { id: "relaxed", label: "Relaxado", lineHeight: 1.75, paraMarginEm: 0.7 },
  { id: "double", label: "Duplo", lineHeight: 2, paraMarginEm: 0.9 },
];

export const WORD_THEME_EFFECTS: { id: WordThemeEffectId; label: string }[] = [
  { id: "none", label: "Nenhum" },
  { id: "subtle", label: "Sutil" },
  { id: "moderate", label: "Moderado" },
  { id: "intense", label: "Intenso" },
];

export const WORD_WATERMARKS: {
  id: WordWatermarkId;
  label: string;
  text?: string;
}[] = [
  { id: "none", label: "Remover marca-d'água" },
  { id: "confidential", label: "CONFIDENCIAL", text: "CONFIDENCIAL" },
  { id: "draft", label: "RASCUNHO", text: "RASCUNHO" },
  { id: "sample", label: "AMOSTRA", text: "AMOSTRA" },
  { id: "do_not_copy", label: "NÃO COPIAR", text: "NÃO COPIAR" },
  { id: "urgent", label: "URGENTE", text: "URGENTE" },
  { id: "custom", label: "Texto personalizado…" },
];

export function resolveWatermarkText(layout: WordDocLayout): string | null {
  if (layout.watermark === "none") return null;
  if (layout.watermark === "custom") {
    const t = layout.watermarkText?.trim();
    return t || null;
  }
  return WORD_WATERMARKS.find((w) => w.id === layout.watermark)?.text ?? null;
}

export function resolveParagraphSpacing(layout: WordDocLayout): WordParagraphSpacingPreset {
  return (
    WORD_PARAGRAPH_SPACING.find((p) => p.id === layout.paragraphSpacing) ??
    WORD_PARAGRAPH_SPACING.find((p) => p.id === "open")!
  );
}

export function themeEffectCss(effect: WordThemeEffectId): string {
  if (effect === "subtle") {
    return "text-shadow: 0 1px 0 rgba(0,0,0,0.12); letter-spacing: 0.01em;";
  }
  if (effect === "moderate") {
    return "text-shadow: 1px 1px 0 rgba(0,0,0,0.18); letter-spacing: 0.02em;";
  }
  if (effect === "intense") {
    return "text-shadow: 2px 2px 0 rgba(0,0,0,0.22), 0 0 8px rgba(0,0,0,0.08); letter-spacing: 0.04em; text-transform: none;";
  }
  return "";
}

const DESIGN_DEFAULT_KEY = "infoplay-word-design-default-v1";

export type WordDesignDefaultSnapshot = {
  theme: WordThemeId;
  themeColorScheme: WordThemeColorSchemeId;
  headingFont: string;
  bodyFont: string;
  headingColor: string;
  pageColor: string;
  pageBorder: WordPageBorder;
  pageBorderColor: string;
  paragraphSpacing: WordParagraphSpacingId;
  themeEffect: WordThemeEffectId;
  watermark: WordWatermarkId;
  watermarkText: string;
};

export function saveWordDesignDefault(layout: WordDocLayout): void {
  if (typeof window === "undefined") return;
  const snap: WordDesignDefaultSnapshot = {
    theme: layout.theme,
    themeColorScheme: layout.themeColorScheme,
    headingFont: layout.headingFont,
    bodyFont: layout.bodyFont,
    headingColor: layout.headingColor,
    pageColor: layout.pageColor,
    pageBorder: layout.pageBorder,
    pageBorderColor: layout.pageBorderColor,
    paragraphSpacing: layout.paragraphSpacing,
    themeEffect: layout.themeEffect,
    watermark: layout.watermark,
    watermarkText: layout.watermarkText,
  };
  try {
    localStorage.setItem(DESIGN_DEFAULT_KEY, JSON.stringify(snap));
  } catch {
    /* ignore quota */
  }
}

export function loadWordDesignDefault(): Partial<WordDocLayout> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DESIGN_DEFAULT_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<WordDesignDefaultSnapshot>;
    return {
      theme: o.theme,
      themeColorScheme: o.themeColorScheme,
      headingFont: o.headingFont,
      bodyFont: o.bodyFont,
      headingColor: o.headingColor,
      pageColor: o.pageColor,
      pageBorder: o.pageBorder,
      pageBorderColor: o.pageBorderColor,
      paragraphSpacing: o.paragraphSpacing,
      themeEffect: o.themeEffect,
      watermark: o.watermark,
      watermarkText: o.watermarkText,
    };
  } catch {
    return null;
  }
}

export const WORD_BORDER_FILLS = [
  { hex: "#000000", label: "Automático" },
  { hex: "#1b4f8a", label: "Azul" },
  { hex: "#222222", label: "Preto" },
  { hex: "#c00000", label: "Vermelho" },
  { hex: "#548235", label: "Verde" },
  { hex: "#7030a0", label: "Roxo" },
  { hex: "#ed7d31", label: "Laranja" },
  { hex: "#5b9bd5", label: "Azul claro" },
] as const;

export const WORD_PAGE_BORDER_WIDTHS: WordPageBorderWidthPt[] = [
  0.5, 0.75, 1, 1.5, 2.25, 3, 4.5, 6,
];

export const WORD_PAGE_BORDER_LINE_STYLES: {
  id: WordPageBorderLineStyle;
  label: string;
}[] = [
  { id: "solid", label: "Contínua" },
  { id: "dashed", label: "Tracejada" },
  { id: "dotted", label: "Pontilhada" },
  { id: "double", label: "Dupla" },
  { id: "dash_dot", label: "Traço-ponto" },
];

export const ALL_PAGE_BORDER_SIDES: WordPageBorderSides = {
  top: true,
  right: true,
  bottom: true,
  left: true,
};

export const NO_PAGE_BORDER_SIDES: WordPageBorderSides = {
  top: false,
  right: false,
  bottom: false,
  left: false,
};

function borderWidthCss(pt: WordPageBorderWidthPt): string {
  // 1pt ≈ 1.33px em tela
  return `${Math.max(1, Math.round(pt * 1.33))}px`;
}

function borderLineCss(
  line: WordPageBorderLineStyle,
  widthPt: WordPageBorderWidthPt,
  color: string
): string {
  const w = borderWidthCss(widthPt);
  if (line === "double") return `${Math.max(3, Math.round(widthPt * 2))}px double ${color}`;
  if (line === "dashed") return `${w} dashed ${color}`;
  if (line === "dotted") return `${w} dotted ${color}`;
  if (line === "dash_dot") return `${w} dashed ${color}`;
  return `${w} solid ${color}`;
}

export function resolvePageBorderSides(layout: WordDocLayout): WordPageBorderSides {
  if (layout.pageBorder === "none") return { ...NO_PAGE_BORDER_SIDES };
  if (layout.pageBorder === "custom") {
    return layout.pageBorderSides ?? { ...ALL_PAGE_BORDER_SIDES };
  }
  return { ...ALL_PAGE_BORDER_SIDES };
}

export function wordPageBorderCss(
  layout: Pick<
    WordDocLayout,
    | "pageBorder"
    | "pageBorderColor"
    | "pageBorderLineStyle"
    | "pageBorderWidthPt"
    | "pageBorderSides"
  >
): string | undefined {
  const style = layout.pageBorder;
  if (style === "none") return undefined;
  const color = layout.pageBorderColor || "#1b4f8a";
  const line = layout.pageBorderLineStyle || "solid";
  const width = layout.pageBorderWidthPt || 0.5;
  const sides = resolvePageBorderSides(layout as WordDocLayout);
  if (!sides.top && !sides.right && !sides.bottom && !sides.left) {
    return undefined;
  }
  // Prefer shorthand when all sides match
  if (sides.top && sides.right && sides.bottom && sides.left) {
    if (style === "double" || line === "double") {
      return borderLineCss("double", width, color);
    }
    return borderLineCss(line, width, color);
  }
  return undefined;
}

/** Estilos por lado quando a borda é personalizada (nem todos os lados). */
export function wordPageBorderSideStyles(
  layout: Pick<
    WordDocLayout,
    | "pageBorder"
    | "pageBorderColor"
    | "pageBorderLineStyle"
    | "pageBorderWidthPt"
    | "pageBorderSides"
  >
): {
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
} {
  if (layout.pageBorder === "none") return {};
  const sides = resolvePageBorderSides(layout as WordDocLayout);
  const color = layout.pageBorderColor || "#1b4f8a";
  const line =
    layout.pageBorder === "double"
      ? "double"
      : layout.pageBorderLineStyle || "solid";
  const width = layout.pageBorderWidthPt || 0.5;
  const css = borderLineCss(
    line as WordPageBorderLineStyle,
    width,
    color
  );
  return {
    borderTop: sides.top ? css : "none",
    borderRight: sides.right ? css : "none",
    borderBottom: sides.bottom ? css : "none",
    borderLeft: sides.left ? css : "none",
  };
}

export function wordPageBoxShadow(
  style: WordPageBorder
): string | undefined {
  if (style === "shadow") return "4px 4px 0 rgba(0,0,0,0.28)";
  if (style === "three_d") {
    return "inset 0 0 0 1px rgba(255,255,255,0.7), 3px 3px 0 rgba(0,0,0,0.22)";
  }
  return "0 2px 10px rgba(0,0,0,0.22)";
}

export const WORD_PAPER_MM: Record<
  WordPaper,
  { w: number; h: number; label: string }
> = {
  a4: { w: 210, h: 297, label: "A4 (21 × 29,7 cm)" },
  letter: { w: 216, h: 279, label: "Carta (21,6 × 27,9 cm)" },
  legal: { w: 216, h: 356, label: "Ofício US (21,6 × 35,6 cm)" },
  oficio: { w: 216, h: 330, label: "Ofício (21,6 × 33 cm)" },
  a5: { w: 148, h: 210, label: "A5 (14,8 × 21 cm)" },
  a3: { w: 297, h: 420, label: "A3 (29,7 × 42 cm)" },
};

export const WORD_MARGIN_CM: Record<
  Exclude<WordMargins, "custom">,
  { pad: number; label: string; sides: WordMarginSides }
> = {
  narrow: {
    pad: 1.27,
    label: "Estreita",
    sides: { top: 1.27, bottom: 1.27, left: 1.27, right: 1.27 },
  },
  moderate: {
    pad: 1.91,
    label: "Moderada",
    sides: { top: 2.54, bottom: 2.54, left: 1.91, right: 1.91 },
  },
  normal: {
    pad: 2.54,
    label: "Normal",
    sides: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 },
  },
  wide: {
    pad: 3.81,
    label: "Larga",
    sides: { top: 2.54, bottom: 2.54, left: 5.08, right: 5.08 },
  },
};

function clampMarginCm(n: unknown, fallback: number): number {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(8, Math.max(0, Math.round(v * 100) / 100));
}

export function resolveWordMargins(layout: WordDocLayout): WordMarginSides {
  if (layout.margins === "custom") {
    const c = layout.marginCustom ?? DEFAULT_WORD_LAYOUT.marginCustom;
    return {
      top: clampMarginCm(c.top, 2.54),
      bottom: clampMarginCm(c.bottom, 2.54),
      left: clampMarginCm(c.left, 2.54),
      right: clampMarginCm(c.right, 2.54),
    };
  }
  return (
    WORD_MARGIN_CM[layout.margins]?.sides ?? WORD_MARGIN_CM.normal.sides
  );
}

export function formatMarginCm(n: number): string {
  return `${n.toFixed(2).replace(".", ",")} cm`;
}

export function paperSizeMm(
  paper: WordPaper,
  orientation: WordOrientation
): { w: number; h: number } {
  const s = WORD_PAPER_MM[paper] ?? WORD_PAPER_MM.a4;
  if (orientation === "landscape") return { w: s.h, h: s.w };
  return { w: s.w, h: s.h };
}

function parseHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const hex = value.trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : fallback;
}

function parseCustomStyles(raw: unknown): WordCustomStyle[] {
  if (!Array.isArray(raw)) return [];
  const out: WordCustomStyle[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const id = typeof o.id === "string" ? o.id.trim() : "";
    const nome = typeof o.nome === "string" ? o.nome.trim() : "";
    if (!id || !nome) continue;
    const fontSize = Number(o.fontSize);
    out.push({
      id,
      nome: nome.slice(0, 40),
      fontFamily:
        typeof o.fontFamily === "string" && o.fontFamily.trim()
          ? o.fontFamily
          : "Calibri",
      fontSize: Number.isFinite(fontSize)
        ? Math.min(120, Math.max(8, Math.round(fontSize)))
        : 12,
      color: parseHex(o.color, "#222222"),
      bold: Boolean(o.bold),
      italic: Boolean(o.italic),
      underline: Boolean(o.underline),
    });
    if (out.length >= 24) break;
  }
  return out;
}

export function normalizeWordLayout(raw: unknown): WordDocLayout {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_WORD_LAYOUT };
  const o = raw as Record<string, unknown>;
  const papers: WordPaper[] = ["a4", "letter", "legal", "a5", "a3", "oficio"];
  const paper = papers.includes(o.paper as WordPaper)
    ? (o.paper as WordPaper)
    : "a4";
  const cols = Number(o.columns);
  const borders: WordPageBorder[] = [
    "none",
    "box",
    "shadow",
    "double",
    "three_d",
    "custom",
  ];
  const lineStyles: WordPageBorderLineStyle[] = [
    "solid",
    "dashed",
    "dotted",
    "double",
    "dash_dot",
  ];
  const pageBorderLineStyle = lineStyles.includes(
    o.pageBorderLineStyle as WordPageBorderLineStyle
  )
    ? (o.pageBorderLineStyle as WordPageBorderLineStyle)
    : "solid";
  const widthRaw = Number(o.pageBorderWidthPt);
  const pageBorderWidthPt = (
    WORD_PAGE_BORDER_WIDTHS as number[]
  ).includes(widthRaw)
    ? (widthRaw as WordPageBorderWidthPt)
    : 0.5;
  const sidesRaw =
    o.pageBorderSides && typeof o.pageBorderSides === "object"
      ? (o.pageBorderSides as Record<string, unknown>)
      : null;
  const pageBorderSides: WordPageBorderSides = {
    top: sidesRaw ? sidesRaw.top === true : false,
    right: sidesRaw ? sidesRaw.right === true : false,
    bottom: sidesRaw ? sidesRaw.bottom === true : false,
    left: sidesRaw ? sidesRaw.left === true : false,
  };
  const themes = WORD_DOC_THEMES.map((t) => t.id);
  const theme = themes.includes(o.theme as WordThemeId)
    ? (o.theme as WordThemeId)
    : "office";
  const preset = WORD_DOC_THEMES.find((t) => t.id === theme) ?? WORD_DOC_THEMES[0];
  const colorSchemes = WORD_THEME_COLOR_SCHEMES.map((c) => c.id);
  const themeColorScheme = colorSchemes.includes(
    o.themeColorScheme as WordThemeColorSchemeId
  )
    ? (o.themeColorScheme as WordThemeColorSchemeId)
    : "office";
  const spacingIds = WORD_PARAGRAPH_SPACING.map((p) => p.id);
  const paragraphSpacing = spacingIds.includes(
    o.paragraphSpacing as WordParagraphSpacingId
  )
    ? (o.paragraphSpacing as WordParagraphSpacingId)
    : "open";
  const effectIds: WordThemeEffectId[] = [
    "none",
    "subtle",
    "moderate",
    "intense",
  ];
  const themeEffect = effectIds.includes(o.themeEffect as WordThemeEffectId)
    ? (o.themeEffect as WordThemeEffectId)
    : "none";
  const watermarkIds = WORD_WATERMARKS.map((w) => w.id);
  const watermark = watermarkIds.includes(o.watermark as WordWatermarkId)
    ? (o.watermark as WordWatermarkId)
    : "none";
  const watermarkText =
    typeof o.watermarkText === "string" ? o.watermarkText.slice(0, 48) : "";
  const marginsRaw = o.margins;
  const margins: WordMargins =
    marginsRaw === "narrow" ||
    marginsRaw === "wide" ||
    marginsRaw === "moderate" ||
    marginsRaw === "custom"
      ? marginsRaw
      : "normal";
  const mc =
    o.marginCustom && typeof o.marginCustom === "object"
      ? (o.marginCustom as Record<string, unknown>)
      : null;
  const marginCustom: WordMarginSides = {
    top: clampMarginCm(mc?.top, DEFAULT_WORD_LAYOUT.marginCustom.top),
    bottom: clampMarginCm(mc?.bottom, DEFAULT_WORD_LAYOUT.marginCustom.bottom),
    left: clampMarginCm(mc?.left, DEFAULT_WORD_LAYOUT.marginCustom.left),
    right: clampMarginCm(mc?.right, DEFAULT_WORD_LAYOUT.marginCustom.right),
  };
  const headerEnabled = o.headerEnabled === true;
  const footerEnabled = o.footerEnabled === true;
  const headerHtml =
    typeof o.headerHtml === "string"
      ? o.headerHtml
      : DEFAULT_WORD_LAYOUT.headerHtml;
  const footerHtml =
    typeof o.footerHtml === "string"
      ? o.footerHtml
      : DEFAULT_WORD_LAYOUT.footerHtml;
  const rawChromes = Array.isArray(o.pageChromes) ? o.pageChromes : [];
  const pageChromes = normalizePageChromes(
    o.pageChromes,
    Math.max(1, rawChromes.length),
    {
      headerEnabled,
      footerEnabled,
      headerHtml,
      footerHtml,
    }
  );
  const page0 = pageChromes[0] ?? clonePageChrome({
    headerEnabled,
    footerEnabled,
    headerHtml,
    footerHtml,
  });
  return {
    paper,
    orientation: o.orientation === "landscape" ? "landscape" : "portrait",
    margins,
    marginCustom,
    columns:
      cols >= 2 && cols <= 6 ? (Math.round(cols) as WordColumns) : 1,
    pageColor: parseHex(o.pageColor, DEFAULT_WORD_LAYOUT.pageColor),
    pageBorder: borders.includes(o.pageBorder as WordPageBorder)
      ? (o.pageBorder as WordPageBorder)
      : "none",
    pageBorderColor: parseHex(
      o.pageBorderColor,
      DEFAULT_WORD_LAYOUT.pageBorderColor
    ),
    pageBorderLineStyle,
    pageBorderWidthPt,
    pageBorderSides:
      borders.includes(o.pageBorder as WordPageBorder) &&
      (o.pageBorder as WordPageBorder) !== "none" &&
      (o.pageBorder as WordPageBorder) !== "custom"
        ? { ...ALL_PAGE_BORDER_SIDES }
        : pageBorderSides,
    theme,
    headingFont:
      typeof o.headingFont === "string" && o.headingFont.trim()
        ? o.headingFont
        : preset.headingFont,
    bodyFont:
      typeof o.bodyFont === "string" && o.bodyFont.trim()
        ? o.bodyFont
        : preset.bodyFont,
    headingColor: parseHex(o.headingColor, preset.headingColor),
    themeColorScheme,
    paragraphSpacing,
    themeEffect,
    watermark,
    watermarkText,
    customStyles: parseCustomStyles(o.customStyles),
    headerEnabled: page0.headerEnabled,
    footerEnabled: page0.footerEnabled,
    headerHtml: page0.headerHtml,
    footerHtml: page0.footerHtml,
    pageChromes,
  };
}

function mapRow(row: Record<string, unknown>): DocumentoWord {
  return {
    id: String(row.id),
    titulo: String(row.titulo ?? "Documento sem título"),
    html: String(row.html ?? "<p><br></p>"),
    layout: normalizeWordLayout(row.layout),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export async function listarDocumentosWord(
  supabase: SupabaseClient
): Promise<DocumentoWord[]> {
  const { data, error } = await supabase
    .from("documentos_word")
    .select("id, titulo, html, layout, created_at, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => mapRow(r as Record<string, unknown>));
}

export async function obterDocumentoWord(
  supabase: SupabaseClient,
  id: string
): Promise<DocumentoWord | null> {
  const { data, error } = await supabase
    .from("documentos_word")
    .select("id, titulo, html, layout, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapRow(data as Record<string, unknown>) : null;
}

export async function criarDocumentoWord(
  supabase: SupabaseClient,
  profileId: string,
  titulo = "Documento sem título"
): Promise<DocumentoWord> {
  const { data, error } = await supabase
    .from("documentos_word")
    .insert({
      profile_id: profileId,
      titulo,
      html: "<p><br></p>",
      layout: DEFAULT_WORD_LAYOUT,
    })
    .select("id, titulo, html, layout, created_at, updated_at")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Erro ao criar documento");
  return mapRow(data as Record<string, unknown>);
}

export async function salvarDocumentoWord(
  supabase: SupabaseClient,
  id: string,
  patch: { titulo?: string; html?: string; layout?: WordDocLayout }
): Promise<void> {
  const { error } = await supabase
    .from("documentos_word")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function excluirDocumentoWord(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.from("documentos_word").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
