import {
  WORD_FONT_SIZES,
  WORD_FONT_SIZE_MAX,
  WORD_FONT_SIZE_MIN,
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
  const node: Node | null = sel.anchorNode;
  if (!node) return null;
  let el =
    node.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node.parentElement;
  const blockRe = /^(P|H1|H2|H3|H4|LI|BLOCKQUOTE)$/i;
  while (el && el !== root) {
    if (blockRe.test(el.tagName)) return el;
    if (
      el.tagName === "DIV" &&
      el !== root &&
      !el.isContentEditable &&
      el.parentElement === root
    ) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

export type WordParaIndents = {
  /** Recuo esquerdo (margin-left) em cm. */
  leftCm: number;
  /** Recuo da 1ª linha relativo ao esquerdo (text-indent) em cm. */
  firstLineCm: number;
  /** Recuo direito (margin-right) em cm. */
  rightCm: number;
};

function cssLengthToCm(value: string, fallback = 0): number {
  const v = value.trim();
  if (!v) return fallback;
  const n = Number.parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  if (v.endsWith("cm")) return n;
  if (v.endsWith("mm")) return n / 10;
  if (v.endsWith("in")) return n * 2.54;
  if (v.endsWith("pt")) return n * 0.0352778;
  if (v.endsWith("px")) return n / 37.795;
  return fallback;
}

export function readWordParaIndents(root: HTMLElement): WordParaIndents {
  const block = currentBlock(root);
  if (!block) return { leftCm: 0, firstLineCm: 0, rightCm: 0 };
  return {
    leftCm: cssLengthToCm(block.style.marginLeft || "0"),
    firstLineCm: cssLengthToCm(block.style.textIndent || "0"),
    rightCm: cssLengthToCm(block.style.marginRight || "0"),
  };
}

export function applyWordParaIndents(
  root: HTMLElement,
  indents: WordParaIndents
): boolean {
  let block = currentBlock(root);
  if (!block) {
    // Garante um parágrafo para aplicar recuo
    root.focus({ preventScroll: true });
    document.execCommand("formatBlock", false, "P");
    block = currentBlock(root);
  }
  if (!block) return false;
  const left = Math.max(0, Math.round(indents.leftCm * 100) / 100);
  const first = Math.round(indents.firstLineCm * 100) / 100;
  const right = Math.max(0, Math.round(indents.rightCm * 100) / 100);
  block.style.marginLeft = left ? `${left}cm` : "";
  block.style.textIndent = first ? `${first}cm` : "";
  block.style.marginRight = right ? `${right}cm` : "";
  return true;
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
  const sel = window.getSelection();
  const hasText =
    !!sel &&
    sel.rangeCount > 0 &&
    !sel.isCollapsed &&
    (sel.toString()?.length ?? 0) > 0;

  // Com seleção parcial (mesma linha / estilos mistos), aplica via span
  // para o novo estilo sobrescrever o que já existe no trecho.
  if (hasText && command === "foreColor" && value) {
    applyInlineTextStyle({ color: value });
    return;
  }
  if (hasText && command === "fontName" && value) {
    applyInlineTextStyle({ fontFamily: `"${value}", sans-serif` });
    return;
  }

  try {
    if (
      command === "fontName" ||
      command === "foreColor" ||
      command === "hiliteColor" ||
      command === "backColor"
    ) {
      document.execCommand("styleWithCSS", false, "true");
    }
  } catch {
    /* ignore */
  }
  document.execCommand(command, false, value);
}

export function applyFontSizePx(px: number, root?: ParentNode) {
  const size = Math.min(
    WORD_FONT_SIZE_MAX,
    Math.max(WORD_FONT_SIZE_MIN, Math.round(px))
  );
  const sel = window.getSelection();
  const collapsed = !sel || sel.rangeCount === 0 || sel.isCollapsed;

  try {
    document.execCommand("styleWithCSS", false, "true");
  } catch {
    /* ignore */
  }

  // Cursor sem seleção: prepara estilo para o próximo texto digitado.
  if (collapsed && sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    const span = document.createElement("span");
    span.style.fontSize = `${size}px`;
    span.appendChild(document.createTextNode("\u200b"));
    range.insertNode(span);
    const next = document.createRange();
    next.setStart(span.firstChild!, 1);
    next.collapse(true);
    sel.removeAllRanges();
    sel.addRange(next);
    return;
  }

  // Seleção com texto: wrap com span (respeita trechos já estilizados na linha).
  if (!collapsed) {
    applyInlineTextStyle({ fontSize: `${size}px` });
    return;
  }

  const scope = root ?? document;
  const preexisting = new Set(
    Array.from(scope.querySelectorAll('font[size="7"]'))
  );
  document.execCommand("fontSize", false, "7");
  scope.querySelectorAll('font[size="7"]').forEach((font) => {
    if (preexisting.has(font)) return;
    const span = document.createElement("span");
    span.style.fontSize = `${size}px`;
    span.innerHTML = font.innerHTML;
    font.parentNode?.replaceChild(span, font);
  });
}

export function nextFontSize(current: number, dir: 1 | -1): number {
  const sizes = WORD_FONT_SIZES as readonly number[];
  if (dir > 0) {
    const next = sizes.find((s) => s > current);
    if (next != null) return next;
    return Math.min(WORD_FONT_SIZE_MAX, current + 2);
  }
  const prev = [...sizes].reverse().find((s) => s < current);
  if (prev != null) return prev;
  return Math.max(WORD_FONT_SIZE_MIN, current - 2);
}

export type WordTextCase =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "toggle";

/** Altera maiúsculas/minúsculas do texto selecionado. */
export function applyWordTextCase(mode: WordTextCase) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
  const text = sel.toString();
  if (!text) return;
  let next = text;
  if (mode === "upper") next = text.toLocaleUpperCase("pt-BR");
  else if (mode === "lower") next = text.toLocaleLowerCase("pt-BR");
  else if (mode === "title") {
    next = text
      .toLocaleLowerCase("pt-BR")
      .replace(/(^|[\s([{])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase("pt-BR"));
  } else if (mode === "sentence") {
    next = text.toLocaleLowerCase("pt-BR").replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) =>
      m.toLocaleUpperCase("pt-BR")
    );
  } else if (mode === "toggle") {
    next = [...text]
      .map((ch) => {
        const up = ch.toLocaleUpperCase("pt-BR");
        const lo = ch.toLocaleLowerCase("pt-BR");
        if (ch === up && ch !== lo) return lo;
        if (ch === lo && ch !== up) return up;
        return ch;
      })
      .join("");
  }
  document.execCommand("insertText", false, next);
}

export type WordCopiedFormat = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  fontSize: number;
  fontFamily: string;
  color: string;
  highlight: string | null;
};

export function captureWordSelectionFormat(): WordCopiedFormat | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const node = sel.anchorNode;
  const el =
    node?.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node?.parentElement;
  if (!el) return null;
  const cs = getComputedStyle(el);
  const bg = cs.backgroundColor;
  const highlight =
    bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent" ? bg : null;
  return {
    bold: cs.fontWeight === "bold" || Number(cs.fontWeight) >= 600,
    italic: cs.fontStyle === "italic",
    underline: cs.textDecorationLine.includes("underline"),
    strike: cs.textDecorationLine.includes("line-through"),
    fontSize: Math.round(parseFloat(cs.fontSize)) || 12,
    fontFamily: (cs.fontFamily.split(",")[0] ?? "Calibri").replace(/["']/g, ""),
    color: cssColorToHex(cs.color) || "#222222",
    highlight,
  };
}

export function applyWordCopiedFormat(fmt: WordCopiedFormat) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
  exec("fontName", fmt.fontFamily);
  applyFontSizePx(fmt.fontSize);
  if (fmt.bold !== cmdState("bold")) exec("bold");
  if (fmt.italic !== cmdState("italic")) exec("italic");
  if (fmt.underline !== cmdState("underline")) exec("underline");
  if (fmt.strike !== cmdState("strikeThrough")) exec("strikeThrough");
  exec("foreColor", fmt.color);
  if (fmt.highlight) applyWordHighlight(fmt.highlight);
}

/**
 * Fundo só no trecho selecionado (caractere a caractere).
 * Adapta-se ao tamanho da fonte (padding em em) e cobre o glifo inteiro.
 */
export function applyWordHighlight(color: string | null) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);

  if (!color || color === "transparent") {
    clearBackgroundInRange(range);
    return;
  }

  if (range.collapsed) {
    const span = document.createElement("span");
    paintWordShading(span, color);
    span.appendChild(document.createTextNode("\u200b"));
    range.insertNode(span);
    const next = document.createRange();
    next.setStart(span.firstChild!, 1);
    next.collapse(true);
    sel.removeAllRanges();
    sel.addRange(next);
    return;
  }

  applyInlineTextStyle({ backgroundColor: color });
}

