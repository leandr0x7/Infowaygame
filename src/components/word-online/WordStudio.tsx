"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FilePlus,
  FileText,
  Info,
  Printer,
  Save,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useKeyboardInset, useKeyboardOpen } from "@/hooks/useKeyboardOpen";
import { WordPageSetup } from "@/components/word-online/WordPageSetup";
import { WordInsertRibbon } from "@/components/word-online/WordInsertRibbon";
import { WordInsertTableDialog } from "@/components/word-online/WordInsertTableDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { WordDesignRibbon } from "@/components/word-online/WordDesignRibbon";
import { WordHomeRibbon } from "@/components/word-online/WordHomeRibbon";
import { WordPictureRibbon } from "@/components/word-online/WordPictureRibbon";
import { WordShapeFormatRibbon } from "@/components/word-online/WordShapeFormatRibbon";
import { WordObjectHandles } from "@/components/word-online/WordObjectHandles";
import { WordTableLayoutRibbon } from "@/components/word-online/WordTableLayoutRibbon";
import { WordTableChrome } from "@/components/word-online/WordTableChrome";
import {
  findWordTable,
  findWordTableCell,
} from "@/lib/simulator/word-table-ops";
import { WordRuler } from "@/components/word-online/WordRuler";
import { WordReferencesRibbon } from "@/components/word-online/WordReferencesRibbon";
import {
  WordA11yDialog,
  WordCountDialog,
  WordReviewRibbon,
  WordThesaurusDialog,
} from "@/components/word-online/WordReviewRibbon";
import { WordToolSearch } from "@/components/word-online/WordToolSearch";
import { WordPageSheet, type WordChromeEdit } from "@/components/word-online/WordPageSheet";
import type {
  WordInsertFocusTool,
  WordToolSearchItem,
} from "@/lib/simulator/word-tool-search";
import { wordTextBoxHtml } from "@/lib/simulator/word-textbox-templates";
import {
  applyBookmark,
  bookmarkFromRange,
  exec,
  applyWordDropCap,
  removeWordDropCap,
  applyWordCustomStyle,
  ensureWordObjectFree,
  applyWordObjectOffset,
  findWordObject,
  isWordShapeObject,
  isWordImageFree,
  applyWordGalleryStyle,
  insertOrUpdateWordToc,
  moveWordImageToPoint,
  removeWordObject,
  defaultWordSelectionFormat,
  readSelectionFormat,
  selectionHasText,
  selectionIsInEditor,
  wordShapeHtml,
  wordTableHtml,
  wordPageNumberHtml,
  refreshWordPageNumbers,
  type WordFormatScope,
  type WordPageNumFormat,
  type WordRangeBookmark,
  type WordSelectionFormat,
  type WordShapeKind,
  type WordTableInsertOptions,
} from "@/lib/simulator/word-edit";
import {
  insertOrUpdateWordFiguresIndex,
  insertWordBibliography,
  insertWordCaption,
  insertWordCitation,
  insertWordEndnote,
  insertWordFootnote,
  nextWordFootnote,
  removeWordCaptionNearSelection,
  type WordBibSource,
  type WordCitationStyle,
} from "@/lib/simulator/word-references";
import {
  checkWordAccessibility,
  collectRootsText,
  countWordDocumentStats,
  ensureDemoInk,
  getSelectedWord,
  insertWordComment,
  insertWordTrackedSample,
  lookupWordSynonyms,
  replaceSelectedText,
  setWordCommentsVisible,
  setWordEditorsLanguage,
  setWordEditorsSpellcheck,
  setWordInkHidden,
  setWordMarkupMode,
  speakWordText,
  stopWordSpeech,
  type WordA11yIssue,
  type WordCountStats,
  type WordDocLanguage,
  type WordMarkupMode,
} from "@/lib/simulator/word-review";
import {
  freshPageChrome,
  joinWordPageHtml,
  newPageId,
  normalizePageChromes,
  splitWordPageHtml,
  type WordPageChrome,
} from "@/lib/simulator/word-pages";
import {
  paperSizeMm,
  salvarDocumentoWord,
  resolveWordMargins,
  normalizeWordLayout,
  type DocumentoWord,
  type WordDocLayout,
} from "@/lib/data/documentos-word";
import {
  buildWordExportBlob,
  isWordSaveKind,
  WORD_SAVE_OPTIONS,
  type WordSaveKind,
} from "@/lib/simulator/word-export";

const WORD_HISTORY_LIMIT = 25;

type Sheet = "none" | "file" | "save";
type RibbonTab =
  | "inicio"
  | "inserir"
  | "design"
  | "layout"
  | "referencia"
  | "revisao";

/** Zona vazia ao ativar cabeçalho/rodapé (sem texto “Cabeçalho”/“Rodapé”). */
const EMPTY_CHROME_HTML = "<p><br></p>";

function isLegacyChromeLabel(html: string) {
  const plain = html.replace(/<[^>]+>/g, "").trim().toLowerCase();
  return plain === "cabeçalho" || plain === "rodapé";
}

function chromeHtmlOrEmpty(html: string | undefined) {
  const raw = html?.trim() ?? "";
  if (!raw || isLegacyChromeLabel(raw)) return EMPTY_CHROME_HTML;
  return html!;
}

async function fileToDataUrl(file: File): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file);
    const max = 1200;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
}

function safeDocName(titulo: string) {
  return titulo.replace(/[^\wÀ-ÿ ]+/g, "").trim() || "documento";
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function exportPagesToPdf(
  pageEls: HTMLElement[],
  filename: string,
  layout: WordDocLayout
) {
  const html2canvas = (await import("html2canvas")).default;
  const { jsPDF } = await import("jspdf");
  const { w, h } = paperSizeMm(layout.paper, layout.orientation);
  const orientation = layout.orientation === "landscape" ? "l" : "p";
  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: [w, h],
    compress: true,
  });

  for (let i = 0; i < pageEls.length; i++) {
    const pageEl = pageEls[i];
    pageEl.classList.add("word-studio-capturing");
    try {
      const canvas = await html2canvas(pageEl, {
        scale: 2,
        backgroundColor: layout.pageColor || "#ffffff",
        useCORS: true,
        logging: false,
      });
      if (i > 0) pdf.addPage([w, h], orientation);
      const imgH = (canvas.height / canvas.width) * w;
      pdf.addImage(
        canvas.toDataURL("image/jpeg", 0.92),
        "JPEG",
        0,
        0,
        w,
        Math.min(imgH, h)
      );
    } finally {
      pageEl.classList.remove("word-studio-capturing");
    }
  }
  pdf.save(filename);
}

function bootPages(doc: DocumentoWord) {
  const bodies = splitWordPageHtml(doc.html);
  const chromes = normalizePageChromes(doc.layout.pageChromes, bodies.length, {
    headerEnabled: doc.layout.headerEnabled,
    footerEnabled: doc.layout.footerEnabled,
    headerHtml: doc.layout.headerHtml,
    footerHtml: doc.layout.footerHtml,
  });
  return {
    pages: bodies.map((html) => ({ id: newPageId(), html })),
    chromes,
  };
}

function mirrorPage0(chromes: WordPageChrome[]): Partial<WordDocLayout> {
  const p0 = chromes[0] ?? freshPageChrome();
  return {
    pageChromes: chromes,
    headerEnabled: p0.headerEnabled,
    footerEnabled: p0.footerEnabled,
    headerHtml: p0.headerHtml,
    footerHtml: p0.footerHtml,
  };
}

interface WordStudioProps {
  doc: DocumentoWord;
}

