/** Separador persistido entre corpos de páginas no campo `html`. */
export const WORD_PAGE_SEP = "<!--word:page-->";

export interface WordPageChrome {
  headerEnabled: boolean;
  footerEnabled: boolean;
  headerHtml: string;
  footerHtml: string;
}

export const DEFAULT_PAGE_CHROME: WordPageChrome = {
  headerEnabled: false,
  footerEnabled: false,
  headerHtml: "",
  footerHtml: "",
};

function scrubLegacyChromeLabel(html: string) {
  const plain = html.replace(/<[^>]+>/g, "").trim().toLowerCase();
  if (plain === "cabeçalho" || plain === "rodapé") return "";
  return html;
}

export function newPageId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `pg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function clonePageChrome(
  base?: Partial<WordPageChrome> | null
): WordPageChrome {
  return {
    headerEnabled: Boolean(base?.headerEnabled),
    footerEnabled: Boolean(base?.footerEnabled),
    headerHtml:
      typeof base?.headerHtml === "string"
        ? scrubLegacyChromeLabel(base.headerHtml)
        : DEFAULT_PAGE_CHROME.headerHtml,
    footerHtml:
      typeof base?.footerHtml === "string"
        ? scrubLegacyChromeLabel(base.footerHtml)
        : DEFAULT_PAGE_CHROME.footerHtml,
  };
}

/** Chrome vazio independente (nova página em branco). */
export function freshPageChrome(): WordPageChrome {
  return {
    headerEnabled: false,
    footerEnabled: false,
    headerHtml: DEFAULT_PAGE_CHROME.headerHtml,
    footerHtml: DEFAULT_PAGE_CHROME.footerHtml,
  };
}

function stripLegacyBreakNoise(html: string): string {
  return html
    .replace(/<div[^>]*data-word-filler[^>]*>[\s\S]*?<\/div>/gi, "")
    .replace(/<div[^>]*class="[^"]*word-page-filler[^"]*"[^>]*>[\s\S]*?<\/div>/gi, "")
    .replace(
      /<div[^>]*class="[^"]*word-blank-page[^"]*"[^>]*>([\s\S]*?)<\/div>/gi,
      "$1"
    )
    .trim();
}

/**
 * Divide o HTML salvo em corpos por página.
 * Aceita o separador novo ou quebras legadas (`data-word-break`).
 */
export function splitWordPageHtml(html: string): string[] {
  const raw = (html || "").trim() || "<p><br></p>";
  if (raw.includes(WORD_PAGE_SEP)) {
    return raw
      .split(WORD_PAGE_SEP)
      .map((p) => stripLegacyBreakNoise(p) || "<p><br></p>");
  }
  const parts = raw.split(/<div[^>]*data-word-break[^>]*>[\s\S]*?<\/div>/i);
  const cleaned = parts.map((p) => stripLegacyBreakNoise(p) || "<p><br></p>");
  return cleaned.length > 0 ? cleaned : ["<p><br></p>"];
}

export function joinWordPageHtml(bodies: string[]): string {
  const list =
    bodies.length > 0
      ? bodies.map((b) => (b.trim() ? b : "<p><br></p>"))
      : ["<p><br></p>"];
  return list.join(WORD_PAGE_SEP);
}

export function normalizePageChromes(
  raw: unknown,
  pageCount: number,
  legacy?: Partial<WordPageChrome> | null
): WordPageChrome[] {
  const n = Math.max(1, pageCount);
  const arr = Array.isArray(raw) ? raw : [];
  const out: WordPageChrome[] = [];
  for (let i = 0; i < n; i++) {
    const item = arr[i];
    if (item && typeof item === "object") {
      out.push(clonePageChrome(item as WordPageChrome));
    } else if (i === 0 && legacy) {
      out.push(clonePageChrome(legacy));
    } else {
      out.push(freshPageChrome());
    }
  }
  return out;
}
