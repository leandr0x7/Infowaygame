import {
  WORD_FONT_SIZES,
  cssColorToHex,
  type WordAlign,
} from "./word-types";

export interface CaretPoint {
  node: Node;
  offset: number;
}

export function caretAtPoint(x: number, y: number): CaretPoint | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (
      x: number,
      y: number
    ) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  if (typeof doc.caretPositionFromPoint === "function") {
    const pos = doc.caretPositionFromPoint(x, y);
    if (!pos?.offsetNode) return null;
    return { node: pos.offsetNode, offset: pos.offset };
  }
  const range = doc.caretRangeFromPoint?.(x, y);
  if (!range) return null;
  return { node: range.startContainer, offset: range.startOffset };
}

export function setCaretRange(start: CaretPoint, end: CaretPoint) {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  try {
    const pos = start.node.compareDocumentPosition(end.node);
    const same = start.node === end.node;
    const backwards = same
      ? start.offset > end.offset
      : Boolean(pos & Node.DOCUMENT_POSITION_PRECEDING);
    if (backwards) {
      range.setStart(end.node, end.offset);
      range.setEnd(start.node, start.offset);
    } else {
      range.setStart(start.node, start.offset);
      range.setEnd(end.node, end.offset);
    }
    sel.removeAllRanges();
    sel.addRange(range);
  } catch {
    /* pontos fora da árvore */
  }
}

function currentBlock(root: HTMLElement): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  let node: Node | null = sel.anchorNode;
  if (!node) return null;
  let el =
    node.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node.parentElement;
  while (el && el !== root && el.tagName !== "P") {
    el = el.parentElement;
  }
  if (!el || el === root) return null;
  return el;
}

export function selectCurrentBlock(root: HTMLElement) {
  const block = currentBlock(root);
  const sel = window.getSelection();
  if (!block || !sel) return;
  const range = document.createRange();
  range.selectNodeContents(block);
  sel.removeAllRanges();
  sel.addRange(range);
}

function selectionIsCollapsed(): boolean {
  const sel = window.getSelection();
  return !sel || sel.rangeCount === 0 || sel.isCollapsed;
}

export type WordFormatScope = "inline" | "block" | "insert";

export type WordRangeBookmark = {
  startPath: number[];
  startOffset: number;
  endPath: number[];
  endOffset: number;
};

function childIndex(node: Node): number {
  const parent = node.parentNode;
  if (!parent) return -1;
  return Array.prototype.indexOf.call(parent.childNodes, node);
}

function pathTo(root: Node, node: Node): number[] | null {
  const path: number[] = [];
  let cur: Node | null = node;
  while (cur && cur !== root) {
    const idx = childIndex(cur);
    if (idx < 0) return null;
    path.unshift(idx);
    cur = cur.parentNode;
  }
  return cur === root ? path : null;
}

function nodeFromPath(root: Node, path: number[]): Node | null {
  let cur: Node = root;
  for (const i of path) {
    const next = cur.childNodes[i];
    if (!next) return null;
    cur = next;
  }
  return cur;
}

export function selectionIsInEditor(root: HTMLElement): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.anchorNode) return false;
  return root.contains(sel.anchorNode);
}

export function selectionHasText(root: HTMLElement): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return false;
  if (!root.contains(range.commonAncestorContainer)) return false;
  return range.toString().length > 0;
}

export function bookmarkFromRange(
  root: HTMLElement,
  range: Range
): WordRangeBookmark | null {
  const startPath = pathTo(root, range.startContainer);
  const endPath = pathTo(root, range.endContainer);
  if (!startPath || !endPath) return null;
  return {
    startPath,
    startOffset: range.startOffset,
    endPath,
    endOffset: range.endOffset,
  };
}