export function WordStudio({ doc }: WordStudioProps) {
  const router = useRouter();
  const keyboardOpen = useKeyboardOpen();
  const keyboardInset = useKeyboardInset();
  const boot = bootPages(doc);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const bodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const footerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const savedBookmark = useRef<WordRangeBookmark | null>(null);
  const savedTextBookmark = useRef<WordRangeBookmark | null>(null);
  const ignoreCollapseRef = useRef(false);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const htmlRef = useRef(joinWordPageHtml(boot.pages.map((p) => p.html)));
  const tituloRef = useRef(doc.titulo);
  const layoutRef = useRef(
    normalizeWordLayout({ ...doc.layout, ...mirrorPage0(boot.chromes) })
  );
  const persistRef = useRef<() => Promise<void>>(async () => {});
  const historyRef = useRef<{ stack: string[]; index: number }>({
    stack: [htmlRef.current],
    index: 0,
  });
  const historyLock = useRef(false);
  const historyDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [historyMenuOpen, setHistoryMenuOpen] = useState(false);
  const [titulo, setTitulo] = useState(doc.titulo);
  const [layout, setLayout] = useState<WordDocLayout>(() =>
    normalizeWordLayout({ ...doc.layout, ...mirrorPage0(boot.chromes) })
  );
  const [pages, setPages] = useState(boot.pages);
  const [activePage, setActivePage] = useState(0);
  const activePageRef = useRef(0);
  const [sheet, setSheet] = useState<Sheet>("none");
  const [fmt, setFmt] = useState<WordSelectionFormat>(() =>
    readSelectionFormat()
  );
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [tab, setTab] = useState<RibbonTab>("inicio");
  const [insertFocusTool, setInsertFocusTool] =
    useState<WordInsertFocusTool | null>(null);
  const [refFocusTool, setRefFocusTool] = useState<string | null>(null);
  const [reviewFocusTool, setReviewFocusTool] = useState<string | null>(null);
  const [docLanguage, setDocLanguage] = useState<WordDocLanguage>("pt-BR");
  const [markupMode, setMarkupMode] = useState<WordMarkupMode>("all");
  const [trackChanges, setTrackChanges] = useState(false);
  const [docProtected, setDocProtected] = useState(false);
  const [inkHidden, setInkHidden] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [countStats, setCountStats] = useState<WordCountStats | null>(null);
  const [a11yIssues, setA11yIssues] = useState<WordA11yIssue[] | null>(null);
  const [thesaurus, setThesaurus] = useState<{
    word: string;
    synonyms: string[];
  } | null>(null);
  const [saveName, setSaveName] = useState(doc.titulo);
  const [saveKind, setSaveKind] = useState<WordSaveKind>("docx");
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [selectHint, setSelectHint] = useState(false);
  const [actionHint, setActionHint] = useState("");
  const [selectedObj, setSelectedObj] = useState<HTMLElement | null>(null);
  const [selectedTable, setSelectedTable] = useState<HTMLTableElement | null>(null);
  const [tableCell, setTableCell] = useState<HTMLTableCellElement | null>(null);
  const [drawingTable, setDrawingTable] = useState(false);
  const [insertTableOpen, setInsertTableOpen] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentDraft, setCommentDraft] = useState("Comentário");
  const [chromeEdit, setChromeEdit] = useState<WordChromeEdit>(null);
  const [drawRect, setDrawRect] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const tableDraw = useRef<{
    startX: number;
    startY: number;
    active: boolean;
    pageIndex: number;
  } | null>(null);
  const [, setPicRev] = useState(0);
  const measureRef = useRef<HTMLDivElement>(null);
  const [pageBox, setPageBox] = useState({
    h: 420,
    padT: 32,
    padR: 32,
    padB: 32,
    padL: 32,
  });
  const objDrag = useRef<{
    el: HTMLElement;
    startX: number;
    startY: number;
    origLeft: number;
    origTop: number;
    moved: boolean;
    freeImageFlow: boolean;
  } | null>(null);
  const { w: pageW, h: pageH } = paperSizeMm(layout.paper, layout.orientation);
  const marginSides = resolveWordMargins(layout);
  const pageChromes = layout.pageChromes?.length
    ? layout.pageChromes
    : [freshPageChrome()];
  const activeChrome = pageChromes[activePage] ?? freshPageChrome();

  function activatePage(index: number) {
    activePageRef.current = index;
    setActivePage(index);
    editorRef.current = bodyRefs.current[index] ?? null;
  }

  function collectJoinedHtml() {
    const parts = pages.map(
      (p, i) => bodyRefs.current[i]?.innerHTML ?? p.html ?? "<p><br></p>"
    );
    return joinWordPageHtml(parts);
  }

  function collectChromesFromDom(): WordPageChrome[] {
    return pages.map((_, i) => {
      const prev = layoutRef.current.pageChromes?.[i] ?? freshPageChrome();
      return {
        headerEnabled: prev.headerEnabled,
        footerEnabled: prev.footerEnabled,
        headerHtml: headerRefs.current[i]?.innerHTML ?? prev.headerHtml,
        footerHtml: footerRefs.current[i]?.innerHTML ?? prev.footerHtml,
      };
    });
  }

  function refreshAllPageNumbers() {
    const total = pages.length;
    pages.forEach((_, i) => {
      refreshWordPageNumbers(
        bodyRefs.current[i],
        headerRefs.current[i],
        footerRefs.current[i],
        i + 1,
        total
      );
    });
  }

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const sync = () => {
      const w = el.clientWidth;
      if (w < 8) return;
      const h = Math.round(w * (pageH / pageW));
      const px = (cm: number) => (cm * 10 / pageW) * w;
      setPageBox({
        h,
        padT: px(marginSides.top),
        padR: px(marginSides.right),
        padB: px(marginSides.bottom),
        padL: px(marginSides.left),
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pageW, pageH, marginSides.top, marginSides.right, marginSides.bottom, marginSides.left]);

  useEffect(() => {
    const next = bootPages(doc);
    setPages(next.pages);
    const nextLayout = normalizeWordLayout({
      ...doc.layout,
      ...mirrorPage0(next.chromes),
    });
    setLayout(nextLayout);
    layoutRef.current = nextLayout;
    const joined = joinWordPageHtml(next.pages.map((p) => p.html));
    htmlRef.current = joined;
    historyRef.current = { stack: [joined], index: 0 };
    setCanUndo(false);
    setCanRedo(false);
    setActivePage(0);
    activePageRef.current = 0;
    setChromeEdit(null);
  }, [doc.id, doc.html]);

  useEffect(() => {
    pages.forEach((p, i) => {
      const body = bodyRefs.current[i];
      if (body && body.dataset.pageId !== p.id) {
        body.innerHTML = p.html || "<p><br></p>";
        body.dataset.pageId = p.id;
      }
      const chrome = layoutRef.current.pageChromes?.[i] ?? freshPageChrome();
      const header = headerRefs.current[i];
      if (header && header.dataset.pageId !== p.id) {
        header.innerHTML = chrome.headerEnabled
          ? chromeHtmlOrEmpty(chrome.headerHtml)
          : "";
        header.dataset.ready = "1";
        header.dataset.pageId = p.id;
      }
      const footer = footerRefs.current[i];
      if (footer && footer.dataset.pageId !== p.id) {
        footer.innerHTML = chrome.footerEnabled
          ? chromeHtmlOrEmpty(chrome.footerHtml)
          : "";
        footer.dataset.ready = "1";
        footer.dataset.pageId = p.id;
      }
    });
    editorRef.current = bodyRefs.current[activePageRef.current] ?? null;
    requestAnimationFrame(() => refreshAllPageNumbers());
  }, [pages, layout.pageChromes]);

  function syncHistoryButtons() {
    const h = historyRef.current;
    setCanUndo(h.index > 0);
    setCanRedo(h.index < h.stack.length - 1);
  }

  function pushHistory(html?: string) {
    if (historyLock.current) return;
    const next = html ?? collectJoinedHtml();
    const h = historyRef.current;
    if (h.stack[h.index] === next) return;
    const kept = h.stack.slice(0, h.index + 1);
    kept.push(next);
    while (kept.length > WORD_HISTORY_LIMIT + 1) kept.shift();
    h.stack = kept;
    h.index = kept.length - 1;
    syncHistoryButtons();
  }

  function scheduleHistoryPush() {
    if (historyLock.current) return;
    if (historyDebounce.current) clearTimeout(historyDebounce.current);
    historyDebounce.current = setTimeout(() => {
      historyDebounce.current = null;
      pushHistory();
    }, 450);
  }

  function applyHistoryHtml(html: string) {
    historyLock.current = true;
    selectObject(null);
    const bodies = splitWordPageHtml(html);
    const chromes = normalizePageChromes(
      layoutRef.current.pageChromes,
      bodies.length,
      layoutRef.current
    );
    const nextPages = bodies.map((bodyHtml) => ({
      id: newPageId(),
      html: bodyHtml,
    }));
    setPages(nextPages);
    const nextLayout = normalizeWordLayout({
      ...layoutRef.current,
      ...mirrorPage0(chromes),
    });
    setLayout(nextLayout);
    layoutRef.current = nextLayout;
    htmlRef.current = joinWordPageHtml(bodies);
    historyLock.current = false;
    requestAnimationFrame(() => {
      editorRef.current = bodyRefs.current[0] ?? null;
      editorRef.current?.focus({ preventScroll: true });
      setFmt(readSelectionFormat());
      rememberRange();
      refreshAllPageNumbers();
    });
    queueSave();
    syncHistoryButtons();
  }

  function undoEditor() {
    if (historyDebounce.current) {
      clearTimeout(historyDebounce.current);
      historyDebounce.current = null;
      pushHistory();
    }
    const h = historyRef.current;
    if (h.index <= 0) return;
    h.index -= 1;
    applyHistoryHtml(h.stack[h.index]);
  }

  function redoEditor() {
    if (historyDebounce.current) {
      clearTimeout(historyDebounce.current);
      historyDebounce.current = null;
      pushHistory();
    }
    const h = historyRef.current;
    if (h.index >= h.stack.length - 1) return;
    h.index += 1;
    applyHistoryHtml(h.stack[h.index]);
  }

  function jumpHistory(index: number) {
    if (historyDebounce.current) {
      clearTimeout(historyDebounce.current);
      historyDebounce.current = null;
      pushHistory();
    }
    const h = historyRef.current;
    if (index < 0 || index >= h.stack.length) return;
    h.index = index;
    applyHistoryHtml(h.stack[h.index]);
  }

  const rememberRange = useCallback(() => {
    const root = editorRef.current;
    const sel = window.getSelection();
    if (!root || !sel || sel.rangeCount === 0 || !sel.anchorNode) return;
    if (!root.contains(sel.anchorNode)) return;
    if (sel.isCollapsed && ignoreCollapseRef.current) return;
    const range = sel.getRangeAt(0);
    savedRange.current = range.cloneRange();
    const bm = bookmarkFromRange(root, range);
    savedBookmark.current = bm;
    if (!sel.isCollapsed && sel.toString().length > 0) {
      savedTextBookmark.current = bm;
    } else if (!ignoreCollapseRef.current) {
      savedTextBookmark.current = null;
    }
  }, []);

  const restoreRange = useCallback((wantText: boolean) => {
    const root = editorRef.current;
    if (!root) return;
    root.focus({ preventScroll: true });
    if (wantText) {
      if (selectionHasText(root)) return;
      if (
        savedTextBookmark.current &&
        applyBookmark(root, savedTextBookmark.current)
      ) {
        return;
      }
    } else if (selectionIsInEditor(root)) {
      return;
    }
    const bm = wantText
      ? savedTextBookmark.current ?? savedBookmark.current
      : savedBookmark.current;
    if (bm && applyBookmark(root, bm)) return;
    if (!savedRange.current) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    try {
      sel?.addRange(savedRange.current);
    } catch {
      /* ignore */
    }
  }, []);

  const showSelectHint = useCallback(() => {
    setSelectHint(true);
    setActionHint("Clique no texto ou selecione um trecho.");
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => {
      setSelectHint(false);
      setActionHint("");
    }, 2800);
  }, []);

  const persist = useCallback(
    async (extra?: { titulo?: string; layout?: WordDocLayout }) => {
      const supabase = createClient();
      const html = collectJoinedHtml();
      htmlRef.current = html;
      const chromes = collectChromesFromDom();
      const base = extra?.layout ?? layoutRef.current;
      const nextLayout = normalizeWordLayout({
        ...base,
        ...mirrorPage0(
          chromes.length === pages.length
            ? chromes
            : normalizePageChromes(base.pageChromes, pages.length, base)
        ),
      });
      const nextTitulo = extra?.titulo ?? tituloRef.current;
      tituloRef.current = nextTitulo;
      layoutRef.current = nextLayout;
      setLayout(nextLayout);
      try {
        await salvarDocumentoWord(supabase, doc.id, {
          html,
          titulo: nextTitulo,
          layout: nextLayout,
        });
        setSaveState("saved");
      } catch {
        setSaveState("idle");
      }
    },
    [doc.id, pages]
  );

  persistRef.current = persist;

  const queueSave = useCallback(() => {
    setSaveState("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void persist();
    }, 900);
  }, [persist]);

  function apply(
    run: (root: HTMLElement) => void,
    scope: WordFormatScope = "inline"
  ) {
    const root = editorRef.current ?? bodyRefs.current[activePageRef.current];
    if (!root) return;
    editorRef.current = root;
    ignoreCollapseRef.current = true;
    restoreRange(scope === "inline" || scope === "insert");

    const inEditor = selectionIsInEditor(root);
    if (!inEditor) {
      restoreRange(false);
    }
    const stillIn =
      selectionIsInEditor(root) ||
      bodyRefs.current.some((el) => el != null && selectionIsInEditor(el));

    if (!stillIn) {
      showSelectHint();
      ignoreCollapseRef.current = false;
      return;
    }

    // Garante foco no corpo ativo (cursor pode estar em outra folha).
    const activeRoot =
      bodyRefs.current.find((el) => el && selectionIsInEditor(el)) ?? root;
    editorRef.current = activeRoot;
    if (activeRoot !== root) {
      // seleção já está em outra página
    }

    run(activeRoot);
    rememberRange();
    ignoreCollapseRef.current = false;
    setFmt(readSelectionFormat());
    const joined = collectJoinedHtml();
    htmlRef.current = joined;
    pushHistory(joined);
    queueSave();
  }

  function patchLayout(patch: Partial<WordDocLayout>) {
    const next = normalizeWordLayout({ ...layoutRef.current, ...patch });
    setLayout(next);
    void persist({ layout: next });
  }

  function createCustomStyle(nome: string) {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `st-${Date.now()}`;
    const style = {
      id,
      nome: nome.slice(0, 40),
      fontFamily: fmt.fontFamily || layout.bodyFont || "Calibri",
      fontSize: Number(fmt.fontSize) || 12,
      color: fmt.color || "#222222",
      bold: Boolean(fmt.bold),
      italic: Boolean(fmt.italic),
      underline: Boolean(fmt.underline),
    };
    const nextStyles = [...(layout.customStyles ?? []), style].slice(0, 24);
    patchLayout({ customStyles: nextStyles });
    apply((root) => applyWordCustomStyle(style, root));
  }

  function flashActionHint(msg: string) {
    setActionHint(msg);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setActionHint(""), 3200);
  }

  function mutateDocument(run: (root: HTMLElement) => boolean | void) {
    const root = editorRef.current ?? bodyRefs.current[activePageRef.current];
    if (!root) return;
    editorRef.current = root;
    ignoreCollapseRef.current = true;
    restoreRange(false);
    const ok = run(root);
    ignoreCollapseRef.current = false;
    if (ok === false) return;
    rememberRange();
    const joined = collectJoinedHtml();
    htmlRef.current = joined;
    pushHistory(joined);
    queueSave();
  }

  function handleToc(updateOnly: boolean) {
    mutateDocument((root) => {
      const existing = root.querySelector("[data-word-toc]");
      if (updateOnly && !existing) {
        flashActionHint("Insira um sumário primeiro.");
        return false;
      }
      const ok = insertOrUpdateWordToc(root);
      if (!ok) {
        flashActionHint("Coloque Título 1, 2 ou Subtítulo no texto.");
        return false;
      }
    });
  }

  function handleMarkHeading(level: "h1" | "h2" | "h3") {
    apply((root) => {
      applyWordGalleryStyle(
        level === "h1" ? "h1" : level === "h2" ? "h2" : "subtitle",
        root
      );
    }, "block");
  }

  function handleFootnote(kind: "footnote" | "endnote") {
    mutateDocument((root) => {
      if (kind === "endnote") insertWordEndnote(root);
      else insertWordFootnote(root);
    });
  }

  function handleNextFootnote() {
    const root = editorRef.current ?? bodyRefs.current[activePageRef.current];
    if (!root) return;
    if (!nextWordFootnote(root)) {
      flashActionHint("Nenhuma nota de rodapé neste documento.");
    }
  }

  function handleShowFootnotes() {
    const root = editorRef.current ?? bodyRefs.current[activePageRef.current];
    if (!root) return;
    const section = root.querySelector<HTMLElement>("[data-word-footnotes]");
    if (!section) {
      flashActionHint("Insira uma nota de rodapé primeiro.");
      return;
    }
    section.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function handleInsertCitation(source: WordBibSource, style: WordCitationStyle) {
    mutateDocument((root) => {
      insertWordCitation(root, source, style);
    });
  }

  function handleBibliography(
    sources: WordBibSource[],
    style: WordCitationStyle
  ) {
    mutateDocument((root) => {
      const ok = insertWordBibliography(root, sources, style);
      if (!ok) {
        flashActionHint("Cadastre fontes em Gerenciar Fontes Bibliográficas.");
        return false;
      }
    });
  }

  function handleInsertCaption(kind: "figura" | "tabela") {
    mutateDocument((root) => {
      const after =
        selectedObj instanceof HTMLImageElement
          ? selectedObj
          : selectedObj?.closest("table") ??
            (kind === "tabela"
              ? (root.querySelector("table:last-of-type") as HTMLElement | null)
              : null);
      insertWordCaption(root, { kind, afterEl: after });
    });
  }

  function handleFiguresIndex() {
    mutateDocument((root) => {
      const ok = insertOrUpdateWordFiguresIndex(root);
      if (!ok) {
        flashActionHint("Insira legendas de figura primeiro.");
        return false;
      }
    });
  }

  function handleDeleteCaption() {
    mutateDocument((root) => {
      const ok = removeWordCaptionNearSelection(root);
      if (!ok) {
        flashActionHint("Selecione uma legenda para excluir.");
        return false;
      }
    });
  }

  function editorRoots(): HTMLElement[] {
    return bodyRefs.current.filter((el): el is HTMLDivElement => el != null);
  }

  function handleSpellcheck() {
    const roots = editorRoots();
    setWordEditorsSpellcheck(roots, true);
    flashActionHint("Verificação ortográfica do navegador ativada.");
  }

  function handleThesaurus() {
    const word = getSelectedWord();
    setThesaurus({
      word,
      synonyms: word ? lookupWordSynonyms(word) : [],
    });
  }

  function handleWordCount() {
    setCountStats(countWordDocumentStats(editorRoots(), pages.length));
  }

  function handleReadAloud() {
    const roots = editorRoots();
    const sel = window.getSelection()?.toString().trim();
    const text = sel || collectRootsText(roots);
    const ok = speakWordText(text, docLanguage);
    if (!ok) {
      flashActionHint("Nada para ler ou voz indisponível neste dispositivo.");
      return;
    }
    setSpeaking(true);
    const done = () => setSpeaking(false);
    window.speechSynthesis?.addEventListener("end", done, { once: true });
    setTimeout(done, Math.min(120000, Math.max(4000, text.length * 60)));
  }

  function handleStopSpeech() {
    stopWordSpeech();
    setSpeaking(false);
  }

  function handleAccessibility() {
    setA11yIssues(checkWordAccessibility(editorRoots()));
  }

  function handleLanguage(lang: WordDocLanguage) {
    setDocLanguage(lang);
    setWordEditorsLanguage(editorRoots(), lang);
    flashActionHint(
      lang === "pt-BR"
        ? "Idioma: Português (Brasil)"
        : lang === "en-US"
          ? "Language: English"
          : "Idioma: Español"
    );
  }

  function handleNewComment() {
    setCommentDraft("Comentário");
    setCommentOpen(true);
  }

  function applyNewComment() {
    const note = commentDraft.trim() || "Comentário";
    setCommentOpen(false);
    mutateDocument((root) => {
      insertWordComment(root, note);
    });
  }

  function handleToggleComments(show: boolean) {
    setWordCommentsVisible(editorRoots(), show);
    flashActionHint(show ? "Comentários visíveis." : "Comentários ocultos.");
  }

  function handleMarkupMode(mode: WordMarkupMode) {
    setMarkupMode(mode);
    setWordMarkupMode(editorRoots(), mode);
  }

  function handleToggleTrack() {
    setTrackChanges((v) => {
      const next = !v;
      flashActionHint(
        next
          ? "Controle de alterações ativo (use o exemplo de revisão)."
          : "Controle de alterações desativado."
      );
      return next;
    });
  }

  function handleTrackSample() {
    mutateDocument((root) => {
      insertWordTrackedSample(root);
    });
  }

  function handleCompare() {
    flashActionHint(
      "Comparar versões: use o histórico local (Desfazer) neste simulador."
    );
  }

  function handleToggleProtect() {
    setDocProtected((v) => {
      const next = !v;
      flashActionHint(
        next
          ? "Documento protegido — edição restrita."
          : "Documento desprotegido."
      );
      return next;
    });
  }

  function handleToggleInk() {
    setInkHidden((v) => {
      const next = !v;
      setWordInkHidden(editorRoots(), next);
      return next;
    });
  }

  function handleEnsureInk() {
    mutateDocument((root) => {
      ensureDemoInk(root);
    });
  }

  useEffect(() => {
    tituloRef.current = titulo;
  }, [titulo]);

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  useEffect(() => {
    if (!chromeEdit) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        exitChromeEdit();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chromeEdit]);

  useEffect(() => {
    const flush = () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
      }
      void persistRef.current();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, []);

  useEffect(() => {
    const onSel = () => {
      if (ignoreCollapseRef.current) return;
      const roots = bodyRefs.current.filter(
        (el): el is HTMLDivElement => el != null
      );
      const active = roots.find((r) => selectionIsInEditor(r));
      if (!active) {
        savedRange.current = null;
        savedBookmark.current = null;
        savedTextBookmark.current = null;
        setFmt(
          defaultWordSelectionFormat(layoutRef.current.bodyFont || "Calibri")
        );
        return;
      }
      editorRef.current = active;
      rememberRange();
      setFmt(readSelectionFormat());
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [rememberRange]);

  useEffect(() => {
    return () => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
  }, []);

  async function onPickImage(file: File | undefined) {
    if (!file) return;
    const src = await fileToDataUrl(file);
    if (!src) return;
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        `<img class="word-doc-img" src="${src}" alt="" style="width:50%;max-width:100%;height:auto;display:inline" data-wrap="inline" />`
      );
      const imgs = root.querySelectorAll("img");
      const last = imgs[imgs.length - 1];
      if (last instanceof HTMLImageElement) selectObject(last);
    }, "insert");
    setSheet("none");
  }

  function insertTable(
    rows: number,
    cols: number,
    options?: Omit<WordTableInsertOptions, "rows" | "cols">
  ) {
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        wordTableHtml(rows, cols, options)
      );
      const tables = root.querySelectorAll("table");
      const last = tables[tables.length - 1];
      if (last instanceof HTMLTableElement) {
        queueMicrotask(() => {
          selectTable(
            last,
            last.querySelector("td,th") as HTMLTableCellElement | null
          );
        });
      }
    }, "insert");
    setDrawingTable(false);
    setDrawRect(null);
    setSheet("none");
  }

  function insertTableFromDialog(opts: WordTableInsertOptions) {
    insertTable(opts.rows, opts.cols, {
      autofit: opts.autofit,
      fixedWidth: opts.fixedWidth,
    });
  }

  function startDrawTable() {
    setDrawingTable(true);
    setDrawRect(null);
    flashActionHint("Arraste na folha para desenhar a tabela.");
  }

  function updatePageChrome(
    pageIndex: number,
    patch: Partial<WordPageChrome>
  ) {
    const chromes = normalizePageChromes(
      layoutRef.current.pageChromes,
      pages.length,
      layoutRef.current
    ).map((c, i) => (i === pageIndex ? { ...c, ...patch } : c));
    const next = normalizeWordLayout({
      ...layoutRef.current,
      ...mirrorPage0(chromes),
    });
    layoutRef.current = next;
    setLayout(next);
    void persist({ layout: next });
  }

  function insertPageNumber(
    format: WordPageNumFormat,
    where: "footer" | "header" | "cursor"
  ) {
    const pageIndex = activePageRef.current;
    const total = pages.length;
    const html = wordPageNumberHtml(format, pageIndex + 1, total);

    if (where === "cursor") {
      apply((el) => {
        el.focus({ preventScroll: true });
        document.execCommand("insertHTML", false, `${html}&nbsp;`);
        refreshAllPageNumbers();
      }, "insert");
      return;
    }

    const wrapped = `<p style="text-align:center">${html}</p>`;
    if (where === "header") {
      updatePageChrome(pageIndex, {
        headerEnabled: true,
        headerHtml: wrapped,
      });
      setChromeEdit({ page: pageIndex, zone: "header" });
      requestAnimationFrame(() => {
        const el = headerRefs.current[pageIndex];
        if (!el) return;
        el.innerHTML = wrapped;
        el.dataset.ready = "1";
        refreshAllPageNumbers();
        el.focus();
      });
      return;
    }

    updatePageChrome(pageIndex, {
      footerEnabled: true,
      footerHtml: wrapped,
    });
    setChromeEdit({ page: pageIndex, zone: "footer" });
    requestAnimationFrame(() => {
      const el = footerRefs.current[pageIndex];
      if (!el) return;
      el.innerHTML = wrapped;
      el.dataset.ready = "1";
      refreshAllPageNumbers();
      el.focus();
    });
  }

  function addIndependentPage() {
    const htmls = pages.map(
      (p, i) => bodyRefs.current[i]?.innerHTML ?? p.html
    );
    const chromes = collectChromesFromDom();
    const nextPages = [
      ...pages.map((p, i) => ({ id: p.id, html: htmls[i] })),
      { id: newPageId(), html: "<p><br></p>" },
    ];
    const nextChromes = [
      ...normalizePageChromes(chromes, pages.length, layoutRef.current),
      freshPageChrome(),
    ];
    const joined = joinWordPageHtml(nextPages.map((p) => p.html));
    htmlRef.current = joined;
    setPages(nextPages);
    const nextLayout = normalizeWordLayout({
      ...layoutRef.current,
      ...mirrorPage0(nextChromes),
    });
    layoutRef.current = nextLayout;
    setLayout(nextLayout);
    pushHistory(joined);
    queueSave();
    const newIndex = nextPages.length - 1;
    setSheet("none");
    requestAnimationFrame(() => {
      activatePage(newIndex);
      refreshAllPageNumbers();
      sheetRefs.current[newIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
      bodyRefs.current[newIndex]?.focus({ preventScroll: true });
    });
  }

  function insertPageBreak() {
    addIndependentPage();
    flashActionHint("Nova página — cabeçalho e rodapé próprios.");
  }

  function insertBlankPage() {
    addIndependentPage();
    flashActionHint("Página em branco com cabeçalho e rodapé independentes.");
  }

  function syncChromeHtml() {
    const chromes = collectChromesFromDom();
    layoutRef.current = normalizeWordLayout({
      ...layoutRef.current,
      ...mirrorPage0(chromes),
    });
  }

  function exitChromeEdit() {
    syncChromeHtml();
    setLayout(normalizeWordLayout(layoutRef.current));
    setChromeEdit(null);
    queueSave();
    requestAnimationFrame(() => {
      editorRef.current =
        bodyRefs.current[activePageRef.current] ?? null;
      editorRef.current?.focus({ preventScroll: true });
    });
  }

  function enterChromeEdit(
    zone: "header" | "footer",
    pageIndex = activePageRef.current
  ) {
    syncChromeHtml();
    selectObject(null);
    activatePage(pageIndex);
    const chromes = normalizePageChromes(
      layoutRef.current.pageChromes,
      pages.length,
      layoutRef.current
    );
    const cur = chromes[pageIndex] ?? freshPageChrome();
    const raw =
      zone === "header" ? cur.headerHtml : cur.footerHtml;
    const html = chromeHtmlOrEmpty(raw);
    const patch =
      zone === "header"
        ? { headerEnabled: true, headerHtml: html }
        : { footerEnabled: true, footerHtml: html };
    updatePageChrome(pageIndex, patch);
    setChromeEdit({ page: pageIndex, zone });
    flashActionHint(
      zone === "header"
        ? `Editando cabeçalho da página ${pageIndex + 1} — 2 cliques no texto para sair.`
        : `Editando rodapé da página ${pageIndex + 1} — 2 cliques no texto para sair.`
    );
    requestAnimationFrame(() => {
      const el =
        zone === "header"
          ? headerRefs.current[pageIndex]
          : footerRefs.current[pageIndex];
      if (!el) return;
      el.innerHTML = html;
      el.dataset.ready = "1";
      el.focus();
    });
  }

  function applyHeaderTemplate(html: string) {
    const pageIndex = activePageRef.current;
    updatePageChrome(pageIndex, { headerEnabled: true, headerHtml: html });
    setChromeEdit({ page: pageIndex, zone: "header" });
    requestAnimationFrame(() => {
      const el = headerRefs.current[pageIndex];
      if (!el) return;
      el.innerHTML = html;
      el.dataset.ready = "1";
      refreshAllPageNumbers();
      el.focus();
    });
    flashActionHint(
      `Cabeçalho na página ${pageIndex + 1} — 2 cliques no texto para sair.`
    );
  }

  function applyFooterTemplate(html: string) {
    const pageIndex = activePageRef.current;
    updatePageChrome(pageIndex, { footerEnabled: true, footerHtml: html });
    setChromeEdit({ page: pageIndex, zone: "footer" });
    requestAnimationFrame(() => {
      const el = footerRefs.current[pageIndex];
      if (!el) return;
      el.innerHTML = html;
      el.dataset.ready = "1";
      refreshAllPageNumbers();
      el.focus();
    });
    flashActionHint(
      `Rodapé na página ${pageIndex + 1} — 2 cliques no texto para sair.`
    );
  }

  function setHeaderEnabled(enable: boolean) {
    const pageIndex = activePageRef.current;
    if (!enable) {
      syncChromeHtml();
      setChromeEdit((c) =>
        c?.page === pageIndex && c.zone === "header" ? null : c
      );
      updatePageChrome(pageIndex, { headerEnabled: false });
      const el = headerRefs.current[pageIndex];
      if (el) el.innerHTML = "";
      return;
    }
    enterChromeEdit("header", pageIndex);
  }

  function setFooterEnabled(enable: boolean) {
    const pageIndex = activePageRef.current;
    if (!enable) {
      syncChromeHtml();
      setChromeEdit((c) =>
        c?.page === pageIndex && c.zone === "footer" ? null : c
      );
      updatePageChrome(pageIndex, { footerEnabled: false });
      const el = footerRefs.current[pageIndex];
      if (el) el.innerHTML = "";
      return;
    }
    enterChromeEdit("footer", pageIndex);
  }

  function toggleDropCap(enable: boolean) {
    apply((root) => {
      const ok = enable ? applyWordDropCap(root) : removeWordDropCap(root);
      if (!ok) {
        flashActionHint(
          enable
            ? "Coloque o cursor em um parágrafo com texto."
            : "Não há letra capitular neste parágrafo."
        );
      }
    }, "block");
  }

  function insertShape(kind: WordShapeKind) {
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand("insertHTML", false, wordShapeHtml(kind));
      const shapes = root.querySelectorAll(".word-shape");
      const last = shapes[shapes.length - 1];
      if (last instanceof HTMLElement) selectObject(last);
    }, "insert");
    setSheet("none");
  }

  function insertTextBox(templateId?: string) {
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        wordTextBoxHtml(templateId ?? "simple")
      );
      const boxes = root.querySelectorAll(".word-textbox, .word-shape");
      const last = boxes[boxes.length - 1];
      if (last instanceof HTMLElement) selectObject(last);
    }, "insert");
    setSheet("none");
  }

  function insertWordArt(style: "fill" | "outline" | "gradient" = "fill") {
    const styles: Record<typeof style, string> = {
      fill: "font-family:Impact,Arial Black,sans-serif;font-size:28pt;color:#5b9bd5;font-weight:700",
      outline:
        "font-family:Impact,Arial Black,sans-serif;font-size:28pt;color:transparent;-webkit-text-stroke:1.5px #2b579a;font-weight:700",
      gradient:
        "font-family:Impact,Arial Black,sans-serif;font-size:28pt;font-weight:700;background:linear-gradient(180deg,#5b9bd5,#2b579a);-webkit-background-clip:text;background-clip:text;color:transparent",
    };
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        `<span class="word-wordart" style="${styles[style]}">WordArt</span>&nbsp;`
      );
    }, "insert");
    setSheet("none");
  }

  function insertDateTime() {
    const label = new Date().toLocaleString("pt-BR", {
      dateStyle: "long",
      timeStyle: "short",
    });
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        `<span class="word-datetime" contenteditable="false">${label}</span>&nbsp;`
      );
    }, "insert");
    setSheet("none");
  }

  function applyLink(url: string) {
    if (!url.trim()) return;
    apply(() => exec("createLink", url.trim()));
  }

  function abrirSalvarComo() {
    setSaveName(titulo);
    setSaveKind("docx");
    setSaveError("");
    setSheet("save");
  }

  async function salvarNoDispositivo() {
    setSaveError("");
    setSaveBusy(true);
    try {
      await persist();
      const name = safeDocName(saveName || titulo);
      if (saveKind === "pdf") {
        const sheets = sheetRefs.current.filter(Boolean) as HTMLElement[];
        if (!sheets.length) throw new Error("folha");
        await exportPagesToPdf(sheets, `${name}.pdf`, layout);
      } else {
        const inner = collectJoinedHtml();
        const built = buildWordExportBlob(saveKind, {
          titulo: saveName || titulo,
          innerHtml: inner,
          layout,
        });
        if (!built) throw new Error("tipo");
        downloadBlob(`${name}.${built.filenameExt}`, built.blob);
      }
      setSheet("none");
    } catch {
      setSaveError("Não foi possível salvar. Tente de novo.");
    } finally {
      setSaveBusy(false);
    }
  }

  function clearTableSelection() {
    setSelectedTable((prev) => {
      if (prev) prev.classList.remove("word-table-on");
      return null;
    });
    setTableCell(null);
  }

  function selectTable(
    table: HTMLTableElement | null,
    cell: HTMLTableCellElement | null = null
  ) {
    if (table) {
      setSelectedObj((prev) => {
        if (prev) prev.classList.remove("word-obj-on");
        return null;
      });
      setSelectedTable((prev) => {
        if (prev && prev !== table) prev.classList.remove("word-table-on");
        return table;
      });
      table.classList.add("word-table-on");
      setTableCell(cell);
      return;
    }
    clearTableSelection();
  }

  function selectObject(el: HTMLElement | null) {
    if (el) clearTableSelection();
    setSelectedObj((prev) => {
      if (prev && prev !== el) prev.classList.remove("word-obj-on");
      return el;
    });
    if (el) el.classList.add("word-obj-on");
  }

  function bumpTableEdit() {
    bumpPicture();
  }

  function removeSelectedObject() {
    const el = selectedObj;
    if (!el) return;
    selectObject(null);
    removeWordObject(el);
    htmlRef.current = collectJoinedHtml();
    pushHistory(htmlRef.current);
    queueSave();
  }

  useEffect(() => {
    function onSel() {
      /* table-selectionchange */
      const sel = window.getSelection();
      const node = sel?.anchorNode;
      if (!node) return;
      const el = node instanceof Element ? node : node.parentElement;
      const table = findWordTable(el);
      if (!table) return;
      if (selectedTable && selectedTable !== table) return;
      const cell = findWordTableCell(el);
      if (!selectedTable) {
        selectTable(table, cell);
        return;
      }
      if (cell) setTableCell(cell);
    }
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [selectedTable]);

  function bumpPicture() {
    setPicRev((n) => n + 1);
    htmlRef.current = collectJoinedHtml();
    pushHistory(htmlRef.current);
    queueSave();
  }

  const undoEditorRef = useRef(undoEditor);
  const redoEditorRef = useRef(redoEditor);
  undoEditorRef.current = undoEditor;
  redoEditorRef.current = redoEditor;

  useEffect(() => {
    if (!historyMenuOpen) return;
    function close(e: MouseEvent) {
      const t = e.target as Element | null;
      if (t?.closest("[data-word-ribbon-menu]")) return;
      if (t?.closest('[aria-label="Histórico de alterações"]')) return;
      setHistoryMenuOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [historyMenuOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redoEditorRef.current();
        else undoEditorRef.current();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redoEditorRef.current();
        return;
      }
      if (e.key !== "Delete" && e.key !== "Backspace") return;
      if (!selectedObj) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [contenteditable=true]")) {
        if (
          selectedObj.classList.contains("word-textbox") &&
          t &&
          selectedObj.contains(t)
        ) {
          return;
        }
        if (t?.closest(".word-studio-chrome input, .word-studio-chrome textarea")) {
          return;
        }
      }
      e.preventDefault();
      removeSelectedObject();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedObj]);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const d = objDrag.current;
      const root = editorRef.current;
      if (!d || !root) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (!d.moved && Math.hypot(dx, dy) < 5) return;
      d.moved = true;
      if (d.freeImageFlow && d.el instanceof HTMLImageElement) {
        d.el.style.opacity = "0.55";
        d.el.style.pointerEvents = "none";
      } else {
        applyWordObjectOffset(root, d.el, d.origLeft + dx, d.origTop + dy);
      }
      e.preventDefault();
    }

    function onUp(e: PointerEvent) {
      const d = objDrag.current;
      const root = editorRef.current;
      objDrag.current = null;
      if (!d || !root) return;
      d.el.style.opacity = "";
      d.el.style.pointerEvents = "";
      if (!d.moved) return;
      if (d.freeImageFlow && d.el instanceof HTMLImageElement) {
        const ok = moveWordImageToPoint(root, d.el, e.clientX, e.clientY);
        if (ok) bumpPicture();
        return;
      }
      bumpPicture();
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      className="word-studio relative flex h-full max-h-[100dvh] flex-col overflow-hidden bg-[#1b4f8a] text-[#222]"
      onPointerDownCapture={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest(".word-studio-chrome, .word-studio-sheet")) {
          ignoreCollapseRef.current = true;
          rememberRange();
          return;
        }
        if (t.closest("[data-word-object-handles]")) {
          ignoreCollapseRef.current = true;
          return;
        }
        if (t.closest(".word-studio-page")) {
          ignoreCollapseRef.current = false;
        }
      }}
    >
      <style>{`
        @media print {
          .word-studio-chrome, .word-studio-sheet { display: none !important; }
          .word-studio { background: white !important; height: auto !important; }
          .word-studio-scroll { overflow: visible !important; background: white !important; padding: 0 !important; }
          .word-studio-page { box-shadow: none !important; margin: 0 !important; width: auto !important; min-height: auto !important; }
        }
        .word-studio-page h1, .word-studio-page h2, .word-studio-page h3 {
          font-family: ${layout.headingFont}, Calibri, sans-serif;
          color: ${layout.headingColor};
          ${(() => {
            const e = layout.themeEffect ?? "none";
            if (e === "subtle")
              return "text-shadow: 0 1px 0 rgba(0,0,0,0.12); letter-spacing: 0.01em;";
            if (e === "moderate")
              return "text-shadow: 1px 1px 0 rgba(0,0,0,0.18); letter-spacing: 0.02em;";
            if (e === "intense")
              return "text-shadow: 2px 2px 0 rgba(0,0,0,0.22); letter-spacing: 0.04em;";
            return "";
          })()}
        }
        .word-studio-page h3 {
          font-size: 14pt;
          font-weight: 600;
          font-style: italic;
        }
        .word-studio-page [contenteditable] p {
          line-height: ${
            layout.paragraphSpacing === "tight"
              ? 1
              : layout.paragraphSpacing === "compact"
                ? 1.15
                : layout.paragraphSpacing === "relaxed"
                  ? 1.75
                  : layout.paragraphSpacing === "double"
                    ? 2
                    : layout.paragraphSpacing === "no_space"
                      ? 1.15
                      : 1.5
          };
          margin-top: ${
            layout.paragraphSpacing === "no_space" ||
            layout.paragraphSpacing === "tight"
              ? "0"
              : layout.paragraphSpacing === "compact"
                ? "0.2em"
                : layout.paragraphSpacing === "relaxed"
                  ? "0.7em"
                  : layout.paragraphSpacing === "double"
                    ? "0.9em"
                    : "0.55em"
          };
          margin-bottom: ${
            layout.paragraphSpacing === "no_space" ||
            layout.paragraphSpacing === "tight"
              ? "0"
              : layout.paragraphSpacing === "compact"
                ? "0.2em"
                : layout.paragraphSpacing === "relaxed"
                  ? "0.7em"
                  : layout.paragraphSpacing === "double"
                    ? "0.9em"
                    : "0.55em"
          };
        }
        .word-studio-page .word-toc {
          border: 1px solid #c5d3e8;
          background: #f7faff;
          padding: 10px 12px;
          margin: 0 0 12px;
        }
        .word-studio-page .word-toc-title {
          margin: 0 0 6px;
          font-size: 12pt;
        }
        .word-studio-page .word-toc a {
          color: #1b4f8a;
          text-decoration: none;
        }
        .word-studio-page .word-show-marks p::after,
        .word-studio-page .word-show-marks h1::after,
        .word-studio-page .word-show-marks h2::after,
        .word-studio-page .word-show-marks h3::after,
        .word-studio-page .word-show-marks li::after {
          content: "¶";
          color: #5b9bd5;
          font-size: 0.85em;
          margin-left: 2px;
          user-select: none;
        }
        .word-studio-page .word-show-marks {
          caret-color: #2b579a;
        }
        .word-studio-capturing .page-break,
        .word-studio-capturing .word-page-filler {
          display: none !important;
          height: 0 !important;
          margin: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
        }
        .word-studio-capturing .word-blank-page {
          min-height: 0 !important;
          height: auto !important;
        }
        .word-studio-page .page-break {
          display: block !important;
          box-sizing: border-box;
          height: 1.75rem !important;
          margin: 1.75rem calc(-1 * var(--word-page-pad, 32px)) !important;
          width: calc(100% + 2 * var(--word-page-pad, 32px)) !important;
          max-width: none !important;
          border: none !important;
          border-top: none !important;
          background: #cfcfcf !important;
          box-shadow:
            0 -1px 0 #c4c4c4,
            0 1px 0 #c4c4c4,
            0 -14px 18px -14px rgba(0, 0, 0, 0.4),
            0 14px 18px -14px rgba(0, 0, 0, 0.34) !important;
          pointer-events: none;
          user-select: none;
          page-break-after: always;
          break-after: page;
        }
        .word-studio-page .word-page-filler {
          display: block !important;
          box-sizing: border-box;
          width: 100%;
          pointer-events: none;
          user-select: none;
        }
        .word-studio-page .word-blank-page {
          box-sizing: border-box;
          min-height: calc(
            var(--word-page-h, 420px) - var(--word-page-pad-t, 32px) -
              var(--word-page-pad-b, 32px)
          );
          width: 100%;
        }
        .word-studio-page .word-header,
        .word-studio-page .word-footer {
          font-size: 10pt;
          color: #555;
          min-height: 2rem;
          outline: none;
          position: relative;
        }
        .word-studio-page .word-header:not(.word-chrome-hidden) {
          border-bottom: 1px dashed #c5d3e8;
          margin-bottom: 10px;
          padding-bottom: 6px;
        }
        .word-studio-page .word-footer:not(.word-chrome-hidden) {
          border-top: 1px dashed #c5d3e8;
          margin-top: 10px;
          padding-top: 6px;
        }
        .word-studio-page .word-chrome-hidden {
          opacity: 0;
          border: none !important;
          margin: 0 !important;
          padding: 0 !important;
          min-height: 1.15rem;
          background: transparent !important;
          box-shadow: none !important;
        }
        .word-studio-page .word-chrome-hidden::before,
        .word-studio-page .word-chrome-hidden::after {
          content: none !important;
          display: none !important;
        }
        .word-studio-page .word-chrome-idle {
          cursor: default;
          opacity: 1;
        }
        .word-studio-page .word-chrome-idle:empty::before {
          content: attr(data-placeholder);
          color: #9aa8bc;
          font-size: 10px;
          font-style: italic;
          pointer-events: none;
        }
        .word-studio-page .word-chrome-active {
          opacity: 1;
          background: #f7faff;
          box-shadow: inset 0 0 0 1px #9bb7d4;
          border-radius: 2px;
          padding-left: 4px;
          padding-right: 4px;
        }
        .word-studio-page .word-chrome-active::after {
          content: attr(data-chrome-label);
          position: absolute;
          right: 0;
          top: -0.95rem;
          font-size: 9px;
          font-weight: 700;
          color: #2b579a;
          letter-spacing: 0.02em;
        }
        .word-studio-page .word-body-dimmed {
          opacity: 0.45;
        }
        .word-studio-page .word-dropcap {
          float: left;
          font-size: 3.2em;
          line-height: 0.85;
          font-weight: 700;
          padding: 0 0.08em 0 0;
          margin: 0 0.06em 0 0;
        }
        .word-studio-page .word-page-num {
          display: inline-block;
          min-width: 1ch;
          font-variant-numeric: tabular-nums;
          user-select: none;
        }
        .word-studio-page.word-drawing-table {
          cursor: crosshair;
        }
        .word-studio-page .word-shape {
          user-select: none;
          cursor: grab;
          touch-action: none;
        }
        .word-studio-page .word-obj-on {
          outline: 2px solid #2b579a;
          outline-offset: 2px;
          cursor: grab;
          touch-action: none;
        }
        .word-studio-page .word-table-on {
          outline: 2px solid #2b579a;
          outline-offset: 2px;
        }
        .word-studio-capturing .word-table-on {
          outline: none !important;
        }
        .word-studio-capturing [data-word-table-chrome] {
          display: none !important;
        }
        .word-studio-page .word-obj-on:active {
          cursor: grabbing;
        }
        .word-studio-chrome {
          user-select: none;
          -webkit-user-select: none;
        }
        .word-studio-capturing .word-obj-on {
          outline: none !important;
          outline-offset: 0 !important;
        }
        .word-studio-capturing [data-word-object-handles] {
          display: none !important;
        }
        .word-studio-ruler {
          box-shadow: 0 1px 0 #bbb;
        }
        @media print {
          .word-studio-ruler {
            display: none !important;
          }
        }
        .word-studio-page [contenteditable] {
          position: relative;
        }
        .word-studio-page [contenteditable] .word-shading {
          -webkit-box-decoration-break: clone;
          box-decoration-break: clone;
          padding: 0.18em 0.1em;
          border-radius: 0;
          line-height: inherit;
          vertical-align: baseline;
        }
      `}</style>

      {(!keyboardOpen || sheet !== "none") && (
        <div className="word-studio-chrome shrink-0 bg-[#2b579a] text-white">
          <div className="flex items-center gap-2 px-2 py-1">
            <button
              type="button"
              className="shrink-0 rounded px-1.5 text-lg leading-none text-white/80"
              aria-label="Voltar"
              onClick={() => {
                void persist();
                router.push("/aprender/computador/word-online");
              }}
            >
              ←
            </button>
            <div className="relative flex shrink-0 items-center gap-0 border-r border-white/25 pr-2.5">
              <button
                type="button"
                title="Desfazer (Ctrl+Z)"
                aria-label="Desfazer"
                disabled={!canUndo}
                className="flex h-7 w-7 items-center justify-center rounded text-white hover:bg-white/15 disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent"
                onPointerDown={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
                onClick={undoEditor}
              >
                <UndoArrowIcon />
              </button>
              <div className="relative">
                <button
                  type="button"
                  title="Histórico de alterações"
                  aria-label="Histórico de alterações"
                  aria-expanded={historyMenuOpen}
                  disabled={historyRef.current.stack.length <= 1}
                  className="flex h-7 w-4 items-center justify-center rounded text-white hover:bg-white/15 disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent"
                  onPointerDown={(e) => e.preventDefault()}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setHistoryMenuOpen((v) => !v)}
                >
                  <HistoryChevronIcon />
                </button>
                {historyMenuOpen ? (
                  <div
                    className="absolute left-0 top-full z-50 mt-1 max-h-56 min-w-[11rem] overflow-y-auto rounded border border-[#c5c5c5] bg-white py-1 shadow-xl"
                    data-word-ribbon-menu
                  >
                    <p className="px-2.5 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                      Histórico (até {WORD_HISTORY_LIMIT})
                    </p>
                    {historyRef.current.stack.map((_, i) => {
                      const stepsBack = historyRef.current.index - i;
                      if (stepsBack < 0) return null;
                      const label =
                        stepsBack === 0
                          ? "Estado atual"
                          : stepsBack === 1
                            ? "Desfazer 1 ação"
                            : `Desfazer ${stepsBack} ações`;
                      return (
                        <button
                          key={i}
                          type="button"
                          className={`block w-full px-2.5 py-1.5 text-left text-[11px] ${
                            i === historyRef.current.index
                              ? "bg-[#c5d3e8] font-semibold text-[#1b4f8a]"
                              : "text-[#333] hover:bg-[#eee]"
                          }`}
                          onPointerDown={(e) => e.preventDefault()}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            jumpHistory(i);
                            setHistoryMenuOpen(false);
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                    {historyRef.current.index <
                    historyRef.current.stack.length - 1 ? (
                      <>
                        <div className="my-1 border-t border-[#ddd]" />
                        <p className="px-2.5 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                          Refazer
                        </p>
                        {historyRef.current.stack.map((_, i) => {
                          if (i <= historyRef.current.index) return null;
                          const steps =
                            i - historyRef.current.index;
                          return (
                            <button
                              key={`r-${i}`}
                              type="button"
                              className="block w-full px-2.5 py-1.5 text-left text-[11px] text-[#333] hover:bg-[#eee]"
                              onPointerDown={(e) => e.preventDefault()}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                jumpHistory(i);
                                setHistoryMenuOpen(false);
                              }}
                            >
                              {steps === 1
                                ? "Refazer 1 ação"
                                : `Refazer ${steps} ações`}
                            </button>
                          );
                        })}
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                title="Refazer (Ctrl+Y)"
                aria-label="Refazer"
                disabled={!canRedo}
                className="flex h-7 w-7 items-center justify-center rounded text-white hover:bg-white/15 disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent"
                onPointerDown={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
                onClick={redoEditor}
              >
                <RedoArrowIcon />
              </button>
            </div>
            <input
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                queueSave();
              }}
              onBlur={() => void persist({ titulo })}
              className="min-w-0 flex-1 bg-transparent pl-1 text-sm font-semibold outline-none placeholder:text-white/50"
              aria-label="Título do documento"
              placeholder="Documento sem título"
            />
            <WordToolSearch
              onPick={(item: WordToolSearchItem) => {
                rememberRange();
                selectObject(null);
                clearTableSelection();
                setSheet("none");
                setTab(item.tab);
                if (item.insertFocus) {
                  setInsertFocusTool(item.insertFocus);
                }
                if (item.tab === "referencia") {
                  setRefFocusTool(item.id);
                }
                if (item.tab === "revisao") {
                  setReviewFocusTool(item.id);
                }
              }}
            />
            <button
              type="button"
              onClick={abrirSalvarComo}
              className="shrink-0 rounded px-2 py-1 text-[11px] font-semibold text-white/90 hover:bg-white/15"
              title="Salvar no dispositivo"
              aria-label="Salvar no dispositivo"
            >
              Salvar
            </button>
          </div>
          <div className="flex gap-0.5 overflow-x-auto px-2 text-[11px] font-semibold">
            {(
              [
                ["file", "Arquivo"],
                ["inicio", "Início"],
                ["inserir", "Inserir"],
                ["design", "Design"],
                ["layout", "Layout"],
                ["referencia", "Referência"],
                ["revisao", "Revisão"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onPointerDown={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  rememberRange();
                  if (id !== "layout") {
                    selectObject(null);
                  }
                  clearTableSelection();
                  if (id === "file") setSheet("save");
                  else {
                    setSheet("none");
                    setTab(id);
                  }
                }}
                className={`rounded-t-md px-2 py-1 ${
                  (id !== "file" && tab === id && sheet === "none") ||
                  (id === "file" && (sheet === "file" || sheet === "save"))
                    ? "bg-[#f3f3f3] text-[#2b579a]"
                    : "text-white/80"
                }`}
              >
                {label}
              </button>
            ))}
            {selectedTable ? (
              <span className="rounded-t-md bg-[#f3f3f3] px-2 py-1 text-[#2b579a]">
                Layout tabela
              </span>
            ) : selectedObj &&
              tab !== "layout" &&
              tab !== "referencia" &&
              tab !== "revisao" ? (
              <span className="rounded-t-md bg-[#f3f3f3] px-2 py-1 text-[#2b579a]">
                {selectedObj instanceof HTMLImageElement
                  ? "Formato da Imagem"
                  : "Formato de Forma"}
              </span>
            ) : null}
          </div>
        </div>
      )}

      {!keyboardOpen && !selectedObj && !selectedTable && tab === "inicio" && sheet === "none" && (
        <WordHomeRibbon
          fmt={fmt}
          customStyles={layout.customStyles ?? []}
          onCreateStyle={createCustomStyle}
          apply={apply}
        />
      )}

      {!keyboardOpen && !selectedObj && !selectedTable && tab === "inserir" && sheet === "none" && (
        <WordInsertRibbon
          onGallery={() => imageInputRef.current?.click()}
          onCamera={() => cameraInputRef.current?.click()}
          onTable={insertTable}
          onInsertTableDialog={() => setInsertTableOpen(true)}
          onDrawTable={startDrawTable}
          onPageBreak={insertPageBreak}
          onBlankPage={insertBlankPage}
          onHeader={setHeaderEnabled}
          onFooter={setFooterEnabled}
          onApplyHeaderTemplate={applyHeaderTemplate}
          onApplyFooterTemplate={applyFooterTemplate}
          onPageNumber={insertPageNumber}
          onDropCap={toggleDropCap}
          onShape={insertShape}
          onLink={applyLink}
          onTextBox={insertTextBox}
          onWordArt={insertWordArt}
          onDateTime={insertDateTime}
          headerEnabled={activeChrome.headerEnabled}
          footerEnabled={activeChrome.footerEnabled}
          drawingTable={drawingTable}
          focusTool={insertFocusTool}
          onFocusToolConsumed={() => setInsertFocusTool(null)}
        />
      )}

      {!keyboardOpen && !selectedObj && !selectedTable && tab === "design" && sheet === "none" && (
        <WordDesignRibbon
          layout={layout}
          onChange={patchLayout}
          onHint={flashActionHint}
        />
      )}

      {!keyboardOpen && !selectedTable && tab === "layout" && sheet === "none" && (
        <WordPageSetup
          layout={layout}
          onChange={patchLayout}
          selectedObj={selectedObj}
          getEditorRoots={() =>
            bodyRefs.current.filter(
              (el): el is HTMLDivElement => el != null
            )
          }
          onSelectObject={(el) => {
            selectObject(el);
            if (el) setTab("layout");
          }}
          onObjectChange={bumpPicture}
        />
      )}

      {!keyboardOpen && !selectedTable && tab === "referencia" && sheet === "none" && (
        <WordReferencesRibbon
          onInsertToc={() => handleToc(false)}
          onUpdateToc={() => handleToc(true)}
          onMarkHeading={handleMarkHeading}
          onInsertFootnote={() => handleFootnote("footnote")}
          onInsertEndnote={() => handleFootnote("endnote")}
          onNextFootnote={handleNextFootnote}
          onShowFootnotes={handleShowFootnotes}
          onInsertCitation={handleInsertCitation}
          onInsertBibliography={handleBibliography}
          onInsertCaption={handleInsertCaption}
          onInsertFiguresIndex={handleFiguresIndex}
          onDeleteCaption={handleDeleteCaption}
          focusTool={refFocusTool}
          onFocusToolConsumed={() => setRefFocusTool(null)}
        />
      )}

      {!keyboardOpen && !selectedTable && tab === "revisao" && sheet === "none" && (
        <WordReviewRibbon
          language={docLanguage}
          markupMode={markupMode}
          trackOn={trackChanges}
          protectedDoc={docProtected}
          inkHidden={inkHidden}
          speaking={speaking}
          onSpellcheck={handleSpellcheck}
          onThesaurus={handleThesaurus}
          onWordCount={handleWordCount}
          onReadAloud={handleReadAloud}
          onStopSpeech={handleStopSpeech}
          onAccessibility={handleAccessibility}
          onLanguage={handleLanguage}
          onNewComment={handleNewComment}
          onToggleComments={handleToggleComments}
          onMarkupMode={handleMarkupMode}
          onToggleTrack={handleToggleTrack}
          onInsertTrackSample={handleTrackSample}
          onCompare={handleCompare}
          onToggleProtect={handleToggleProtect}
          onToggleInk={handleToggleInk}
          onEnsureInk={handleEnsureInk}
          focusTool={reviewFocusTool}
          onFocusToolConsumed={() => setReviewFocusTool(null)}
        />
      )}

      {selectedObj instanceof HTMLImageElement &&
        sheet === "none" &&
        tab !== "layout" &&
        tab !== "referencia" &&
        tab !== "revisao" && (
        <WordPictureRibbon
          img={selectedObj}
          onChange={bumpPicture}
          onRemove={removeSelectedObject}
        />
      )}
      {selectedObj &&
        isWordShapeObject(selectedObj) &&
        sheet === "none" &&
        tab !== "layout" &&
        tab !== "referencia" &&
        tab !== "revisao" && (
          <WordShapeFormatRibbon
            el={selectedObj}
            onChange={bumpPicture}
            onRemove={removeSelectedObject}
            onInsertShape={() => {
              selectObject(null);
              setTab("inserir");
              flashActionHint("Abra Formas em Inserir para adicionar outra.");
            }}
          />
        )}
      {selectedTable && sheet === "none" && (
        <WordTableLayoutRibbon
          table={selectedTable}
          cell={tableCell}
          onChange={bumpTableEdit}
          onDeleted={() => {
            clearTableSelection();
            bumpTableEdit();
          }}
        />
      )}
      {selectedTable && sheet === "none" ? (
        <WordTableChrome table={selectedTable} onChange={bumpTableEdit} />
      ) : null}
      {selectedObj && editorRef.current && sheet === "none" ? (
        <WordObjectHandles
          target={selectedObj}
          root={editorRef.current}
          onChange={bumpPicture}
        />
      ) : null}

      <div className="word-studio-scroll relative z-0 min-h-0 flex-1 overflow-y-auto bg-[#cfcfcf] px-2 py-3">
        <div
          ref={measureRef}
          className="mx-auto w-full"
          style={{ maxWidth: `${pageW}mm` }}
        >
          {!keyboardOpen && sheet === "none" ? (
            <div className="word-studio-chrome sticky top-0 z-30 -mx-0 mb-0 bg-[#cfcfcf] pb-0">
              <WordRuler
                pagePadLeftPx={pageBox.padL}
                pagePadRightPx={pageBox.padR}
                contentWidthCm={Math.max(
                  1,
                  pageW / 10 - marginSides.left - marginSides.right
                )}
                editorRef={editorRef}
                onChange={() => {
                  htmlRef.current = collectJoinedHtml();
                  queueSave();
                }}
              />
            </div>
          ) : null}
          {pages.map((page, pageIndex) => {
            const chrome = pageChromes[pageIndex] ?? freshPageChrome();
            return (
              <WordPageSheet
                key={page.id}
                pageIndex={pageIndex}
                pageCount={pages.length}
                pageId={page.id}
                chrome={chrome}
                layout={layout}
                pageBox={pageBox}
                chromeEdit={chromeEdit}
                drawingTable={drawingTable}
                bodyDimmed={chromeEdit !== null}
                bodyLocked={docProtected}
                sheetRef={(el) => {
                  sheetRefs.current[pageIndex] = el;
                }}
                bodyRef={(el) => {
                  bodyRefs.current[pageIndex] = el;
                  if (pageIndex === activePageRef.current) {
                    editorRef.current = el;
                  }
                }}
                headerRef={(el) => {
                  headerRefs.current[pageIndex] = el;
                }}
                footerRef={(el) => {
                  footerRefs.current[pageIndex] = el;
                }}
                onActivate={() => activatePage(pageIndex)}
                onEnterChrome={(zone) => enterChromeEdit(zone, pageIndex)}
                onChromeInput={(zone, html) => {
                  const chromes = normalizePageChromes(
                    layoutRef.current.pageChromes,
                    pages.length,
                    layoutRef.current
                  );
                  const next = chromes.map((c, i) =>
                    i === pageIndex
                      ? zone === "header"
                        ? {
                            ...c,
                            headerEnabled: true,
                            headerHtml: html,
                          }
                        : {
                            ...c,
                            footerEnabled: true,
                            footerHtml: html,
                          }
                      : c
                  );
                  layoutRef.current = normalizeWordLayout({
                    ...layoutRef.current,
                    ...mirrorPage0(next),
                  });
                  queueSave();
                }}
                onBodyInput={() => {
                  htmlRef.current = collectJoinedHtml();
                  setFmt(readSelectionFormat());
                  refreshAllPageNumbers();
                  scheduleHistoryPush();
                  queueSave();
                  if (
                    selectedObj &&
                    !bodyRefs.current.some((b) => b?.contains(selectedObj))
                  ) {
                    selectObject(null);
                  }
                }}
                onBodyPointerUp={rememberRange}
                onBodyKeyUp={rememberRange}
                onBodyDoubleClick={() => {
                  if (chromeEdit) exitChromeEdit();
                }}
                onBodyPointerDown={(e) => {
                  activatePage(pageIndex);
                  const obj = findWordObject(e.target);
                  if (obj) {
                    e.preventDefault();
                    selectObject(obj);
                    const root = bodyRefs.current[pageIndex];
                    if (!root) return;

                    const isImg = obj instanceof HTMLImageElement;
                    const freeWrap =
                      isImg && isWordImageFree(obj.dataset.wrap);
                    const alreadyFree = obj.style.position === "absolute";

                    if (isImg && !freeWrap && !alreadyFree) {
                      objDrag.current = {
                        el: obj,
                        startX: e.clientX,
                        startY: e.clientY,
                        origLeft: 0,
                        origTop: 0,
                        moved: false,
                        freeImageFlow: true,
                      };
                      return;
                    }

                    ensureWordObjectFree(root, obj);
                    objDrag.current = {
                      el: obj,
                      startX: e.clientX,
                      startY: e.clientY,
                      origLeft: Number.parseFloat(obj.style.left) || 0,
                      origTop: Number.parseFloat(obj.style.top) || 0,
                      moved: false,
                      freeImageFlow: false,
                    };
                    return;
                  }
                  const tableHit = findWordTable(e.target);
                  if (tableHit) {
                    selectTable(tableHit, findWordTableCell(e.target));
                    return;
                  }
                  selectObject(null);
                  clearTableSelection();
                }}
                drawRect={
                  drawingTable && tableDraw.current?.pageIndex === pageIndex
                    ? drawRect
                    : null
                }
                onSheetPointerDown={(e) => {
                  if (!drawingTable) return;
                  const pageEl = sheetRefs.current[pageIndex];
                  if (!pageEl) return;
                  e.preventDefault();
                  const r = pageEl.getBoundingClientRect();
                  const x = e.clientX - r.left;
                  const y = e.clientY - r.top;
                  tableDraw.current = {
                    startX: x,
                    startY: y,
                    active: true,
                    pageIndex,
                  };
                  setDrawRect({ x, y, w: 0, h: 0 });
                  pageEl.setPointerCapture(e.pointerId);
                }}
                onSheetPointerMove={(e) => {
                  if (!drawingTable || !tableDraw.current?.active) return;
                  if (tableDraw.current.pageIndex !== pageIndex) return;
                  const pageEl = sheetRefs.current[pageIndex];
                  if (!pageEl) return;
                  const r = pageEl.getBoundingClientRect();
                  const x = e.clientX - r.left;
                  const y = e.clientY - r.top;
                  const { startX, startY } = tableDraw.current;
                  setDrawRect({
                    x: Math.min(startX, x),
                    y: Math.min(startY, y),
                    w: Math.abs(x - startX),
                    h: Math.abs(y - startY),
                  });
                }}
                onSheetPointerUp={(e) => {
                  if (!drawingTable || !tableDraw.current?.active) return;
                  if (tableDraw.current.pageIndex !== pageIndex) return;
                  const pageEl = sheetRefs.current[pageIndex];
                  if (pageEl?.hasPointerCapture(e.pointerId)) {
                    pageEl.releasePointerCapture(e.pointerId);
                  }
                  const { startX, startY } = tableDraw.current;
                  const r = pageEl?.getBoundingClientRect();
                  tableDraw.current = null;
                  setDrawRect(null);
                  setDrawingTable(false);
                  if (!r) return;
                  const x = e.clientX - r.left;
                  const y = e.clientY - r.top;
                  const w = Math.abs(x - startX);
                  const h = Math.abs(y - startY);
                  if (w < 24 || h < 18) {
                    flashActionHint("Área muito pequena. Arraste de novo.");
                    return;
                  }
                  const cols = Math.max(1, Math.min(8, Math.round(w / 48)));
                  const rows = Math.max(1, Math.min(8, Math.round(h / 32)));
                  insertTable(rows, cols);
                }}
                onSheetPointerCancel={() => {
                  tableDraw.current = null;
                  setDrawRect(null);
                  setDrawingTable(false);
                }}
              />
            );
          })}
        </div>
      </div>

      {selectHint || actionHint ? (
        <div
          className="pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 w-[min(100%-1.5rem,20rem)] -translate-x-1/2 rounded-lg bg-[#2b579a] px-3 py-2 text-center text-sm font-medium text-white shadow-lg"
          role="status"
        >
          {actionHint || "Selecione o que quer alterar."}
        </div>
      ) : null}

      <WordInsertTableDialog
        open={insertTableOpen}
        onClose={() => setInsertTableOpen(false)}
        onConfirm={insertTableFromDialog}
      />
      <ConfirmDialog
        open={commentOpen}
        title="Novo comentário"
        confirmLabel="Inserir"
        cancelLabel="Voltar"
        destructive={false}
        message={
          <label className="mt-1 block text-xs">
            Texto
            <input
              className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm text-foreground"
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              autoFocus
            />
          </label>
        }
        onCancel={() => setCommentOpen(false)}
        onConfirm={applyNewComment}
      />

      {countStats ? (
        <WordCountDialog stats={countStats} onClose={() => setCountStats(null)} />
      ) : null}
      {a11yIssues ? (
        <WordA11yDialog
          issues={a11yIssues}
          onClose={() => setA11yIssues(null)}
        />
      ) : null}
      {thesaurus ? (
        <WordThesaurusDialog
          word={thesaurus.word}
          synonyms={thesaurus.synonyms}
          onClose={() => setThesaurus(null)}
          onPick={(s) => {
            if (replaceSelectedText(s)) {
              const joined = collectJoinedHtml();
              htmlRef.current = joined;
              pushHistory(joined);
              queueSave();
            }
            setThesaurus(null);
          }}
        />
      ) : null}

      {sheet !== "none" && (
        <FileBackstage
          mode={sheet}
          titulo={titulo}
          saveName={saveName}
          saveKind={saveKind}
          saveBusy={saveBusy}
          saveError={saveError}
          keyboardInset={keyboardInset}
          onClose={() => setSheet("none")}
          onInfo={() => setSheet("file")}
          onNovo={() =>
            router.push("/aprender/computador/word-online?novo=1")
          }
          onSalvar={abrirSalvarComo}
          onImprimir={() => {
            setSheet("none");
            window.print();
          }}
          onMeusDocs={() => {
            void persist();
            router.push("/aprender/computador/word-online");
          }}
          onSaveName={setSaveName}
          onSaveKind={setSaveKind}
          onSubmitSave={() => {
            if (!saveBusy) void salvarNoDispositivo();
          }}
        />
      )}

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void onPickImage(e.target.files?.[0])}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => void onPickImage(e.target.files?.[0])}
      />
    </div>
  );
}

function UndoArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8.5 8.2H4.8V4.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.2 8.5c1.1-3.2 4.4-5.4 8-5.1 4.2.3 7.5 3.8 7.5 8.1S17.4 19.4 13.2 19.7c-3.1.2-5.9-1.2-7.5-3.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HistoryChevronIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path
        d="M2 3.5L5 6.5L8 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RedoArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15.5 8.2h3.7V4.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.8 8.5c-1.1-3.2-4.4-5.4-8-5.1C6.6 3.7 3.3 7.2 3.3 11.5s3.3 7.9 7.5 8.2c3.1.2 5.9-1.2 7.5-3.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FileBackstage({
  mode,
  titulo,
  saveName,
  saveKind,
  saveBusy,
  saveError,
  keyboardInset,
  onClose,
  onInfo,
  onNovo,
  onSalvar,
  onImprimir,
  onMeusDocs,
  onSaveName,
  onSaveKind,
  onSubmitSave,
}: {
  mode: "file" | "save";
  titulo: string;
  saveName: string;
  saveKind: WordSaveKind;
  saveBusy: boolean;
  saveError: string;
  keyboardInset: number;
  onClose: () => void;
  onInfo: () => void;
  onNovo: () => void;
  onSalvar: () => void;
  onImprimir: () => void;
  onMeusDocs: () => void;
  onSaveName: (v: string) => void;
  onSaveKind: (v: WordSaveKind) => void;
  onSubmitSave: () => void;
}) {
  const nav = [
    { id: "salvar" as const, label: "Salvar", icon: <Save size={18} />, onClick: onSalvar },
    { id: "novo" as const, label: "Novo", icon: <FilePlus size={18} />, onClick: onNovo },
    {
      id: "imprimir" as const,
      label: "Imprimir",
      icon: <Printer size={18} />,
      onClick: onImprimir,
    },
    {
      id: "docs" as const,
      label: "Meus docs",
      icon: <FileText size={18} />,
      onClick: onMeusDocs,
    },
    {
      id: "info" as const,
      label: "Informações",
      icon: <Info size={18} />,
      onClick: onInfo,
    },
  ];

  return (
    <div
      className="word-studio-sheet absolute inset-0 z-40 flex bg-[#1b4f8a]"
      style={{ paddingBottom: keyboardInset }}
      role="dialog"
      aria-label="Arquivo"
    >
      <aside className="flex w-[9.5rem] shrink-0 flex-col bg-[#1b4f8a] pt-2 sm:w-[11.5rem]">
        <button
          type="button"
          onClick={onClose}
          className="mb-2 mx-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg text-white hover:bg-white/25"
          aria-label="Voltar ao documento"
          title="Voltar"
        >
          ←
        </button>
        <nav className="flex flex-col gap-0.5 px-1">
          {nav.map((item) => {
            const active =
              (item.id === "info" && mode === "file") ||
              (item.id === "salvar" && mode === "save");
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-left text-[13px] font-medium ${
                  active
                    ? "bg-white text-[#1b4f8a]"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <span className={active ? "text-[#2b579a]" : "text-white/90"}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 overflow-y-auto bg-[#f3f3f3] px-4 py-5 sm:px-8">
        {mode === "save" ? (
          <form
            className="mx-auto w-full max-w-md space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitSave();
            }}
          >
            <h2 className="text-lg font-semibold text-[#222]">Salvar como</h2>
            <label className="block text-xs font-medium text-[#555]">
              Nome
              <input
                value={saveName}
                onChange={(e) => onSaveName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#ccc] bg-white px-3 py-2 text-sm text-[#222] outline-none focus:border-[#2b579a]"
                autoComplete="off"
              />
            </label>
            <label className="block text-xs font-medium text-[#555]">
              Tipo
              <select
                value={saveKind}
                onChange={(e) => {
                  const v = e.target.value;
                  if (isWordSaveKind(v)) onSaveKind(v);
                }}
                className="mt-1 w-full rounded-lg border border-[#ccc] bg-white px-3 py-2 text-sm text-[#222] outline-none focus:border-[#2b579a]"
              >
                {WORD_SAVE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            {saveError ? (
              <p className="text-xs text-red-600">{saveError}</p>
            ) : null}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-[#ddd] bg-white py-2.5 text-sm font-medium text-[#333]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saveBusy}
                className="flex-1 rounded-xl bg-[#2b579a] py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saveBusy
                  ? saveKind === "pdf"
                    ? "Gerando PDF…"
                    : "Salvando…"
                  : "Salvar"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mx-auto w-full max-w-lg">
            <h2 className="text-lg font-semibold text-[#222]">Informações</h2>
            <p className="mt-2 text-sm text-[#555]">
              Documento:{" "}
              <span className="font-medium text-[#222]">
                {titulo.trim() || "Sem título"}
              </span>
            </p>
            <p className="mt-4 text-xs text-[#777]">
              Use o menu à esquerda para criar, salvar, imprimir ou abrir seus
              documentos.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