/** Estilo visual do sombreamento: cresce/encolhe com a fonte e cobre o texto. */
export function paintWordShading(el: HTMLElement, color: string) {
  el.classList.add("word-shading");
  el.style.backgroundColor = color;
  el.style.setProperty("-webkit-box-decoration-break", "clone");
  el.style.boxDecorationBreak = "clone";
  // em → acompanha font-size; cobre ascendentes/descendentes (g, j, y…)
  el.style.padding = "0.18em 0.1em";
  el.style.margin = "0";
  el.style.borderRadius = "0";
  el.style.lineHeight = "inherit";
  el.style.verticalAlign = "baseline";
  el.style.display = "inline";
}

function clearWordShadingStyles(el: HTMLElement) {
  el.classList.remove("word-shading");
  if (el.style.backgroundColor) el.style.backgroundColor = "";
  if (el.hasAttribute("bgcolor")) el.removeAttribute("bgcolor");
  el.style.removeProperty("padding");
  el.style.removeProperty("-webkit-box-decoration-break");
  el.style.removeProperty("box-decoration-break");
}

function clearBackgroundInRange(range: Range) {
  const sel = window.getSelection();
  const clearEl = (el: HTMLElement) => clearWordShadingStyles(el);

  if (range.collapsed) {
    const el =
      range.startContainer.nodeType === Node.ELEMENT_NODE
        ? (range.startContainer as HTMLElement)
        : range.startContainer.parentElement;
    let cur: HTMLElement | null = el;
    while (cur && !cur.isContentEditable) {
      clearEl(cur);
      if (cur.matches("p,h1,h2,h3,li,td,th,div")) break;
      cur = cur.parentElement;
    }
    try {
      document.execCommand("styleWithCSS", false, "true");
      document.execCommand("hiliteColor", false, "transparent");
    } catch {
      /* ignore */
    }
    return;
  }

  const ancestor = range.commonAncestorContainer;
  const rootEl =
    ancestor.nodeType === Node.ELEMENT_NODE
      ? (ancestor as HTMLElement)
      : ancestor.parentElement;
  if (rootEl) {
    clearEl(rootEl);
    rootEl.querySelectorAll<HTMLElement>("*").forEach((el) => {
      try {
        if (sel?.containsNode(el, true)) clearEl(el);
      } catch {
        /* containsNode pode falhar em alguns nós */
      }
    });
  }

  try {
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand("hiliteColor", false, "transparent");
  } catch {
    /* ignore */
  }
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

/** Formatação padrão da faixa (fora do editor / sem foco). */
export function defaultWordSelectionFormat(
  bodyFont = "Calibri"
): WordSelectionFormat {
  return {
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    subscript: false,
    superscript: false,
    align: "left",
    fontSize: 12,
    fontFamily: bodyFont || "Calibri",
    color: "#000000",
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

/** Lista numerada com estilo (decimal, letras, romanos). */
export function applyNumberedListStyle(style: string) {
  const inOl = Boolean(closestFormatTarget()?.closest("ol"));
  if (!inOl) document.execCommand("insertOrderedList");
  const li = closestFormatTarget()?.closest("li");
  const ol = li?.closest("ol") as HTMLElement | null;
  if (ol) ol.style.listStyleType = style;
}

/** Lista multinível simples: numera e aumenta o recuo. */
export function applyMultilevelList() {
  applyNumberedListStyle("decimal");
  document.execCommand("indent");
}

const INDENT_STEP_CM = 0.75;

/** Aumenta/diminui o recuo do parágrafo (ou usa indent/outdent em lista). */
export function adjustWordIndent(root: HTMLElement, dir: 1 | -1): boolean {
  const target = closestFormatTarget();
  if (target?.closest("li")) {
    document.execCommand(dir > 0 ? "indent" : "outdent");
    return true;
  }
  const cur = readWordParaIndents(root);
  const nextLeft = Math.max(0, Math.round((cur.leftCm + dir * INDENT_STEP_CM) * 100) / 100);
  return applyWordParaIndents(root, { ...cur, leftCm: nextLeft });
}

/**
 * Sombreamento do trecho selecionado (não do parágrafo inteiro).
 * Uma letra selecionada → fundo só nessa letra.
 */
export function applyParagraphShading(color: string | null) {
  // Remove sombreamento legado aplicado no bloco inteiro.
  const block = closestFormatTarget()?.closest(
    "p,h1,h2,h3,li,div"
  ) as HTMLElement | null;
  if (block?.style.backgroundColor) block.style.backgroundColor = "";
  applyWordHighlight(color);
}

/** Ordena alfabéticamente os parágrafos selecionados (ou itens de lista). */
export function sortWordBlocks(root: HTMLElement): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const range = sel.getRangeAt(0);
  const li = closestFormatTarget()?.closest("li");
  const list = li?.closest("ul,ol");
  if (list && root.contains(list)) {
    const items = Array.from(list.children).filter(
      (c) => c.tagName === "LI"
    ) as HTMLElement[];
    if (items.length < 2) return false;
    const sorted = items
      .slice()
      .sort((a, b) =>
        (a.textContent ?? "").localeCompare(b.textContent ?? "", "pt", {
          sensitivity: "base",
        })
      );
    sorted.forEach((item) => list.appendChild(item));
    return true;
  }

  const blocks = Array.from(
    root.querySelectorAll("p,h1,h2,h3")
  ) as HTMLElement[];
  const inRange = blocks.filter((b) => {
    if (!root.contains(b)) return false;
    if (range.collapsed) {
      const n = range.startContainer;
      return n === b || b.contains(n);
    }
    try {
      return range.intersectsNode(b);
    } catch {
      return false;
    }
  });
  const target = inRange.length >= 2 ? inRange : blocks.slice(0, Math.min(blocks.length, 8));
  if (target.length < 2) return false;
  const parent = target[0]!.parentElement;
  if (!parent || target.some((b) => b.parentElement !== parent)) return false;
  const sorted = target
    .slice()
    .sort((a, b) =>
      (a.textContent ?? "").localeCompare(b.textContent ?? "", "pt", {
        sensitivity: "base",
      })
    );
  const anchor = target[target.length - 1]!.nextSibling;
  sorted.forEach((b) => parent.insertBefore(b, anchor));
  return true;
}

/** Alterna marcas de formatação (¶) no editor. */
export function toggleWordShowMarks(roots: HTMLElement[]): boolean {
  const on = !roots.some((r) => r.classList.contains("word-show-marks"));
  roots.forEach((r) => {
    r.classList.toggle("word-show-marks", on);
  });
  return on;
}

export function applyInlineTextStyle(css: Record<string, string>) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  const isShading = Boolean(css.backgroundColor);

  // Cursor sem seleção: prepara estilo para o próximo texto digitado na mesma linha.
  if (range.collapsed) {
    const span = document.createElement("span");
    if (isShading && css.backgroundColor) {
      paintWordShading(span, css.backgroundColor);
    } else {
      applyCssRecord(span, css);
    }
    span.appendChild(document.createTextNode("\u200b"));
    range.insertNode(span);
    const next = document.createRange();
    next.setStart(span.firstChild!, 1);
    next.collapse(true);
    sel.removeAllRanges();
    sel.addRange(next);
    return;
  }

  const span = document.createElement("span");
  if (isShading && css.backgroundColor) {
    paintWordShading(span, css.backgroundColor);
  } else {
    applyCssRecord(span, css);
  }

  // Sempre extract+insert: funciona com seleção parcial sobre spans já estilizados.
  let contents: DocumentFragment;
  try {
    contents = range.extractContents();
  } catch {
    try {
      range.surroundContents(span);
      const next = document.createRange();
      next.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(next);
      return;
    } catch {
      return;
    }
  }

  // Remove propriedades conflitantes nos descendentes para o novo estilo prevalecer.
  stripConflictingInlineStyles(contents, css);
  span.appendChild(contents);
  range.insertNode(span);

  // Une nós de texto vizinhos e limpa spans vazios gerados pelo split.
  span.normalize();
  const parent = span.parentElement;
  parent?.normalize();

  const next = document.createRange();
  next.selectNodeContents(span);
  sel.removeAllRanges();
  sel.addRange(next);
}

/** Limpa nos filhos as mesmas props que estamos aplicando no wrapper. */
function stripConflictingInlineStyles(
  root: DocumentFragment | HTMLElement,
  css: Record<string, string>
) {
  const clearOn = (el: HTMLElement) => {
    if (css.backgroundColor != null) {
      clearWordShadingStyles(el);
    }
    if (css.color != null) {
      el.style.color = "";
      if (el.tagName === "FONT" && el.hasAttribute("color")) {
        el.removeAttribute("color");
      }
    }
    if (css.fontSize != null) {
      el.style.fontSize = "";
      if (el.tagName === "FONT" && el.hasAttribute("size")) {
        el.removeAttribute("size");
      }
    }
    if (css.fontFamily != null) {
      el.style.fontFamily = "";
      if (el.tagName === "FONT" && el.hasAttribute("face")) {
        el.removeAttribute("face");
      }
    }
    if (css.fontWeight != null) el.style.fontWeight = "";
    if (css.fontStyle != null) el.style.fontStyle = "";
    if (css.textDecoration != null || css.textDecorationLine != null) {
      el.style.textDecoration = "";
      el.style.textDecorationLine = "";
      el.style.textDecorationStyle = "";
    }
  };

  const walk = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      clearOn(node as HTMLElement);
      Array.from(node.childNodes).forEach(walk);
    }
  };
  Array.from(root.childNodes).forEach(walk);
}