export function applyBookmark(
  root: HTMLElement,
  bm: WordRangeBookmark
): boolean {
  const start = nodeFromPath(root, bm.startPath);
  const end = nodeFromPath(root, bm.endPath);
  if (!start || !end) return false;
  const maxStart =
    start.nodeType === Node.TEXT_NODE
      ? (start.textContent ?? "").length
      : start.childNodes.length;
  const maxEnd =
    end.nodeType === Node.TEXT_NODE
      ? (end.textContent ?? "").length
      : end.childNodes.length;
  const range = document.createRange();
  try {
    range.setStart(start, Math.min(bm.startOffset, maxStart));
    range.setEnd(end, Math.min(bm.endOffset, maxEnd));
  } catch {
    return false;
  }
  const sel = window.getSelection();
  if (!sel) return false;
  sel.removeAllRanges();
  sel.addRange(range);
  return true;
}

export function withFormatSelection(root: HTMLElement, run: () => void) {
  root.focus();
  if (selectionIsCollapsed()) {
    selectCurrentBlock(root);
  }
  run();
}

export function exec(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function applyFontSizePx(px: number, root?: ParentNode) {
  document.execCommand("fontSize", false, "7");
  const fonts = (root ?? document).querySelectorAll('font[size="7"]');
  fonts.forEach((font) => {
    const span = document.createElement("span");
    span.style.fontSize = `${px}px`;
    span.innerHTML = font.innerHTML;
    font.parentNode?.replaceChild(span, font);
  });
}

export function nextFontSize(current: number, dir: 1 | -1): number {
  const idx = WORD_FONT_SIZES.findIndex((s) => s >= current);
  const i = idx < 0 ? 1 : idx;
  return WORD_FONT_SIZES[i + dir] ?? WORD_FONT_SIZES[i];
}

export function readSelectionFontSize(): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 12;
  const node = sel.anchorNode;
  const el =
    node?.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node?.parentElement;
  if (!el) return 12;
  const n = parseFloat(getComputedStyle(el).fontSize);
  return Number.isFinite(n) ? Math.round(n) : 12;
}

export interface WordSelectionFormat {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  subscript: boolean;
  superscript: boolean;
  align: WordAlign;
  fontSize: number;
  fontFamily: string;
  color: string;
}

