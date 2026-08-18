"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FilePlus,
  FileText,
  Printer,
  Save,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useKeyboardOpen } from "@/hooks/useKeyboardOpen";
import { WordPageSetup } from "@/components/word-online/WordPageSetup";
import { WordInsertRibbon } from "@/components/word-online/WordInsertRibbon";
import { WordDesignRibbon } from "@/components/word-online/WordDesignRibbon";
import { WordHomeRibbon } from "@/components/word-online/WordHomeRibbon";
import {
  applyBookmark,
  bookmarkFromRange,
  exec,
  readSelectionFormat,
  selectionHasText,
  selectionIsInEditor,
  type WordFormatScope,
  type WordRangeBookmark,
  type WordSelectionFormat,
} from "@/lib/simulator/word-edit";
import {
  paperSizeMm,
  salvarDocumentoWord,
  WORD_MARGIN_CM,
  wordPageBorderCss,
  wordPageBoxShadow,
  normalizeWordLayout,
  type DocumentoWord,
  type WordDocLayout,
} from "@/lib/data/documentos-word";

type Sheet = "none" | "file" | "save";
type RibbonTab = "inicio" | "inserir" | "design" | "layout";
type SaveKind = "pdf" | "doc";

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

function wrapWordFile(
  titulo: string,
  inner: string,
  layout: WordDocLayout
): string {
  const safe = titulo.replace(/</g, "");
  const { w, h } = paperSizeMm(layout.paper, layout.orientation);
  const marginCm = WORD_MARGIN_CM[layout.margins]?.pad ?? 2.54;
  const border = wordPageBorderCss(layout.pageBorder, layout.pageBorderColor);
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="pt-BR">
<head><meta charset="utf-8"/><title>${safe}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
<style>
@page{size:${w}mm ${h}mm;margin:${marginCm}cm}
body{font-family:${layout.bodyFont},Calibri,Arial,sans-serif;line-height:1.5;color:#222;background:${layout.pageColor};column-count:${layout.columns};column-gap:1.2rem${border ? `;border:${border}` : ""}}
h1,h2{font-family:${layout.headingFont},Calibri,sans-serif;color:${layout.headingColor}}
img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px}
h1{font-size:22pt}h2{font-size:16pt}.page-break{break-after:page;page-break-after:always}
</style></head>
<body>${inner}</body></html>`;
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function exportPageToPdf(
  pageEl: HTMLElement,
  filename: string,
  layout: WordDocLayout
) {
  const html2canvas = (await import("html2canvas")).default;
  const { jsPDF } = await import("jspdf");
  const { w, h } = paperSizeMm(layout.paper, layout.orientation);
  const orientation = layout.orientation === "landscape" ? "l" : "p";

  pageEl.classList.add("word-studio-capturing");
  try {
    const canvas = await html2canvas(pageEl, {
      scale: 2,
      backgroundColor: layout.pageColor || "#ffffff",
      useCORS: true,
      logging: false,
    });
    const pdf = new jsPDF({
      orientation,
      unit: "mm",
      format: [w, h],
      compress: true,
    });
    const pagePxH = canvas.width * (h / w);
    let y = 0;
    let pageIndex = 0;
    while (y < canvas.height - 0.5) {
      const sliceH = Math.min(pagePxH, canvas.height - y);
      const slice = document.createElement("canvas");
      slice.width = canvas.width;
      slice.height = Math.max(1, Math.round(sliceH));
      const ctx = slice.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = layout.pageColor || "#ffffff";
      ctx.fillRect(0, 0, slice.width, slice.height);
      ctx.drawImage(
        canvas,
        0,
        y,
        canvas.width,
        slice.height,
        0,
        0,
        canvas.width,
        slice.height
      );
      if (pageIndex > 0) pdf.addPage([w, h], orientation);
      const sliceMmH = (slice.height / canvas.width) * w;
      pdf.addImage(
        slice.toDataURL("image/jpeg", 0.92),
        "JPEG",
        0,
        0,
        w,
        sliceMmH
      );
      y += pagePxH;
      pageIndex += 1;
    }
    pdf.save(filename);
  } finally {
    pageEl.classList.remove("word-studio-capturing");
  }
}

interface WordStudioProps {
  doc: DocumentoWord;
}

export function WordStudio({ doc }: WordStudioProps) {
  const router = useRouter();
  const keyboardOpen = useKeyboardOpen();
  const editorRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const savedBookmark = useRef<WordRangeBookmark | null>(null);
  const savedTextBookmark = useRef<WordRangeBookmark | null>(null);
  const ignoreCollapseRef = useRef(false);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const htmlRef = useRef(doc.html);
  const tituloRef = useRef(doc.titulo);
  const layoutRef = useRef(normalizeWordLayout(doc.layout));
  const persistRef = useRef<() => Promise<void>>(async () => {});
  const [titulo, setTitulo] = useState(doc.titulo);
  const [layout, setLayout] = useState<WordDocLayout>(() =>
    normalizeWordLayout(doc.layout)
  );
  const [sheet, setSheet] = useState<Sheet>("none");
  const [fmt, setFmt] = useState<WordSelectionFormat>(() =>
    readSelectionFormat()
  );
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [tab, setTab] = useState<RibbonTab>("inicio");
  const [saveName, setSaveName] = useState(doc.titulo);
  const [saveKind, setSaveKind] = useState<SaveKind>("pdf");
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [selectHint, setSelectHint] = useState(false);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = doc.html || "<p><br></p>";
    }
  }, [doc.id, doc.html]);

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
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setSelectHint(false), 2800);
  }, []);

  const persist = useCallback(
    async (extra?: { titulo?: string; layout?: WordDocLayout }) => {
      const supabase = createClient();
      const html = editorRef.current?.innerHTML ?? htmlRef.current;
      htmlRef.current = html;
      const nextTitulo = extra?.titulo ?? tituloRef.current;
      const nextLayout = extra?.layout ?? layoutRef.current;
      tituloRef.current = nextTitulo;
      layoutRef.current = nextLayout;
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
    [doc.id]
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
    const root = editorRef.current;
    if (!root) return;
    ignoreCollapseRef.current = true;
    restoreRange(scope === "inline");
    if (scope === "inline" && !selectionHasText(root)) {
      showSelectHint();
      ignoreCollapseRef.current = false;
      return;
    }
    if (scope === "block" && !selectionIsInEditor(root)) {
      restoreRange(false);
      if (!selectionIsInEditor(root)) {
        showSelectHint();
        ignoreCollapseRef.current = false;
        return;
      }
    }
    run(root);
    rememberRange();
    ignoreCollapseRef.current = false;
    setFmt(readSelectionFormat());
    queueSave();
  }

  function patchLayout(patch: Partial<WordDocLayout>) {
    const next = normalizeWordLayout({ ...layout, ...patch });
    setLayout(next);
    void persist({ layout: next });
  }

  useEffect(() => {
    tituloRef.current = titulo;
  }, [titulo]);

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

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
        `<img src="${src}" alt="" style="max-width:100%;height:auto" />`
      );
    }, "insert");
    setSheet("none");
  }

  function insertTable(rows: number, cols: number) {
    const cell =
      `<td style="border:1px solid #999;padding:8px;min-width:2rem">&nbsp;</td>`;
    const tr = `<tr>${cell.repeat(cols)}</tr>`;
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        `<table style="width:100%;border-collapse:collapse;margin:8px 0">${tr.repeat(rows)}</table><p><br></p>`
      );
    }, "insert");
    setSheet("none");
  }

  function insertPageBreak() {
    apply((root) => {
      root.focus({ preventScroll: true });
      document.execCommand(
        "insertHTML",
        false,
        `<div class="page-break" style="page-break-after:always;break-after:page;border-top:1px dashed #9bb7d4;margin:12px 0;height:8px"></div><p><br></p>`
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
    setSaveKind("pdf");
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
        const page = pageRef.current;
        if (!page) throw new Error("folha");
        await exportPageToPdf(page, `${name}.pdf`, layout);
      } else {
        const inner = editorRef.current?.innerHTML ?? htmlRef.current;
        const blob = new Blob([wrapWordFile(titulo, inner, layout)], {
          type: "application/msword",
        });
        downloadBlob(`${name}.doc`, blob);
      }
      setSheet("none");
    } catch {
      setSaveError("Não foi possível salvar. Tente de novo.");
    } finally {
      setSaveBusy(false);
    }
  }

  const { w: pageW, h: pageH } = paperSizeMm(layout.paper, layout.orientation);
  const marginCm = WORD_MARGIN_CM[layout.margins]?.pad ?? 2.54;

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
        .word-studio-page h1, .word-studio-page h2 {
          font-family: ${layout.headingFont}, Calibri, sans-serif;
          color: ${layout.headingColor};
        }
        .word-studio-capturing .page-break {
          border: none !important;
          height: 0 !important;
          margin: 0 !important;
        }
        .word-studio-chrome {
          user-select: none;
          -webkit-user-select: none;
        }
      `}</style>

      {!keyboardOpen && (
        <div className="word-studio-chrome shrink-0 bg-[#2b579a] text-white">
          <div className="flex items-center gap-1 px-2 py-1">
            <button
              type="button"
              className="rounded px-1.5 text-lg leading-none text-white/80"
              aria-label="Voltar"
              onClick={() => {
                void persist();
                router.push("/aprender/computador/word-online");
              }}
            >
              ←
            </button>
            <input
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                queueSave();
              }}
              onBlur={() => void persist({ titulo })}
              className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-white/50"
              aria-label="Título do documento"
            />
            <span className="text-[10px] text-white/70">
              {saveState === "saving"
                ? "Salvando…"
                : saveState === "saved"
                  ? "Salvo"
                  : ""}
            </span>
          </div>
          <div className="flex gap-0.5 overflow-x-auto px-2 text-[11px] font-semibold">
            {(
              [
                ["file", "Arquivo"],
                ["inicio", "Início"],
                ["inserir", "Inserir"],
                ["design", "Design"],
                ["layout", "Layout"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onPointerDown={(e) => e.preventDefault()}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  rememberRange();
                  if (id === "file") setSheet("file");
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
          </div>
        </div>
      )}

      {!keyboardOpen && tab === "inicio" && sheet === "none" && (
        <WordHomeRibbon fmt={fmt} apply={apply} />
      )}

      {!keyboardOpen && tab === "inserir" && sheet === "none" && (
        <WordInsertRibbon
          onGallery={() => imageInputRef.current?.click()}
          onCamera={() => cameraInputRef.current?.click()}
          onTable={insertTable}
          onPageBreak={insertPageBreak}
          onLink={applyLink}
        />
      )}

      {!keyboardOpen && tab === "design" && sheet === "none" && (
        <WordDesignRibbon layout={layout} onChange={patchLayout} />
      )}

      {!keyboardOpen && tab === "layout" && sheet === "none" && (
        <WordPageSetup layout={layout} onChange={patchLayout} />
      )}

      <div className="word-studio-scroll min-h-0 flex-1 overflow-y-auto bg-[#cfcfcf] px-2 py-3">
        <div
          ref={pageRef}
          className="word-studio-page mx-auto"
          style={{
            width: `min(100%, ${pageW}mm)`,
            minHeight: `max(70vh, calc(min(100%, ${pageW}mm) * ${pageH / pageW}))`,
            padding: `${marginCm}cm`,
            background: layout.pageColor,
            border: wordPageBorderCss(layout.pageBorder, layout.pageBorderColor),
            boxShadow: wordPageBoxShadow(layout.pageBorder),
          }}
        >
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Documento"
            onPointerUp={rememberRange}
            onKeyUp={rememberRange}
            onInput={() => {
              htmlRef.current = editorRef.current?.innerHTML ?? htmlRef.current;
              setFmt(readSelectionFormat());
              queueSave();
            }}
            style={{
              columnCount: layout.columns,
              columnGap: "1.2rem",
              minHeight: "50vh",
              fontFamily: `${layout.bodyFont}, Calibri, Arial, sans-serif`,
            }}
            className="outline-none [&_a]:text-blue-700 [&_a]:underline [&_h1]:mb-2 [&_h1]:text-[22pt] [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-[16pt] [&_h2]:font-bold [&_li]:ml-5 [&_p]:mb-2"
          />
        </div>
      </div>

      {selectHint ? (
        <div
          className="pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 w-[min(100%-1.5rem,20rem)] -translate-x-1/2 rounded-lg bg-[#2b579a] px-3 py-2 text-center text-sm font-medium text-white shadow-lg"
          role="status"
        >
          Selecione o que quer alterar.
        </div>
      ) : null}

      {sheet !== "none" && (
        <Sheet onClose={() => setSheet("none")}>
          {sheet === "file" && (
            <div className="grid grid-cols-2 gap-2">
              <SheetAction
                icon={<FilePlus size={18} />}
                label="Novo"
                onClick={() =>
                  router.push("/aprender/computador/word-online?novo=1")
                }
              />
              <SheetAction
                icon={<Save size={18} />}
                label="Salvar"
                onClick={abrirSalvarComo}
              />
              <SheetAction
                icon={<Printer size={18} />}
                label="Imprimir"
                onClick={() => {
                  setSheet("none");
                  window.print();
                }}
              />
              <SheetAction
                icon={<FileText size={18} />}
                label="Meus docs"
                onClick={() => {
                  void persist();
                  router.push("/aprender/computador/word-online");
                }}
              />
            </div>
          )}
          {sheet === "save" && (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!saveBusy) void salvarNoDispositivo();
              }}
            >
              <h2 className="text-sm font-semibold text-[#222]">Salvar como</h2>
              <label className="block text-xs font-medium text-[#555]">
                Nome
                <input
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#ccc] bg-white px-3 py-2 text-sm text-[#222] outline-none focus:border-[#2b579a]"
                  autoComplete="off"
                />
              </label>
              <label className="block text-xs font-medium text-[#555]">
                Tipo
                <select
                  value={saveKind}
                  onChange={(e) => setSaveKind(e.target.value as SaveKind)}
                  className="mt-1 w-full rounded-lg border border-[#ccc] bg-white px-3 py-2 text-sm text-[#222] outline-none focus:border-[#2b579a]"
                >
                  <option value="pdf">PDF (*.pdf)</option>
                  <option value="doc">Documento Word (*.doc)</option>
                </select>
              </label>
              {saveError ? (
                <p className="text-xs text-red-600">{saveError}</p>
              ) : null}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSheet("file")}
                  className="flex-1 rounded-xl border border-[#ddd] bg-white py-2.5 text-sm font-medium text-[#333]"
                >
                  Voltar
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
          )}
        </Sheet>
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

function Sheet({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="word-studio-sheet absolute inset-0 z-40 flex flex-col justify-end bg-black/40">
      <button
        type="button"
        className="flex-1"
        aria-label="Fechar"
        onClick={onClose}
      />
      <div className="rounded-t-2xl bg-[#f7f7f7] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#ccc]" />
        {children}
      </div>
    </div>
  );
}

function SheetAction({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-xl border border-[#ddd] bg-white px-3 py-3 text-left text-sm font-medium text-[#333]"
    >
      <span className="text-[#2b579a]">{icon}</span>
      {label}
    </button>
  );
}