export type WordImgWrap =
  | "inline"
  | "left"
  | "right"
  | "justa"
  | "justa-right"
  | "through"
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

export type WordObjAnchor = "text" | "page";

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

function clearFreePlacement(el: HTMLElement) {
  el.style.left = "";
  el.style.top = "";
  el.style.transform = "";
  el.style.pointerEvents = "";
}

export function isWordImageFree(wrap: string | undefined): boolean {
  return wrap === "front" || wrap === "behind";
}

/** Quebra de texto / disposição (imagem, forma, caixa). */
export function applyWordObjectWrap(el: HTMLElement, wrap: WordImgWrap) {
  const wasFree = isWordImageFree(el.dataset.wrap);
  el.dataset.wrap = wrap;
  const free = isWordImageFree(wrap);

  if (!free) {
    clearFreePlacement(el);
    el.style.position = "relative";
    if (el.dataset.fixAnchor !== "page") {
      el.dataset.formAnchor = "text";
    }
  }

  el.style.float = "none";
  el.style.clear = "none";
  el.style.display = el.classList.contains("word-textbox")
    ? "inline-block"
    : "inline";
  el.style.shapeOutside = "none";
  el.style.verticalAlign = "middle";

  if (wrap === "inline") {
    el.style.margin = el instanceof HTMLImageElement ? "4px 6px 4px 0" : "6px 8px";
  } else if (wrap === "left") {
    el.style.float = "left";
    el.style.margin = "4px 12px 8px 0";
  } else if (wrap === "right") {
    el.style.float = "right";
    el.style.margin = "4px 0 8px 12px";
  } else if (wrap === "justa" || wrap === "through") {
    el.style.float = "left";
    el.style.margin = "2px 6px 2px 0";
    el.style.shapeOutside = wrap === "through" ? "content-box" : "margin-box";
  } else if (wrap === "justa-right") {
    el.style.float = "right";
    el.style.margin = "2px 0 2px 6px";
    el.style.shapeOutside = "margin-box";
  } else if (wrap === "top") {
    el.style.display = "block";
    el.style.clear = "both";
    el.style.margin = "8px auto";
  } else if (wrap === "front" || wrap === "behind") {
    const root = el.closest("[contenteditable]") as HTMLElement | null;
    if (root) {
      const rootBox = root.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (!wasFree || !el.style.left) {
        el.style.left = `${Math.max(0, box.left - rootBox.left)}px`;
        el.style.top = `${Math.max(0, box.top - rootBox.top)}px`;
      }
    }
    el.style.position = "absolute";
    el.style.margin = "0";
    el.style.zIndex = wrap === "behind" ? "0" : "5";
    if (el instanceof HTMLImageElement) el.style.maxWidth = "100%";
  }
}

