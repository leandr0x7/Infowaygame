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

export type WordPageBorder = "none" | "box" | "shadow" | "double";
export type WordThemeId =
  | "office"
  | "facet"
  | "integral"
  | "ion"
  | "organic"
  | "retrospect";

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
  theme: WordThemeId;
  headingFont: string;
  bodyFont: string;
  headingColor: string;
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
  theme: "office",
  headingFont: "Calibri",
  bodyFont: "Calibri",
  headingColor: "#1f4e79",
  customStyles: [],
  headerEnabled: false,
  footerEnabled: false,
  headerHtml: "",
  footerHtml: "",
  pageChromes: [{ ...DEFAULT_PAGE_CHROME }],
};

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
  },
  {
    id: "facet",
    label: "Facet",
    pageColor: "#ffffff",
    pageBorder: "box",
    pageBorderColor: "#4f81bd",
    headingFont: "Trebuchet MS",
    bodyFont: "Calibri",
    headingColor: "#2b579a",
    accent: "#4f81bd",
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
  },
  {
    id: "retrospect",
    label: "Retrospecto",
    pageColor: "#ffffff",
    pageBorder: "double",
    pageBorderColor: "#222222",
    headingFont: "Times New Roman",
    bodyFont: "Times New Roman",
    headingColor: "#000000",
    accent: "#7f7f7f",
  },
];

export const WORD_BORDER_FILLS = [
  { hex: "#1b4f8a", label: "Azul" },
  { hex: "#222222", label: "Preto" },
  { hex: "#c00000", label: "Vermelho" },
  { hex: "#548235", label: "Verde" },
  { hex: "#7030a0", label: "Roxo" },
] as const;

export function wordPageBorderCss(
  style: WordPageBorder,
  color: string
): string | undefined {
  if (style === "none") return undefined;
  if (style === "double") return `4px double ${color}`;
  return `2px solid ${color}`;
}

export function wordPageBoxShadow(style: WordPageBorder): string | undefined {
  if (style === "shadow") return "4px 4px 0 rgba(0,0,0,0.28)";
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
        ? Math.min(72, Math.max(8, Math.round(fontSize)))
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
  const borders: WordPageBorder[] = ["none", "box", "shadow", "double"];
  const themes = WORD_DOC_THEMES.map((t) => t.id);
  const theme = themes.includes(o.theme as WordThemeId)
    ? (o.theme as WordThemeId)
    : "office";
  const preset = WORD_DOC_THEMES.find((t) => t.id === theme) ?? WORD_DOC_THEMES[0];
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
