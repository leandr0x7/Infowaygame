/**
 * Ferramentas da guia Revisão do Word Online.
 */

export type WordDocLanguage = "pt-BR" | "en-US" | "es-ES";

export type WordMarkupMode = "all" | "simple" | "none";

export type WordCountStats = {
  words: number;
  chars: number;
  charsNoSpaces: number;
  paragraphs: number;
  pages: number;
};

const SYNONYMS_PT: Record<string, string[]> = {
  bom: ["ótimo", "excelente", "agradável", "positivo"],
  ruim: ["péssimo", "negativo", "deficiente", "insatisfatório"],
  grande: ["enorme", "amplo", "extenso", "volumoso"],
  pequeno: ["reduzido", "mínimo", "compacto", "modesto"],
  rápido: ["veloz", "ágil", "ligeiro", "célebre"],
  lento: ["demorado", "vagaroso", "pausado", "tardo"],
  importante: ["relevante", "essencial", "fundamental", "significativo"],
  fácil: ["simples", "acessível", "tranquilo", "descomplicado"],
  difícil: ["complexo", "árduo", "complicado", "desafiante"],
  dizer: ["afirmar", "declarar", "expressar", "mencionar"],
  fazer: ["realizar", "executar", "efetuar", "produzir"],
  usar: ["utilizar", "empregar", "aplicar", "adotar"],
  mostrar: ["exibir", "apresentar", "demonstrar", "revelar"],
  começar: ["iniciar", "principiar", "dar início", "partir"],
  terminar: ["concluir", "finalizar", "encerrar", "completar"],
  pessoa: ["indivíduo", "sujeito", "cidadão", "ser"],
  trabalho: ["serviço", "labor", "ocupação", "atividade"],
  ideia: ["conceito", "noção", "pensamento", "proposta"],
  problema: ["questão", "dificuldade", "obstáculo", "desafio"],
  solução: ["resposta", "resolução", "saída", "remédio"],
  good: ["great", "fine", "excellent", "positive"],
  bad: ["poor", "awful", "negative", "unpleasant"],
  big: ["large", "huge", "vast", "enormous"],
  small: ["tiny", "little", "compact", "modest"],
};

export function countWordDocumentStats(
  roots: HTMLElement[],
  pageCount = roots.length
): WordCountStats {
  const text = roots
    .map((r) => (r.innerText || r.textContent || "").replace(/\u00a0/g, " "))
    .join("\n")
    .trim();
  const words = text
    ? text.split(/\s+/).filter((w) => w.length > 0).length
    : 0;
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const paragraphs = roots.reduce((acc, r) => {
    const blocks = r.querySelectorAll("p, h1, h2, h3, li");
    if (blocks.length > 0) return acc + blocks.length;
    return acc + (text ? 1 : 0);
  }, 0);
  return {
    words,
    chars,
    charsNoSpaces,
    paragraphs,
    pages: Math.max(1, pageCount),
  };
}