export function applyWordImageWrap(img: HTMLImageElement, wrap: WordImgWrap) {
  applyWordObjectWrap(img, wrap);
}

export function applyWordObjAnchor(el: HTMLElement, anchor: WordObjAnchor) {
  el.dataset.formAnchor = anchor;
  if (anchor === "page") {
    const wrap = (el.dataset.wrap as WordImgWrap) || "inline";
    if (!isWordImageFree(wrap)) {
      applyWordObjectWrap(el, "front");
    }
    el.dataset.formAnchor = "page";
  } else if (!isWordImageFree(el.dataset.wrap)) {
    el.style.position = "relative";
  }
}

export function readWordObjWrap(el: HTMLElement): WordImgWrap {
  const w = el.dataset.wrap as WordImgWrap | undefined;
  if (
    w === "inline" ||
    w === "left" ||
    w === "right" ||
    w === "justa" ||
    w === "justa-right" ||
    w === "through" ||
    w === "top" ||
    w === "front" ||
    w === "behind"
  ) {
    return w;
  }
  return "inline";
}

export function readWordObjAnchor(el: HTMLElement): WordObjAnchor {
  return el.dataset.formAnchor === "page" ? "page" : "text";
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

/** Objeto selecionável no Word Online (imagem, forma, caixa de texto). */
export function findWordObject(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  if (target instanceof HTMLImageElement) {
    return target.closest("[contenteditable]") ? target : null;
  }
  const fromImg = target.closest("img");
  if (fromImg instanceof HTMLImageElement) {
    return fromImg.closest("[contenteditable]") ? fromImg : null;
  }
  const box = target.closest(".word-shape, .word-textbox");
  return box instanceof HTMLElement ? box : null;
}

export function isWordShapeObject(el: HTMLElement): boolean {
  return (
    el.classList.contains("word-shape") || el.classList.contains("word-textbox")
  );
}

export function ensureWordObjectFree(
  root: HTMLElement,
  el: HTMLElement
): void {
  if (el.style.position === "absolute") return;
  const rb = root.getBoundingClientRect();
  const ib = el.getBoundingClientRect();
  el.style.position = "absolute";
  el.style.left = `${Math.max(0, ib.left - rb.left)}px`;
  el.style.top = `${Math.max(0, ib.top - rb.top)}px`;
  el.style.margin = "0";
  el.style.zIndex = el.style.zIndex || "6";
  if (el instanceof HTMLImageElement) {
    el.dataset.wrap = el.dataset.wrap === "behind" ? "behind" : "front";
  } else {
    el.dataset.wrap = "front";
  }
}

export function applyWordObjectOffset(
  root: HTMLElement,
  el: HTMLElement,
  left: number,
  top: number
) {
  const maxX = Math.max(0, root.clientWidth - Math.max(24, el.offsetWidth));
  const maxY = Math.max(
    0,
    root.scrollHeight - Math.max(24, el.offsetHeight)
  );
  el.style.position = "absolute";
  el.style.left = `${Math.min(maxX, Math.max(0, left))}px`;
  el.style.top = `${Math.min(maxY, Math.max(0, top))}px`;
  el.style.margin = "0";
}

export function applyWordObjectSize(
  el: HTMLElement,
  widthPx: number,
  heightPx: number
) {
  const w = Math.max(24, Math.round(widthPx));
  const h = Math.max(16, Math.round(heightPx));
  if (el instanceof HTMLImageElement) {
    el.style.width = `${w}px`;
    el.style.height = "auto";
    el.style.maxWidth = "100%";
    return;
  }
  el.style.width = `${w}px`;
  el.style.height = `${h}px`;
  el.style.boxSizing = "border-box";
  const svg = el.querySelector("svg");
  if (svg) {
    svg.setAttribute("width", String(w));
    svg.setAttribute("height", String(h));
    svg.style.width = "100%";
    svg.style.height = "100%";
    svg.style.display = "block";
  }
}

export function readWordObjectSize(el: HTMLElement): { w: number; h: number } {
  const r = el.getBoundingClientRect();
  return {
    w: Math.max(1, Math.round(r.width)),
    h: Math.max(1, Math.round(r.height)),
  };
}

/** Remove imagem, forma ou caixa selecionada do documento. */
export function removeWordObject(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  const parent = el.parentNode;
  el.remove();
  if (parent instanceof HTMLElement) parent.normalize();
  return true;
}

export function applyWordShapeFill(el: HTMLElement, color: string) {
  el.dataset.fill = color;
  if (el.classList.contains("word-textbox")) {
    el.style.background = color === "transparent" ? "transparent" : color;
    return;
  }
  const fill = color === "transparent" ? "none" : color;
  el.querySelectorAll("svg [fill]").forEach((node) => {
    const cur = node.getAttribute("fill");
    if (cur && cur !== "none") node.setAttribute("fill", fill);
  });
}

export function applyWordShapeOutline(
  el: HTMLElement,
  color: string,
  width = 1.6
) {
  el.dataset.stroke = color;
  if (el.classList.contains("word-textbox")) {
    if (color === "transparent" || width <= 0) {
      el.style.border = "none";
      return;
    }
    el.style.borderColor = color;
    el.style.borderWidth = `${width}px`;
    el.style.borderStyle = "solid";
    return;
  }
  const stroke = color === "transparent" ? "none" : color;
  el.querySelectorAll("svg [stroke]").forEach((node) => {
    node.setAttribute("stroke", stroke);
    if (width > 0 && stroke !== "none") {
      node.setAttribute("stroke-width", String(width));
    }
  });
}

export function applyWordObjectLayer(el: HTMLElement, dir: 1 | -1) {
  if (!el.style.position || el.style.position === "static") {
    el.style.position = "relative";
  }
  const cur = Number.parseInt(el.style.zIndex || "1", 10);
  const z = Number.isFinite(cur) ? cur : 1;
  el.style.zIndex = String(Math.max(-2, Math.min(20, z + dir)));
}

export type WordObjPositionId =
  | "tl"
  | "tc"
  | "tr"
  | "ml"
  | "mc"
  | "mr"
  | "bl"
  | "bc"
  | "br";

/** Posição livre na página (como Layout → Posição no Word). */
export function applyWordObjectPosition(
  root: HTMLElement,
  el: HTMLElement,
  pos: WordObjPositionId
) {
  applyWordObjectWrap(el, "front");
  el.dataset.formAnchor = "page";
  const pad = 8;
  const rw = Math.max(1, root.clientWidth);
  const rh = Math.max(1, root.clientHeight || root.scrollHeight);
  const ew = Math.max(24, el.offsetWidth || 120);
  const eh = Math.max(24, el.offsetHeight || 80);
  const xMap = { l: pad, c: (rw - ew) / 2, r: rw - ew - pad } as const;
  const yMap = { t: pad, m: (rh - eh) / 2, b: Math.max(pad, rh - eh - pad) } as const;
  const x = xMap[pos[1] as "l" | "c" | "r"] ?? pad;
  const y = yMap[pos[0] as "t" | "m" | "b"] ?? pad;
  applyWordObjectOffset(root, el, x, y);
}

export type WordObjAlignId = "left" | "center" | "right" | "top" | "middle" | "bottom";

export function applyWordObjectAlign(
  root: HTMLElement,
  el: HTMLElement,
  align: WordObjAlignId
) {
  const free = isWordImageFree(el.dataset.wrap);
  if (!free) {
    if (align === "left") applyWordObjectWrap(el, "left");
    else if (align === "right") applyWordObjectWrap(el, "right");
    else if (align === "center") {
      applyWordObjectWrap(el, "top");
      el.style.marginLeft = "auto";
      el.style.marginRight = "auto";
    }
    return;
  }
  const rw = Math.max(1, root.clientWidth);
  const rh = Math.max(1, root.clientHeight || root.scrollHeight);
  const ew = Math.max(24, el.offsetWidth || 120);
  const eh = Math.max(24, el.offsetHeight || 80);
  let left = Number.parseFloat(el.style.left || "0") || 0;
  let top = Number.parseFloat(el.style.top || "0") || 0;
  if (align === "left") left = 8;
  if (align === "center") left = (rw - ew) / 2;
  if (align === "right") left = rw - ew - 8;
  if (align === "top") top = 8;
  if (align === "middle") top = (rh - eh) / 2;
  if (align === "bottom") top = Math.max(8, rh - eh - 8);
  applyWordObjectOffset(root, el, left, top);
}

export function applyWordObjectRotate(el: HTMLElement, degrees: number) {
  const cur = Number.parseFloat(el.dataset.rotate || "0") || 0;
  let next = (cur + degrees) % 360;
  if (next < 0) next += 360;
  el.dataset.rotate = String(next);
  const base = (el.style.transform || "")
    .replace(/rotate\([^)]*\)/g, "")
    .trim();
  el.style.transform = `${base} rotate(${next}deg)`.trim();
}

