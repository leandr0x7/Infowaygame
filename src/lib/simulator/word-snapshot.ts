import {
  colorsClose,
  cssColorToHex,
  normalizeWordText,
  type WordAlign,
  type WordMustContain,
  type WordPageStyle,
  type WordVictory,
} from "./word-types";

export interface WordBlockSnapshot {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: WordAlign;
  fontSize: number;
  fontFamily: string;
  color: string;
}

export interface WordDocSnapshot {
  paragraphs: WordBlockSnapshot[];
  header: string;
  footer: string;
  page: WordPageStyle;
}

function readAlign(style: CSSStyleDeclaration): WordAlign {
  const a = style.textAlign;
  if (a === "center") return "center";
  if (a === "right" || a === "end") return "right";
  if (a === "justify") return "justify";
  return "left";
}

function isBold(style: CSSStyleDeclaration): boolean {
  const w = style.fontWeight;
  const n = Number(w);
  if (Number.isFinite(n)) return n >= 600;
  return w === "bold" || w === "bolder";
}

function isItalic(style: CSSStyleDeclaration): boolean {
  return style.fontStyle === "italic" || style.fontStyle === "oblique";
}

function isUnderline(style: CSSStyleDeclaration): boolean {
  return style.textDecorationLine.includes("underline");
}

function readFontSize(style: CSSStyleDeclaration): number {
  const n = parseFloat(style.fontSize);
  return Number.isFinite(n) ? Math.round(n) : 12;
}

function readFontFamily(style: CSSStyleDeclaration): string {
  return style.fontFamily.split(",")[0]?.replace(/['"]/g, "").trim() ?? "";
}

function readColor(style: CSSStyleDeclaration): string {
  return cssColorToHex(style.color) ?? "#000000";
}

function snapshotBlock(el: HTMLElement): WordBlockSnapshot {
  const style = getComputedStyle(el);
  const inner = el.querySelector("b, strong, i, em, u, font, span") as
    | HTMLElement
    | null;
  const styled = inner ? getComputedStyle(inner) : style;
  return {
    text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
    bold: isBold(styled) || isBold(style),
    italic: isItalic(styled) || isItalic(style),
    underline: isUnderline(styled) || isUnderline(style),
    align: readAlign(style),
    fontSize: readFontSize(styled),
    fontFamily: readFontFamily(styled),
    color: readColor(styled),
  };
}

function deepestElementWithText(
  root: HTMLElement,
  needle: string
): HTMLElement | null {
  const want = normalizeWordText(needle);
  if (!want) return null;
  let best: HTMLElement | null = null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  let node = walker.currentNode as HTMLElement | null;
  while (node) {
    const t = normalizeWordText(node.textContent ?? "");
    if (t.includes(want)) best = node;
    node = walker.nextNode() as HTMLElement | null;
  }
  return best;
}

function styleMatches(
  el: HTMLElement,
  blockFallback: HTMLElement | null,
  req: WordMustContain
): boolean {
  const style = getComputedStyle(el);
  const parentStyle = blockFallback ? getComputedStyle(blockFallback) : style;
  if (req.bold != null && isBold(style) !== req.bold) return false;
  if (req.italic != null && isItalic(style) !== req.italic) return false;
  if (req.underline != null && isUnderline(style) !== req.underline) {
    return false;
  }
  if (req.align != null && readAlign(parentStyle) !== req.align) return false;
  if (req.fontSize != null && Math.abs(readFontSize(style) - req.fontSize) > 1) {
    return false;
  }
  if (
    req.fontFamily &&
    !normalizeWordText(readFontFamily(style)).includes(
      normalizeWordText(req.fontFamily)
    )
  ) {
    return false;
  }
  if (req.color && !colorsClose(style.color, req.color)) return false;
  return true;
}

function regionHas(root: HTMLElement | null, req: WordMustContain): boolean {
  if (!root) return false;
  const el = deepestElementWithText(root, req.text);
  if (!el) return false;
  let block: HTMLElement | null = el;
  while (block && block !== root && block.tagName !== "P") {
    block = block.parentElement;
  }
  return styleMatches(el, block, req);
}

export function snapshotWordDocument(args: {
  body: HTMLElement | null;
  header: HTMLElement | null;
  footer: HTMLElement | null;
  page: WordPageStyle;
}): WordDocSnapshot {
  const paragraphs = args.body
    ? Array.from(args.body.querySelectorAll("p")).map(snapshotBlock)
    : [];
  return {
    paragraphs,
    header: (args.header?.innerText ?? "").replace(/\s+/g, " ").trim(),
    footer: (args.footer?.innerText ?? "").replace(/\s+/g, " ").trim(),
    page: args.page,
  };
}

export function checkWordVictory(
  doc: WordDocSnapshot,
  victory: WordVictory,
  roots?: {
    body: HTMLElement | null;
    header: HTMLElement | null;
    footer: HTMLElement | null;
  }
): boolean {
  if (victory.headerIncludes) {
    if (
      !normalizeWordText(doc.header).includes(
        normalizeWordText(victory.headerIncludes)
      )
    ) {
      return false;
    }
  }
  if (victory.footerIncludes) {
    if (
      !normalizeWordText(doc.footer).includes(
        normalizeWordText(victory.footerIncludes)
      )
    ) {
      return false;
    }
  }
  if (victory.page) {
    if (victory.page.border != null && Boolean(doc.page.border) !== victory.page.border) {
      return false;
    }
    if (
      victory.page.borderColor &&
      !colorsClose(doc.page.borderColor ?? "", victory.page.borderColor)
    ) {
      return false;
    }
    if (
      victory.page.backgroundColor &&
      !colorsClose(
        doc.page.backgroundColor ?? "#ffffff",
        victory.page.backgroundColor
      )
    ) {
      return false;
    }
  }

  if (victory.mustContain && victory.mustContain.length > 0) {
    if (!roots) return false;
    for (const item of victory.mustContain) {
      const root =
        item.in === "header"
          ? roots.header
          : item.in === "footer"
            ? roots.footer
            : roots.body;
      if (!regionHas(root, item)) return false;
    }
  }

  const hasLegacy =
    victory.paragraphIndex != null ||
    victory.bold != null ||
    victory.italic != null ||
    victory.underline != null ||
    victory.align != null ||
    victory.fontSize != null ||
    victory.fontFamily != null ||
    victory.color != null;

  if (!hasLegacy) return true;

  const idx = victory.paragraphIndex ?? 0;
  const p = doc.paragraphs[idx];
  if (!p) return false;
  if (victory.bold != null && p.bold !== victory.bold) return false;
  if (victory.italic != null && p.italic !== victory.italic) return false;
  if (victory.underline != null && p.underline !== victory.underline) {
    return false;
  }
  if (victory.align != null && p.align !== victory.align) return false;
  if (
    victory.fontSize != null &&
    Math.abs(p.fontSize - victory.fontSize) > 1
  ) {
    return false;
  }
  if (
    victory.fontFamily &&
    !normalizeWordText(p.fontFamily).includes(
      normalizeWordText(victory.fontFamily)
    )
  ) {
    return false;
  }
  if (victory.color && !colorsClose(p.color, victory.color)) return false;
  return true;
}