export function getSelectedWord(): string {
  const sel = window.getSelection();
  const t = (sel?.toString() ?? "").trim();
  if (!t) return "";
  const word = t.split(/\s+/)[0] ?? "";
  return word.replace(/[^\p{L}\p{N}'-]/gu, "");
}

export function lookupWordSynonyms(word: string): string[] {
  const key = word.trim().toLowerCase();
  if (!key) return [];
  return SYNONYMS_PT[key] ?? [];
}

export function replaceSelectedText(replacement: string): boolean {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return false;
  const range = sel.getRangeAt(0);
  range.deleteContents();
  range.insertNode(document.createTextNode(replacement));
  sel.collapseToEnd();
  return true;
}

export function setWordEditorsSpellcheck(roots: HTMLElement[], on: boolean) {
  for (const root of roots) {
    root.spellcheck = on;
    root.setAttribute("spellcheck", on ? "true" : "false");
  }
}

export function setWordEditorsLanguage(
  roots: HTMLElement[],
  lang: WordDocLanguage
) {
  for (const root of roots) {
    root.lang = lang;
    root.setAttribute("lang", lang);
  }
}

export function setWordEditorsProtected(roots: HTMLElement[], locked: boolean) {
  for (const root of roots) {
    root.contentEditable = locked ? "false" : "true";
    root.dataset.wordProtected = locked ? "1" : "0";
  }
}

export type WordA11yIssue = {
  id: string;
  severity: "warn" | "info";
  message: string;
};

export function checkWordAccessibility(roots: HTMLElement[]): WordA11yIssue[] {
  const issues: WordA11yIssue[] = [];
  let n = 0;
  for (const root of roots) {
    root.querySelectorAll("img").forEach((img) => {
      const alt = (img.getAttribute("alt") ?? "").trim();
      if (!alt) {
        n += 1;
        issues.push({
          id: `img-${n}`,
          severity: "warn",
          message: "Imagem sem texto alternativo (alt).",
        });
      }
    });
    root.querySelectorAll("h1,h2,h3").forEach((h) => {
      if (!(h.textContent ?? "").trim()) {
        n += 1;
        issues.push({
          id: `h-${n}`,
          severity: "warn",
          message: "Título vazio — remova ou escreva um texto.",
        });
      }
    });
    root.querySelectorAll("a[href]").forEach((a) => {
      const t = (a.textContent ?? "").trim().toLowerCase();
      if (!t || t === "clique aqui" || t === "aqui" || t === "link") {
        n += 1;
        issues.push({
          id: `a-${n}`,
          severity: "info",
          message: "Link com texto pouco descritivo.",
        });
      }
    });
  }
  if (issues.length === 0) {
    issues.push({
      id: "ok",
      severity: "info",
      message: "Nenhum problema óbvio de acessibilidade encontrado.",
    });
  }
  return issues;
}

function insertHtmlAtCursor(root: HTMLElement, html: string) {
  root.focus({ preventScroll: true });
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

export function insertWordComment(root: HTMLElement, text: string): boolean {
  const note = text.trim() || "Comentário";
  const id = `cmt-${Date.now().toString(36)}`;
  insertHtmlAtCursor(
    root,
    `<span class="word-comment-ref" data-word-comment="${id}" contenteditable="false" ` +
      `style="background:#fff2a8;border-bottom:2px solid #f0c000;padding:0 2px;cursor:help" ` +
      `title="${note.replace(/"/g, "&quot;")}">💬</span>` +
      `<aside class="word-comment-body" data-word-comment-body="${id}" contenteditable="false" ` +
      `style="display:block;margin:0.35rem 0;padding:0.4rem 0.55rem;border-left:3px solid #f0c000;` +
      `background:#fffbeb;font-size:10pt;color:#444">` +
      `<strong>Comentário:</strong> ${note.replace(/</g, "&lt;")}</aside>&nbsp;`
  );
  return true;
}

export function setWordCommentsVisible(roots: HTMLElement[], visible: boolean) {
  for (const root of roots) {
    root.querySelectorAll<HTMLElement>("[data-word-comment-body]").forEach((el) => {
      el.style.display = visible ? "block" : "none";
    });
    root.querySelectorAll<HTMLElement>("[data-word-comment]").forEach((el) => {
      el.style.outline = visible ? "" : "none";
      if (!visible) el.style.background = "transparent";
      else el.style.background = "#fff2a8";
    });
  }
}

export function setWordMarkupMode(roots: HTMLElement[], mode: WordMarkupMode) {
  setWordCommentsVisible(roots, mode !== "none");
  for (const root of roots) {
    root.dataset.wordMarkup = mode;
    root.querySelectorAll<HTMLElement>("[data-word-revision]").forEach((el) => {
      el.style.display = mode === "none" ? "none" : "";
      if (mode === "simple") {
        el.style.textDecoration = "none";
        el.style.color = "";
      } else if (mode === "all") {
        if (el.dataset.wordRevision === "ins") {
          el.style.color = "#c00000";
          el.style.textDecoration = "underline";
        } else if (el.dataset.wordRevision === "del") {
          el.style.color = "#c00000";
          el.style.textDecoration = "line-through";
        }
      }
    });
  }
}

export function insertWordTrackedSample(root: HTMLElement) {
  insertHtmlAtCursor(
    root,
    `<span data-word-revision="ins" style="color:#c00000;text-decoration:underline">texto inserido</span>&nbsp;` +
      `<span data-word-revision="del" style="color:#c00000;text-decoration:line-through">texto excluído</span>&nbsp;`
  );
}

export function setWordInkHidden(roots: HTMLElement[], hidden: boolean) {
  for (const root of roots) {
    root.querySelectorAll<HTMLElement>("[data-word-ink]").forEach((el) => {
      el.style.display = hidden ? "none" : "";
    });
    root.dataset.wordInkHidden = hidden ? "1" : "0";
  }
}

export function ensureDemoInk(root: HTMLElement) {
  if (root.querySelector("[data-word-ink]")) return;
  const ink = document.createElement("div");
  ink.dataset.wordInk = "1";
  ink.contentEditable = "false";
  ink.style.cssText =
    "pointer-events:none;margin:0.5rem 0;color:#c62828;font-size:14pt;font-family:cursive;opacity:0.85";
  ink.textContent = "〜 anotação a tinta 〜";
  root.appendChild(ink);
}

let speakUtterance: SpeechSynthesisUtterance | null = null;

export function speakWordText(text: string, lang: WordDocLanguage): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  const clean = text.trim();
  if (!clean) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean.slice(0, 8000));
  u.lang = lang;
  u.rate = 1;
  speakUtterance = u;
  window.speechSynthesis.speak(u);
  return true;
}

export function stopWordSpeech() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  speakUtterance = null;
}

export function collectRootsText(roots: HTMLElement[]): string {
  return roots
    .map((r) => (r.innerText || r.textContent || "").trim())
    .filter(Boolean)
    .join("\n\n");
}