export function setWordObjectRotateAbsolute(el: HTMLElement, degrees: number) {
  let next = degrees % 360;
  if (next < 0) next += 360;
  el.dataset.rotate = String(next);
  const base = (el.style.transform || "")
    .replace(/rotate\([^)]*\)/g, "")
    .trim();
  el.style.transform = `${base} rotate(${next}deg)`.trim();
}

export type WordSelectableObject = {
  el: HTMLElement;
  label: string;
  kind: "image" | "shape" | "textbox";
};

/** Lista objetos selecionáveis no documento (painel de seleção). */
export function listWordSelectableObjects(
  root: HTMLElement | null
): WordSelectableObject[] {
  if (!root) return [];
  const nodes = root.querySelectorAll<HTMLElement>(
    "img.word-doc-img, .word-shape, .word-textbox"
  );
  const out: WordSelectableObject[] = [];
  let imgN = 0;
  let shapeN = 0;
  let boxN = 0;
  nodes.forEach((el) => {
    if (el instanceof HTMLImageElement || el.classList.contains("word-doc-img")) {
      imgN += 1;
      out.push({ el, kind: "image", label: `Imagem ${imgN}` });
      return;
    }
    if (el.classList.contains("word-textbox")) {
      boxN += 1;
      out.push({ el, kind: "textbox", label: `Caixa de texto ${boxN}` });
      return;
    }
    shapeN += 1;
    const name = el.dataset.shape || "forma";
    out.push({
      el,
      kind: "shape",
      label: `Forma ${shapeN} (${name})`,
    });
  });
  return out;
}

