"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Minus,
  Plus,
} from "lucide-react";
import { FontColorPicker } from "@/components/word-online/FontColorPicker";
import { PracticeSuccessOverlay } from "@/components/quiz/windows/PracticeSuccessOverlay";
import { shakeError } from "@/lib/motion/presets";
import {
  caretAtPoint,
  exec,
  applyFontSizePx,
  nextFontSize,
  readSelectionFormat,
  setCaretRange,
  withFormatSelection,
  type CaretPoint,
} from "@/lib/simulator/word-edit";
import { checkWordVictory, snapshotWordDocument } from "@/lib/simulator/word-snapshot";
import {
  WORD_BORDER_COLORS,
  WORD_FONTS,
  WORD_FONT_SIZES,
  WORD_PAGE_COLORS,
  paragraphsToHtml,
  type WordPageStyle,
  type WordPracticeConfig,
  type WordRibbonTab,
} from "@/lib/simulator/word-types";

interface WordSimulatorProps {
  config: WordPracticeConfig;
  onSuccess?: () => void;
}

export function WordSimulator({ config, onSuccess }: WordSimulatorProps) {
  const [tab, setTab] = useState<WordRibbonTab>("inicio");
  const [page, setPage] = useState<WordPageStyle>(() => ({
    backgroundColor: config.page?.backgroundColor ?? "#ffffff",
    border: config.page?.border ?? false,
    borderColor: config.page?.borderColor ?? "#1b4f8a",
  }));
  const [fmt, setFmt] = useState(() => readSelectionFormat());
  const [celebrating, setCelebrating] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [tick, setTick] = useState(0);
  const victoryFired = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<CaretPoint | null>(null);
  const hideHints = config.noVisualHints === true;
  const title = config.documentTitle?.trim() || "Documento1";

  const bump = useCallback(() => {
    setFmt(readSelectionFormat());
    setTick((n) => n + 1);
  }, []);

  useEffect(() => {
    const onSel = () => setFmt(readSelectionFormat());
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.innerHTML = paragraphsToHtml(config.paragraphs);
    }
    if (headerRef.current) {
      headerRef.current.textContent = config.header ?? "";
    }
    if (footerRef.current) {
      footerRef.current.textContent = config.footer ?? "";
    }
    setTick((n) => n + 1);
  }, [config.paragraphs, config.header, config.footer]);

  useEffect(() => {
    if (victoryFired.current) return;
    const snap = snapshotWordDocument({
      body: bodyRef.current,
      header: headerRef.current,
      footer: footerRef.current,
      page,
    });
    if (
      !checkWordVictory(snap, config.victory, {
        body: bodyRef.current,
        header: headerRef.current,
        footer: footerRef.current,
      })
    ) {
      return;
    }
    victoryFired.current = true;
    setCelebrating(true);
    const t = setTimeout(() => onSuccess?.(), 1600);
    return () => clearTimeout(t);
  }, [tick, page, config.victory, onSuccess]);

  function formatRoot(): HTMLElement | null {
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    const el =
      node?.nodeType === Node.ELEMENT_NODE
        ? (node as HTMLElement)
        : node?.parentElement;
    if (el && headerRef.current?.contains(el)) return headerRef.current;
    if (el && footerRef.current?.contains(el)) return footerRef.current;
    return bodyRef.current;
  }

  function apply(run: (root: HTMLElement) => void) {
    if (celebrating) return;
    const root = formatRoot();
    if (!root) {
      setShaking(true);
      setTimeout(() => setShaking(false), 450);
      return;
    }
    withFormatSelection(root, () => run(root));
    bump();
  }

  function focusRegion(which: "header" | "footer") {
    const el = which === "header" ? headerRef.current : footerRef.current;
    el?.focus();
    bump();
  }

  function onPagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const caret = caretAtPoint(e.clientX, e.clientY);
    if (!caret || !e.currentTarget.contains(caret.node)) return;
    dragStart.current = caret;
  }

  function onPagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return;
    const caret = caretAtPoint(e.clientX, e.clientY);
    if (!caret || !e.currentTarget.contains(caret.node)) return;
    setCaretRange(dragStart.current, caret);
  }

  function onPagePointerUp() {
    dragStart.current = null;
    bump();
  }

  const pageBg = page.backgroundColor ?? "#ffffff";
  const pageBorder = page.border
    ? `3px solid ${page.borderColor ?? "#1b4f8a"}`
    : "1px solid #d8d8d8";

  return (
    <motion.div
      variants={shakeError}
      animate={shaking ? "shake" : undefined}
      className="relative overflow-hidden rounded-2xl border border-[#1b4f8a]/40 bg-[#1b4f8a] shadow-lg"
    >
      <div className="flex items-center gap-2 px-3 py-2 text-white">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-xs font-black text-[#2b579a]">
          W
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">{title}</p>
          <p className="text-[10px] text-white/70">
            Editor de texto · clique e arraste para selecionar
          </p>
        </div>
      </div>

      <div className="flex gap-1 bg-[#2b579a] px-2 pt-1 text-[11px] font-semibold text-white/80">
        {(
          [
            ["inicio", "Início"],
            ["inserir", "Inserir"],
            ["design", "Design"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onMouseDown={(ev) => ev.preventDefault()}
            onClick={() => setTab(id)}
            className={`rounded-t-md px-3 py-1.5 ${
              tab === id ? "bg-[#f3f3f3] text-[#2b579a]" : "text-white/80"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-2 bg-[#f3f3f3] px-2 py-2">
        {tab === "inicio" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-[#5b5b5b]">
                Fonte
              </span>
              <select
                aria-label="Fonte"
                className="h-10 max-w-[11rem] rounded-lg border border-[#d0d0d0] bg-white px-1 text-xs text-[#333]"
                value={
                  WORD_FONTS.includes(
                    fmt.fontFamily as (typeof WORD_FONTS)[number]
                  )
                    ? fmt.fontFamily
                    : "Calibri"
                }
                onChange={(ev) => apply(() => exec("fontName", ev.target.value))}
              >
                {WORD_FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: f }}>
                    {f}
                  </option>
                ))}
              </select>
              <select
                aria-label="Tamanho da fonte"
                className="h-10 w-[4.25rem] rounded-lg border border-[#d0d0d0] bg-white px-1 text-xs font-bold tabular-nums text-[#333]"
                value={
                  WORD_FONT_SIZES.includes(
                    fmt.fontSize as (typeof WORD_FONT_SIZES)[number]
                  )
                    ? fmt.fontSize
                    : WORD_FONT_SIZES.reduce((best, n) =>
                        Math.abs(n - fmt.fontSize) < Math.abs(best - fmt.fontSize)
                          ? n
                          : best
                      )
                }
                onChange={(ev) =>
                  apply((root) => applyFontSizePx(Number(ev.target.value), root))
                }
              >
                {WORD_FONT_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <RibbonBtn
                label="N"
                title="Negrito"
                className="font-black"
                active={fmt.bold}
                onClick={() => apply(() => exec("bold"))}
              />
              <RibbonBtn
                label="I"
                title="Itálico"
                className="italic"
                active={fmt.italic}
                onClick={() => apply(() => exec("italic"))}
              />
              <RibbonBtn
                label="S"
                title="Sublinhado"
                className="underline"
                active={fmt.underline}
                onClick={() => apply(() => exec("underline"))}
              />
              <div className="ml-1 flex items-center rounded-lg border border-[#d0d0d0] bg-white">
                <button
                  type="button"
                  className="px-2 py-2 text-[#2b579a]"
                  aria-label="Diminuir fonte"
                  onMouseDown={(ev) => ev.preventDefault()}
                  onClick={() =>
                    apply((root) =>
                      applyFontSizePx(nextFontSize(fmt.fontSize, -1), root)
                    )
                  }
                >
                  <Minus size={14} />
                </button>
                <span className="min-w-[1.75rem] text-center text-xs font-bold tabular-nums text-[#333]">
                  {fmt.fontSize}
                </span>
                <button
                  type="button"
                  className="px-2 py-2 text-[#2b579a]"
                  aria-label="Aumentar fonte"
                  onMouseDown={(ev) => ev.preventDefault()}
                  onClick={() =>
                    apply((root) =>
                      applyFontSizePx(nextFontSize(fmt.fontSize, 1), root)
                    )
                  }
                >
                  <Plus size={14} />
                </button>
              </div>
              <FontColorPicker
                color={fmt.color}
                onPick={(hex) => apply(() => exec("foreColor", hex))}
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-[#5b5b5b]">
                Parágrafo
              </span>
              <AlignBtn
                title="Alinhar à esquerda"
                active={fmt.align === "left"}
                onClick={() => apply(() => exec("justifyLeft"))}
              >
                <AlignLeft size={16} />
              </AlignBtn>
              <AlignBtn
                title="Centralizar"
                active={fmt.align === "center"}
                onClick={() => apply(() => exec("justifyCenter"))}
              >
                <AlignCenter size={16} />
              </AlignBtn>
              <AlignBtn
                title="Alinhar à direita"
                active={fmt.align === "right"}
                onClick={() => apply(() => exec("justifyRight"))}
              >
                <AlignRight size={16} />
              </AlignBtn>
              <AlignBtn
                title="Justificar"
                active={fmt.align === "justify"}
                onClick={() => apply(() => exec("justifyFull"))}
              >
                <AlignJustify size={16} />
              </AlignBtn>
            </div>
          </>
        )}
        {tab === "inserir" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-[#5b5b5b]">
              Cabeçalho e rodapé
            </span>
            <RibbonBtn
              label="Cabeçalho"
              title="Editar cabeçalho"
              className="min-w-[5.5rem] px-2 text-xs"
              onClick={() => focusRegion("header")}
            />
            <RibbonBtn
              label="Rodapé"
              title="Editar rodapé"
              className="min-w-[5.5rem] px-2 text-xs"
              onClick={() => focusRegion("footer")}
            />
          </div>
        )}
        {tab === "design" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-[#5b5b5b]">
                Cor da página
              </span>
              {WORD_PAGE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  onClick={() => {
                    setPage((p) => ({ ...p, backgroundColor: c.hex }));
                    bump();
                  }}
                  className="h-8 w-8 rounded-md border border-black/15"
                  style={{ background: c.hex }}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-[#5b5b5b]">
                Borda
              </span>
              <RibbonBtn
                label={page.border ? "Remover" : "Aplicar"}
                title="Borda da página"
                className="min-w-[4.5rem] px-2 text-xs"
                active={Boolean(page.border)}
                onClick={() => {
                  setPage((p) => ({ ...p, border: !p.border }));
                  bump();
                }}
              />
              {WORD_BORDER_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  aria-label={`Borda ${c.label}`}
                  onClick={() => {
                    setPage((p) => ({
                      ...p,
                      border: true,
                      borderColor: c.hex,
                    }));
                    bump();
                  }}
                  className="h-8 w-8 rounded-md border border-black/15"
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="bg-[#e8e8e8] px-3 py-3">
        <p className="mb-2 text-center text-xs font-semibold text-[#1b4f8a]">
          {config.mission}
        </p>
        {!hideHints && config.hint ? (
          <p className="mb-2 text-center text-[11px] text-[#555]">{config.hint}</p>
        ) : null}
        <p className="mb-2 text-center text-[10px] text-[#666]">
          Clique e arraste para selecionar o trecho · depois use a faixa
        </p>
        <div
          className="mx-auto max-h-[min(58vh,32rem)] max-w-[28rem] overflow-y-auto rounded-sm px-4 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.18)]"
          style={{
            background: pageBg,
            border: pageBorder,
            userSelect: "text",
            WebkitUserSelect: "text",
          }}
          onPointerDown={onPagePointerDown}
          onPointerMove={onPagePointerMove}
          onPointerUp={onPagePointerUp}
          onPointerCancel={onPagePointerUp}
        >
          <div
            ref={headerRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Cabeçalho"
            data-placeholder="Cabeçalho — toque para escrever"
            onInput={bump}
            className="mb-3 min-h-[1.75rem] border-b border-dashed border-[#9bb7d4] pb-2 text-center text-[11px] text-[#555] outline-none empty:before:pointer-events-none empty:before:text-[#99a] empty:before:content-[attr(data-placeholder)]"
          />
          <div
            ref={bodyRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Página do documento"
            onInput={bump}
            className="min-h-[220px] text-[12px] text-[#222] outline-none [&_p]:cursor-text"
          />
          <div
            ref={footerRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Rodapé"
            data-placeholder="Rodapé — toque para escrever"
            onInput={bump}
            className="mt-3 min-h-[1.75rem] border-t border-dashed border-[#9bb7d4] pt-2 text-center text-[11px] text-[#555] outline-none empty:before:pointer-events-none empty:before:text-[#99a] empty:before:content-[attr(data-placeholder)]"
          />
        </div>
      </div>

      <PracticeSuccessOverlay active={celebrating} />
    </motion.div>
  );
}

function RibbonBtn({
  label,
  title,
  active,
  className = "",
  onClick,
}: {
  label: string;
  title: string;
  active?: boolean;
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      onMouseDown={(ev) => ev.preventDefault()}
      onClick={onClick}
      className={`min-h-10 min-w-10 rounded-lg border text-sm transition-all ${className} ${
        active
          ? "opacity-100 border-[#2b579a] bg-[#c5d3e8] text-[#1b4f8a] shadow-inner"
          : "opacity-45 border-[#d0d0d0] bg-white text-[#333] hover:opacity-80"
      }`}
    >
      {label}
    </button>
  );
}

function AlignBtn({
  title,
  active,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(ev) => ev.preventDefault()}
      onClick={onClick}
      className={`flex min-h-10 min-w-10 items-center justify-center rounded-lg border transition-all ${
        active
          ? "opacity-100 border-[#2b579a] bg-[#c5d3e8] text-[#1b4f8a] shadow-inner"
          : "opacity-45 border-[#d0d0d0] bg-white text-[#444] hover:opacity-80"
      }`}
    >
      {children}
    </button>
  );
}