function cmdState(command: string): boolean {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

function cmdValue(command: string): string {
  try {
    return String(document.queryCommandValue(command) ?? "");
  } catch {
    return "";
  }
}

export function readSelectionFormat(): WordSelectionFormat {
  let align: WordAlign = "left";
  if (cmdState("justifyCenter")) align = "center";
  else if (cmdState("justifyRight")) align = "right";
  else if (cmdState("justifyFull")) align = "justify";

  const fontRaw = cmdValue("fontName")
    .replace(/['"]/g, "")
    .split(",")[0]
    ?.trim();

  return {
    bold: cmdState("bold"),
    italic: cmdState("italic"),
    underline: cmdState("underline"),
    strike: cmdState("strikeThrough"),
    subscript: cmdState("subscript"),
    superscript: cmdState("superscript"),
    align,
    fontSize: readSelectionFontSize(),
    fontFamily: fontRaw || "Calibri",
    color: cssColorToHex(cmdValue("foreColor")) ?? "#000000",
  };
}

export function closestFormatTarget(): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const node = sel.anchorNode;
  const el =
    node?.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node?.parentElement;
  return (el?.closest("td,th,li,p,h1,h2,h3,div") as HTMLElement | null) ?? null;
}

const SOLID = "1px solid #333";

export type WordBorderKind =
  | "bottom"
  | "top"
  | "left"
  | "right"
  | "none"
  | "all"
  | "outside"
  | "inside"
  | "inside-h"
  | "inside-v"
  | "hr";

export function applyWordBorder(kind: WordBorderKind) {
  if (kind === "hr") {
    document.execCommand("insertHorizontalRule");
    return;
  }
  const el = closestFormatTarget();
  if (!el) return;
  const table = el.closest("table");
  const cells = table
    ? (Array.from(table.querySelectorAll("td,th")) as HTMLElement[])
    : [];

  if (kind === "none") {
    el.style.border = "none";
    el.style.borderTop = "";
    el.style.borderRight = "";
    el.style.borderBottom = "";
    el.style.borderLeft = "";
    if (table) {
      table.style.border = "none";
      cells.forEach((c) => {
        c.style.border = "none";
      });
    }
    return;
  }
  if (kind === "bottom") el.style.borderBottom = SOLID;
  if (kind === "top") el.style.borderTop = SOLID;
  if (kind === "left") el.style.borderLeft = SOLID;
  if (kind === "right") el.style.borderRight = SOLID;
  if (kind === "all") {
    if (table) {
      table.style.borderCollapse = "collapse";
      cells.forEach((c) => {
        c.style.border = SOLID;
      });
    } else {
      el.style.border = SOLID;
    }
  }
  if (kind === "outside") {
    if (table) {
      table.style.borderCollapse = "collapse";
      table.style.border = SOLID;
      cells.forEach((c) => {
        c.style.border = "none";
      });
    } else {
      el.style.border = SOLID;
    }
  }
  if (kind === "inside" && table) {
    table.style.border = "none";
    table.style.borderCollapse = "collapse";
    cells.forEach((c) => {
      c.style.border = SOLID;
    });
  }
  if (kind === "inside-h" && table) {
    table.style.borderCollapse = "collapse";
    cells.forEach((c) => {
      c.style.borderLeft = "none";
      c.style.borderRight = "none";
      c.style.borderTop = SOLID;
      c.style.borderBottom = SOLID;
    });
  }
  if (kind === "inside-v" && table) {
    table.style.borderCollapse = "collapse";
    cells.forEach((c) => {
      c.style.borderTop = "none";
      c.style.borderBottom = "none";
      c.style.borderLeft = SOLID;
      c.style.borderRight = SOLID;
    });
  }
}

export function applyBulletMarker(marker: string | null) {
  const inList = Boolean(closestFormatTarget()?.closest("li"));
  if (marker == null) {
    if (inList) document.execCommand("insertUnorderedList");
    return;
  }
  if (!inList) document.execCommand("insertUnorderedList");
  const li = closestFormatTarget()?.closest("li");
  const ul = li?.closest("ul");
  if (ul) (ul as HTMLElement).style.listStyleType = `"${marker}"`;
}

export function applyInlineTextStyle(css: Record<string, string>) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return;
  const span = document.createElement("span");
  applyCssRecord(span, css);
  try {
    range.surroundContents(span);
  } catch {
    span.appendChild(range.extractContents());
    range.insertNode(span);
    const next = document.createRange();
    next.selectNodeContents(span);
    sel.removeAllRanges();
    sel.addRange(next);
  }
}

export type WordImgWrap =
  | "inline"
  | "left"
  | "right"
  | "justa"
  | "justa-right"
  | "top"
  | "front"
  | "behind";
export type WordImgQuickStyle =
  | "none"
  | "borda"
  | "azul"
  | "sombra"
  | "arredondado"
  | "pb";

export function imageWidthPct(img: HTMLImageElement): number {
  const w = img.style.width.trim();
  if (w.endsWith("%")) {
    const n = Number.parseFloat(w);
    if (Number.isFinite(n)) return Math.min(100, Math.max(10, Math.round(n)));
  }
  const parent =
    img.parentElement?.clientWidth ||
    img.closest("[contenteditable]")?.clientWidth ||
    0;
  if (parent > 0 && img.offsetWidth > 0) {
    return Math.min(100, Math.max(10, Math.round((img.offsetWidth / parent) * 100)));
  }
  return 50;
}

export function applyWordImageWidth(img: HTMLImageElement, pct: number) {
  const n = Math.min(100, Math.max(10, Math.round(pct)));
  img.style.width = `${n}%`;
  img.style.maxWidth = "100%";
  img.style.height = "auto";
}

function clearFreePlacement(img: HTMLImageElement) {
  img.style.left = "";
  img.style.top = "";
  img.style.transform = "";
  img.style.pointerEvents = "";
}

export function isWordImageFree(wrap: string | undefined): boolean {
  return wrap === "front" || wrap === "behind";
}

export function applyWordImageWrap(img: HTMLImageElement, wrap: WordImgWrap) {
  const wasFree = isWordImageFree(img.dataset.wrap);
  img.dataset.wrap = wrap;
  const free = isWordImageFree(wrap);

  if (!free) {
    clearFreePlacement(img);
    img.style.position = "relative";
  }

  img.style.float = "none";
  img.style.clear = "none";
  img.style.display = "inline";
  img.style.shapeOutside = "none";
  img.style.verticalAlign = "middle";

  if (wrap === "left") {
    img.style.float = "left";
    img.style.margin = "4px 12px 8px 0";
  } else if (wrap === "right") {
    img.style.float = "right";
    img.style.margin = "4px 0 8px 12px";
  } else if (wrap === "justa") {
    img.style.float = "left";
    img.style.margin = "2px 6px 2px 0";
    img.style.shapeOutside = "margin-box";
  } else if (wrap === "justa-right") {
    img.style.float = "right";
    img.style.margin = "2px 0 2px 6px";
    img.style.shapeOutside = "margin-box";
  } else if (wrap === "top") {
    img.style.display = "block";
    img.style.clear = "both";
    img.style.margin = "8px auto";
  } else if (wrap === "front" || wrap === "behind") {
    const root = img.closest("[contenteditable]") as HTMLElement | null;
    if (root) {
      const rootBox = root.getBoundingClientRect();
      const box = img.getBoundingClientRect();
      if (!wasFree || !img.style.left) {
        img.style.left = `${Math.max(0, box.left - rootBox.left)}px`;
        img.style.top = `${Math.max(0, box.top - rootBox.top)}px`;
      }
    }
    img.style.position = "absolute";
    img.style.margin = "0";
    img.style.zIndex = wrap === "behind" ? "0" : "5";
    img.style.maxWidth = "100%";
  } else {
    img.style.margin = "4px 6px 4px 0";
  }
}

/** Move a imagem no fluxo do texto até o ponto (x,y). */
export function moveWordImageToPoint(
  root: HTMLElement,
  img: HTMLImageElement,
  clientX: number,
  clientY: number
): boolean {
  const caret = caretAtPoint(clientX, clientY);
  if (!caret || !root.contains(caret.node)) return false;
  if (img === caret.node || img.contains(caret.node)) return false;

  const range = document.createRange();
  try {
    range.setStart(caret.node, caret.offset);
    range.collapse(true);
  } catch {
    return false;
  }

  const marker = document.createElement("span");
  marker.setAttribute("data-img-drop", "1");
  try {
    range.insertNode(marker);
  } catch {
    return false;
  }
  if (!root.contains(marker)) {
    marker.remove();
    return false;
  }
  marker.parentNode?.insertBefore(img, marker);
  marker.remove();
  return true;
}

export function applyWordImageFreeOffset(
  root: HTMLElement,
  img: HTMLImageElement,
  left: number,
  top: number
) {
  const maxX = Math.max(0, root.clientWidth - img.offsetWidth);
  const maxY = Math.max(0, root.clientHeight - Math.min(img.offsetHeight, 80));
  img.style.position = "absolute";
  img.style.left = `${Math.min(maxX, Math.max(0, left))}px`;
  img.style.top = `${Math.min(Math.max(0, top), Math.max(maxY, root.scrollHeight - img.offsetHeight))}px`;
  img.style.margin = "0";
}

export function applyWordImageLayer(img: HTMLImageElement, dir: 1 | -1) {
  if (!img.style.position || img.style.position === "static") {
    img.style.position = "relative";
  }
  const cur = Number.parseInt(img.style.zIndex || "1", 10);
  const z = Number.isFinite(cur) ? cur : 1;
  img.style.zIndex = String(Math.max(-2, Math.min(20, z + dir)));
}

export function applyWordImageQuickStyle(
  img: HTMLImageElement,
  style: WordImgQuickStyle
) {
  img.dataset.picStyle = style;
  img.style.border = "none";
  img.style.borderRadius = "0";
  img.style.boxShadow = "none";
  img.style.filter = "none";
  if (style === "borda") img.style.border = "1px solid #222";
  if (style === "azul") img.style.border = "4px solid #2b579a";
  if (style === "sombra") img.style.boxShadow = "4px 4px 12px rgba(0,0,0,0.35)";
  if (style === "arredondado") {
    img.style.borderRadius = "14px";
    img.style.boxShadow = "0 2px 8px rgba(0,0,0,0.22)";
  }
  if (style === "pb") img.style.filter = "grayscale(1)";
}

export function applyWordSubtitle() {
  exec("formatBlock", "H3");
}

export function applyWordCustomStyle(
  style: {
    id: string;
    fontFamily: string;
    fontSize: number;
    color: string;
    bold: boolean;
    italic: boolean;
    underline: boolean;
  },
  root?: HTMLElement | null
) {
  exec("formatBlock", "P");
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const node =
    sel.anchorNode instanceof HTMLElement
      ? sel.anchorNode
      : sel.anchorNode?.parentElement;
  const block = node?.closest("p,h1,h2,h3,div,li") as HTMLElement | null;
  if (!block || (root && !root.contains(block))) return;
  block.dataset.customStyle = style.id;
  block.style.fontFamily = style.fontFamily;
  block.style.fontSize = `${style.fontSize}pt`;
  block.style.color = style.color;
  block.style.fontWeight = style.bold ? "bold" : "normal";
  block.style.fontStyle = style.italic ? "italic" : "normal";
  block.style.textDecoration = style.underline ? "underline" : "none";
}

function slugifyHeading(text: string, index: number): string {
  const base = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `sec-${base || "titulo"}-${index}`;
}

/** Gera HTML do sumário a partir de h1–h3 do documento. */
export function buildWordTocHtml(root: HTMLElement): string | null {
  const headings = Array.from(
    root.querySelectorAll("h1, h2, h3")
  ) as HTMLElement[];
  const usable = headings.filter((h) => {
    if (h.closest("[data-word-toc]")) return false;
    return (h.textContent ?? "").trim().length > 0;
  });
  if (usable.length === 0) return null;

  const lines: string[] = [
    `<nav class="word-toc" data-word-toc="1" contenteditable="false">`,
    `<p class="word-toc-title"><strong>Sumário</strong></p>`,
  ];
  usable.forEach((h, i) => {
    const text = (h.textContent ?? "").trim();
    const id = h.id || slugifyHeading(text, i + 1);
    h.id = id;
    const tag = h.tagName.toLowerCase();
    const pad =
      tag === "h1" ? "0" : tag === "h2" ? "1.1rem" : "2rem";
    lines.push(
      `<p class="word-toc-item word-toc-${tag}" style="margin:0.15rem 0 0.15rem ${pad}"><a href="#${id}">${text.replace(/</g, "&lt;")}</a></p>`
    );
  });
  lines.push(`</nav><p><br></p>`);
  return lines.join("");
}

/** Insere ou atualiza o sumário no início do editor. */
export function insertOrUpdateWordToc(root: HTMLElement): boolean {
  const html = buildWordTocHtml(root);
  if (!html) return false;
  const existing = root.querySelector("[data-word-toc]");
  if (existing) {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    const next = wrap.firstElementChild;
    if (next) existing.replaceWith(next);
    return true;
  }
  root.focus({ preventScroll: true });
  const sel = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(root);
  range.collapse(true);
  sel?.removeAllRanges();
  sel?.addRange(range);
  document.execCommand("insertHTML", false, html);
  return true;
}

function applyCssRecord(el: HTMLElement, css: Record<string, string>) {
  for (const [key, value] of Object.entries(css)) {
    if (key === "WebkitTextStroke" || key === "webkitTextStroke") {
      el.style.setProperty("-webkit-text-stroke", value);
      continue;
    }
    const cssKey = key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    el.style.setProperty(cssKey, value);
  }
}