const SHAPE_QUICK: Record<string, { fill: string; stroke: string }> = {
  none: { fill: "#deebf7", stroke: "#2b579a" },
  green: { fill: "#c6efce", stroke: "#548235" },
  black: { fill: "#f2f2f2", stroke: "#222" },
  blue: { fill: "#bdd7ee", stroke: "#2b579a" },
  orange: { fill: "#fce4d6", stroke: "#c65911" },
  solid: { fill: "#5b9bd5", stroke: "#2b579a" },
};

export type WordShapeQuickStyle = keyof typeof SHAPE_QUICK;

export function applyWordShapeQuickStyle(
  el: HTMLElement,
  style: WordShapeQuickStyle
) {
  const preset = SHAPE_QUICK[style] ?? SHAPE_QUICK.none;
  el.dataset.shapeStyle = style;
  applyWordShapeFill(el, preset.fill);
  applyWordShapeOutline(el, preset.stroke);
}

export function applyWordSubtitle() {
  exec("formatBlock", "H3");
}

export type WordGalleryStyleId =
  | "normal"
  | "no-spacing"
  | "h1"
  | "h2"
  | "title"
  | "subtitle"
  | "subtle-emphasis"
  | "emphasis"
  | "intense-emphasis"
  | "strong"
  | "quote"
  | "intense-quote"
  | "subtle-ref"
  | "intense-ref"
  | "book-title"
  | "list-paragraph";

function currentStyleBlock(root?: HTMLElement | null): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const node =
    sel.anchorNode instanceof HTMLElement
      ? sel.anchorNode
      : sel.anchorNode?.parentElement;
  const block = node?.closest("p,h1,h2,h3,div,li") as HTMLElement | null;
  if (!block) return null;
  if (root && !root.contains(block)) return null;
  return block;
}

