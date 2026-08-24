/**
 * Referências do Word Online — sumário auxiliar, notas, citações e legendas.
 */

export type WordCitationStyle = "APA" | "ABNT" | "MLA";

export type WordBibSource = {
  id: string;
  author: string;
  title: string;
  year: string;
  publisher?: string;
};

const SOURCES_KEY = "infoplay-word-bib-sources-v1";
const STYLE_KEY = "infoplay-word-bib-style-v1";

export function readWordBibStyle(): WordCitationStyle {
  try {
    const v = localStorage.getItem(STYLE_KEY);
    if (v === "APA" || v === "ABNT" || v === "MLA") return v;
  } catch {
    /* ignore */
  }
  return "APA";
}

export function writeWordBibStyle(style: WordCitationStyle) {
  try {
    localStorage.setItem(STYLE_KEY, style);
  } catch {
    /* ignore */
  }
}

export function readWordBibSources(): WordBibSource[] {
  try {
    const raw = localStorage.getItem(SOURCES_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as WordBibSource[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function writeWordBibSources(list: WordBibSource[]) {
  try {
    localStorage.setItem(SOURCES_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function formatWordCitation(
  source: WordBibSource,
  style: WordCitationStyle
): string {
  const author = source.author.trim() || "Autor";
  const year = source.year.trim() || "s.d.";
  const title = source.title.trim() || "Sem título";
  if (style === "ABNT") {
    return `(${author.toUpperCase()}, ${year})`;
  }
  if (style === "MLA") {
    return `(${author.split(" ").slice(-1)[0]} ${year})`;
  }
  return `(${author}, ${year})`;
}

export function formatWordBibliographyEntry(
  source: WordBibSource,
  style: WordCitationStyle
): string {
  const author = source.author.trim() || "Autor";
  const year = source.year.trim() || "s.d.";
  const title = source.title.trim() || "Sem título";
  const pub = source.publisher?.trim();
  if (style === "ABNT") {
    return `${author.toUpperCase()}. <em>${title}</em>. ${pub ? `${pub}, ` : ""}${year}.`;
  }
  if (style === "MLA") {
    return `${author}. <em>${title}</em>. ${pub ? `${pub}, ` : ""}${year}.`;
  }
  return `${author} (${year}). <em>${title}</em>${pub ? `. ${pub}` : ""}.`;
}

function ensureEditableFocus(root: HTMLElement) {
  root.focus({ preventScroll: true });
}

function insertHtmlAtCursor(root: HTMLElement, html: string) {
  ensureEditableFocus(root);
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !root.contains(sel.anchorNode)) {
    const range = document.createRange();
    range.selectNodeContents(root);
    range.collapse(false);
    sel?.removeAllRanges();
    sel?.addRange(range);
  }
  document.execCommand("insertHTML", false, html);
}

/** Insere nota de rodapé (marca no texto + lista no fim do editor). */
export function insertWordFootnote(root: HTMLElement): number {
  let section = root.querySelector<HTMLElement>("[data-word-footnotes]");
  if (!section) {
    section = document.createElement("div");
    section.className = "word-footnotes";
    section.dataset.wordFootnotes = "1";
    section.contentEditable = "false";
    section.innerHTML =
      `<hr style="margin:1.2rem 0 0.6rem;border:none;border-top:1px solid #999" />` +
      `<p style="margin:0 0 0.4rem;font-size:10pt;font-weight:700;color:#333">Notas de rodapé</p>`;
    root.appendChild(section);
  }
  const n =
    section.querySelectorAll("[data-word-footnote-item]").length + 1;
  const id = `fn-${n}-${Date.now().toString(36)}`;
  insertHtmlAtCursor(
    root,
    `<sup class="word-footnote-ref" data-word-footnote-ref="${id}" contenteditable="false"><a href="#${id}">${n}</a></sup>&nbsp;`
  );
  const item = document.createElement("p");
  item.className = "word-footnote-item";
  item.dataset.wordFootnoteItem = id;
  item.id = id;
  item.contentEditable = "true";
  item.style.cssText = "margin:0.2rem 0;font-size:9.5pt;line-height:1.35";
  item.innerHTML = `<sup>${n}</sup> Texto da nota de rodapé.`;
  section.appendChild(item);
  return n;
}

/** Insere nota de fim (mesma lista, marcador distinto). */
export function insertWordEndnote(root: HTMLElement): number {
  return insertWordFootnote(root);
}

export function nextWordFootnote(root: HTMLElement): boolean {
  const refs = Array.from(
    root.querySelectorAll<HTMLElement>("[data-word-footnote-ref]")
  );
  if (refs.length === 0) return false;
  const sel = window.getSelection();
  const cur =
    sel?.anchorNode instanceof Element
      ? sel.anchorNode.closest("[data-word-footnote-ref]")
      : sel?.anchorNode?.parentElement?.closest("[data-word-footnote-ref]");
  let idx = cur ? refs.indexOf(cur as HTMLElement) : -1;
  idx = (idx + 1) % refs.length;
  const target = refs[idx]!;
  target.scrollIntoView({ block: "center", behavior: "smooth" });
  const range = document.createRange();
  range.selectNode(target);
  sel?.removeAllRanges();
  sel?.addRange(range);
  return true;
}

export function insertWordCitation(
  root: HTMLElement,
  source: WordBibSource,
  style: WordCitationStyle
) {
  const text = formatWordCitation(source, style);
  insertHtmlAtCursor(
    root,
    `<span class="word-citation" data-word-citation="${source.id}" contenteditable="false">${text.replace(/</g, "&lt;")}</span>&nbsp;`
  );
}

export function insertWordBibliography(
  root: HTMLElement,
  sources: WordBibSource[],
  style: WordCitationStyle
): boolean {
  if (sources.length === 0) return false;
  const existing = root.querySelector("[data-word-bibliography]");
  const body = sources
    .slice()
    .sort((a, b) => a.author.localeCompare(b.author, "pt"))
    .map(
      (s) =>
        `<p class="word-bib-entry" data-word-bib-entry="${s.id}" style="margin:0.35rem 0;text-indent:-1.2rem;padding-left:1.2rem">${formatWordBibliographyEntry(s, style)}</p>`
    )
    .join("");
  const html =
    `<div class="word-bibliography" data-word-bibliography="1" contenteditable="false">` +
    `<p style="margin:0 0 0.5rem;font-weight:700">Referências</p>${body}</div><p><br></p>`;
  if (existing) {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    const next = wrap.firstElementChild;
    if (next) existing.replaceWith(next);
    return true;
  }
  insertHtmlAtCursor(root, html);
  return true;
}

function nextCaptionIndex(root: HTMLElement, kind: "figura" | "tabela"): number {
  return (
    root.querySelectorAll(`[data-word-caption="${kind}"]`).length + 1
  );
}

/** Insere legenda após a imagem selecionada ou no cursor. */
export function insertWordCaption(
  root: HTMLElement,
  opts?: { kind?: "figura" | "tabela"; text?: string; afterEl?: HTMLElement | null }
): boolean {
  const kind = opts?.kind ?? "figura";
  const n = nextCaptionIndex(root, kind);
  const label = kind === "figura" ? "Figura" : "Tabela";
  const desc = (opts?.text ?? "").trim() || "Digite a legenda";
  const html =
    `<p class="word-caption" data-word-caption="${kind}" data-word-caption-n="${n}" ` +
    `style="margin:0.25rem 0 0.8rem;text-align:center;font-size:10pt;color:#333">` +
    `<strong>${label} ${n}</strong> — <span contenteditable="true">${desc.replace(/</g, "&lt;")}</span></p>`;

  const after = opts?.afterEl;
  if (after && root.contains(after)) {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    const node = wrap.firstElementChild;
    if (!node) return false;
    if (after.nextSibling) after.parentNode?.insertBefore(node, after.nextSibling);
    else after.parentNode?.appendChild(node);
    return true;
  }
  insertHtmlAtCursor(root, html);
  return true;
}

export function buildWordFiguresHtml(root: HTMLElement): string | null {
  const caps = Array.from(
    root.querySelectorAll<HTMLElement>('[data-word-caption="figura"]')
  );
  if (caps.length === 0) return null;
  const lines = [
    `<nav class="word-tof" data-word-tof="1" contenteditable="false">`,
    `<p style="margin:0 0 0.4rem;font-weight:700">Índice de ilustrações</p>`,
  ];
  caps.forEach((el, i) => {
    const n = el.dataset.wordCaptionN || String(i + 1);
    const text = (el.textContent ?? "").trim();
    lines.push(
      `<p style="margin:0.15rem 0">${text.replace(/</g, "&lt;") || `Figura ${n}`}</p>`
    );
  });
  lines.push(`</nav><p><br></p>`);
  return lines.join("");
}

export function insertOrUpdateWordFiguresIndex(root: HTMLElement): boolean {
  const html = buildWordFiguresHtml(root);
  if (!html) return false;
  const existing = root.querySelector("[data-word-tof]");
  if (existing) {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    const next = wrap.firstElementChild;
    if (next) existing.replaceWith(next);
    return true;
  }
  insertHtmlAtCursor(root, html);
  return true;
}

export function removeWordCaptionNearSelection(root: HTMLElement): boolean {
  const sel = window.getSelection();
  const node =
    sel?.anchorNode instanceof Element
      ? sel.anchorNode
      : sel?.anchorNode?.parentElement;
  const cap = node?.closest("[data-word-caption]") as HTMLElement | null;
  if (cap && root.contains(cap)) {
    cap.remove();
    return true;
  }
  const last = root.querySelector("[data-word-caption]:last-of-type");
  if (last) {
    last.remove();
    return true;
  }
  return false;
}