function resetBlockChrome(block: HTMLElement) {
  block.removeAttribute("data-custom-style");
  block.removeAttribute("data-word-style");
  block.style.fontFamily = "";
  block.style.fontSize = "";
  block.style.color = "";
  block.style.fontWeight = "";
  block.style.fontStyle = "";
  block.style.textDecoration = "";
  block.style.lineHeight = "";
  block.style.margin = "";
  block.style.padding = "";
  block.style.borderTop = "";
  block.style.borderBottom = "";
  block.style.letterSpacing = "";
  block.style.textTransform = "";
  block.style.textAlign = "";
}

/** Aplica estilo da galeria (referência Word). */
export function applyWordGalleryStyle(
  id: WordGalleryStyleId,
  root?: HTMLElement | null
) {
  const sel = window.getSelection();
  const hasText =
    !!sel &&
    sel.rangeCount > 0 &&
    !sel.isCollapsed &&
    (sel.toString()?.length ?? 0) > 0;

  /** Estilos de caractere: com seleção parcial, não forçam o parágrafo inteiro. */
  const charStyles: Partial<Record<WordGalleryStyleId, Record<string, string>>> =
    {
      strong: { fontWeight: "bold" },
      emphasis: { fontStyle: "italic" },
      "subtle-emphasis": { fontStyle: "italic", color: "#5a5a5a" },
      "intense-emphasis": {
        fontStyle: "italic",
        fontWeight: "bold",
        color: "#2b579a",
      },
      "book-title": { fontWeight: "bold", fontStyle: "italic" },
      "subtle-ref": {
        fontSize: "9pt",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: "#666",
      },
      "intense-ref": {
        fontSize: "9pt",
        fontWeight: "bold",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: "#2b579a",
      },
    };

  if (hasText && charStyles[id]) {
    applyInlineTextStyle(charStyles[id]!);
    return;
  }

  const mapFormat: Partial<Record<WordGalleryStyleId, string>> = {
    normal: "P",
    "no-spacing": "P",
    h1: "H1",
    h2: "H2",
    title: "H1",
    subtitle: "H3",
    "list-paragraph": "P",
    quote: "P",
    "intense-quote": "P",
    strong: "P",
    emphasis: "P",
    "subtle-emphasis": "P",
    "intense-emphasis": "P",
    "subtle-ref": "P",
    "intense-ref": "P",
    "book-title": "P",
  };
  exec("formatBlock", mapFormat[id] ?? "P");
  const block = currentStyleBlock(root);
  if (!block) return;
  resetBlockChrome(block);
  block.dataset.wordStyle = id;

  if (id === "normal") return;
  if (id === "no-spacing") {
    block.style.lineHeight = "1";
    block.style.margin = "0";
    return;
  }
  if (id === "title") {
    block.style.fontSize = "28pt";
    block.style.fontWeight = "bold";
    block.style.color = "#000";
    return;
  }
  if (id === "subtle-emphasis") {
    block.style.fontStyle = "italic";
    block.style.color = "#5a5a5a";
    return;
  }
  if (id === "emphasis") {
    block.style.fontStyle = "italic";
    return;
  }
  if (id === "intense-emphasis") {
    block.style.fontStyle = "italic";
    block.style.fontWeight = "bold";
    block.style.color = "#2b579a";
    return;
  }
  if (id === "strong") {
    block.style.fontWeight = "bold";
    return;
  }
  if (id === "quote") {
    block.style.fontStyle = "italic";
    block.style.margin = "0.5rem 1.2rem";
    return;
  }
  if (id === "intense-quote") {
    block.style.fontStyle = "italic";
    block.style.color = "#2b579a";
    block.style.borderTop = "1px solid #2b579a";
    block.style.borderBottom = "1px solid #2b579a";
    block.style.padding = "0.45rem 0.25rem";
    block.style.margin = "0.6rem 0";
    block.style.textAlign = "center";
    return;
  }
  if (id === "subtle-ref") {
    block.style.fontSize = "9pt";
    block.style.letterSpacing = "0.06em";
    block.style.textTransform = "uppercase";
    block.style.color = "#666";
    return;
  }
  if (id === "intense-ref") {
    block.style.fontSize = "9pt";
    block.style.fontWeight = "bold";
    block.style.letterSpacing = "0.06em";
    block.style.textTransform = "uppercase";
    block.style.color = "#2b579a";
    return;
  }
  if (id === "book-title") {
    block.style.fontWeight = "bold";
    block.style.fontStyle = "italic";
    return;
  }
  if (id === "list-paragraph") {
    block.style.marginLeft = "1.25rem";
  }
}

export function clearWordBlockStyle(root?: HTMLElement | null) {
  exec("removeFormat");
  exec("formatBlock", "P");
  const block = currentStyleBlock(root);
  if (block) resetBlockChrome(block);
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
  const sel = window.getSelection();
  const hasText =
    !!sel &&
    sel.rangeCount > 0 &&
    !sel.isCollapsed &&
    (sel.toString()?.length ?? 0) > 0;

  if (hasText) {
    exec("fontName", style.fontFamily);
    applyFontSizePx(style.fontSize, root ?? undefined);
    exec("foreColor", style.color);
    if (style.bold !== cmdState("bold")) exec("bold");
    if (style.italic !== cmdState("italic")) exec("italic");
    if (style.underline !== cmdState("underline")) exec("underline");
    return;
  }

  exec("formatBlock", "P");
  const block = currentStyleBlock(root);
  if (!block) return;
  resetBlockChrome(block);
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

export type { WordShapeId, WordShapeKind } from "./word-shapes";
export { wordShapeHtml } from "./word-shapes";

/** Aplica letra capitular no parágrafo do cursor. */
export function applyWordDropCap(root: HTMLElement): boolean {
  const block = currentBlock(root);
  if (!block) return false;
  const existing = block.querySelector(".word-dropcap");
  if (existing) return true;

  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let textNode: Text | null = null;
  let ch = "";
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    const t = n.textContent ?? "";
    const m = t.match(/\S/);
    if (m && m.index != null) {
      textNode = n;
      ch = m[0];
      const before = t.slice(0, m.index);
      const after = t.slice(m.index + 1);
      const span = document.createElement("span");
      span.className = "word-dropcap";
      span.setAttribute("data-word-dropcap", "1");
      span.textContent = ch;
      span.style.cssText =
        "float:left;font-size:3.2em;line-height:0.85;font-weight:700;padding:0 0.08em 0 0;margin:0 0.06em 0 0";
      const parent = n.parentNode;
      if (!parent) return false;
      if (before) parent.insertBefore(document.createTextNode(before), n);
      parent.insertBefore(span, n);
      n.textContent = after;
      return true;
    }
  }
  void textNode;
  return false;
}

/** Remove letra capitular do parágrafo do cursor. */
export function removeWordDropCap(root: HTMLElement): boolean {
  const block = currentBlock(root);
  if (!block) return false;
  const caps = block.querySelectorAll(".word-dropcap");
  if (!caps.length) return false;
  caps.forEach((el) => {
    const text = el.textContent ?? "";
    el.replaceWith(document.createTextNode(text));
  });
  block.normalize();
  return true;
}

export type WordTableAutofit = "fixed" | "contents" | "window";

export type WordTableInsertOptions = {
  rows: number;
  cols: number;
  autofit?: WordTableAutofit;
  /** Largura fixa em cm; "auto" = Automático (Word). */
  fixedWidth?: "auto" | number;
};

/** HTML de tabela com bordas padrão Word. */
export function wordTableHtml(
  rows: number,
  cols: number,
  options?: Omit<WordTableInsertOptions, "rows" | "cols">
): string {
  const r = Math.max(1, Math.min(100, Math.round(rows)));
  const c = Math.max(1, Math.min(63, Math.round(cols)));
  const autofit: WordTableAutofit = options?.autofit ?? "window";
  const fixedWidth = options?.fixedWidth ?? "auto";

  let tableStyle =
    "border-collapse:collapse;margin:8px 0;";
  let cellExtra = "min-width:2rem;";

  if (autofit === "contents") {
    tableStyle += "width:auto;table-layout:auto;";
    cellExtra = "white-space:nowrap;";
  } else if (autofit === "window") {
    tableStyle += "width:100%;table-layout:fixed;";
  } else if (fixedWidth === "auto") {
    tableStyle += "width:100%;table-layout:fixed;";
  } else {
    const cm = Math.max(0.5, Math.min(20, fixedWidth));
    tableStyle += `width:auto;table-layout:fixed;`;
    cellExtra = `width:${cm}cm;`;
  }

  const cell = `<td style="border:1px solid #999;padding:8px;height:1.6em;${cellExtra}">&nbsp;</td>`;
  const tr = `<tr>${cell.repeat(c)}</tr>`;
  return `<table class="word-table" data-autofit="${autofit}" style="${tableStyle}">${tr.repeat(r)}</table><p><br></p>`;
}

export type WordPageNumFormat = "n" | "page-n" | "page-n-of-m";

export function formatWordPageNumber(
  format: WordPageNumFormat,
  page: number,
  total: number
): string {
  if (format === "page-n") return `Página ${page}`;
  if (format === "page-n-of-m") return `Página ${page} de ${total}`;
  return String(page);
}

export function wordPageNumberHtml(
  format: WordPageNumFormat,
  page: number,
  total: number
): string {
  const label = formatWordPageNumber(format, page, total);
  return `<span class="word-page-num" contenteditable="false" data-word-page-num="1" data-word-page-format="${format}">${label}</span>`;
}

/** Conta páginas pelo número de quebras + 1 (legado) ou folhas explícitas. */
export function countWordPages(root: HTMLElement | null): number {
  if (!root) return 1;
  return 1 + root.querySelectorAll("[data-word-break]").length;
}

/** Página do nó (1-based) conforme quebras anteriores. */
export function pageIndexForNode(root: HTMLElement, node: Node): number {
  const breaks = Array.from(root.querySelectorAll("[data-word-break]"));
  let page = 1;
  for (const br of breaks) {
    const pos = br.compareDocumentPosition(node);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) page += 1;
    else break;
  }
  return page;
}

/** Atualiza campos de número de página; números opcionais: `(body, …els, page1based, total)`. */
export function refreshWordPageNumbers(
  body: HTMLElement | null,
  ...extras: (HTMLElement | null | number)[]
) {
  const nums: number[] = [];
  const nodes: (HTMLElement | null)[] = [];
  for (const x of extras) {
    if (typeof x === "number") nums.push(x);
    else nodes.push(x);
  }
  const pageOverride = nums[0];
  const total =
    nums[1] ??
    (pageOverride !== undefined ? Math.max(pageOverride, 1) : countWordPages(body));
  const roots = [body, ...nodes].filter(Boolean) as HTMLElement[];
  for (const root of roots) {
    root.querySelectorAll("[data-word-page-num]").forEach((el) => {
      if (!(el instanceof HTMLElement)) return;
      const format = (el.dataset.wordPageFormat || "n") as WordPageNumFormat;
      const inBody = Boolean(body && body.contains(el));
      const n =
        pageOverride !== undefined
          ? pageOverride
          : inBody && body
            ? pageIndexForNode(body, el)
            : 1;
      el.textContent = formatWordPageNumber(format, n, total);
    });
  }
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
