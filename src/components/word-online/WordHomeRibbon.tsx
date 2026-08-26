"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, ChevronDown } from "lucide-react";
import { FontColorPicker } from "@/components/word-online/FontColorPicker";
import {
  Menu,
  MenuItem,
  RibbonBar,
  RibbonGroup,
  RibbonToolsScroll,
  keepWordFocus,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";
import {
  adjustWordIndent,
  applyBulletMarker,
  applyFontSizePx,
  applyInlineTextStyle,
  applyMultilevelList,
  applyNumberedListStyle,
  applyParagraphShading,
  applyWordBorder,
  applyWordCopiedFormat,
  applyWordCustomStyle,
  applyWordGalleryStyle,
  applyWordHighlight,
  applyWordParaIndents,
  applyWordTextCase,
  captureWordSelectionFormat,
  clearWordBlockStyle,
  exec,
  nextFontSize,
  sortWordBlocks,
  toggleWordShowMarks,
  type WordBorderKind,
  type WordCopiedFormat,
  type WordGalleryStyleId,
  type WordSelectionFormat,
} from "@/lib/simulator/word-edit";
import {
  WORD_FONTS,
  WORD_FONT_SIZES,
  WORD_FONT_SIZE_MAX,
  WORD_FONT_SIZE_MIN,
  WORD_THEME_GRID,
} from "@/lib/simulator/word-types";
import type { WordCustomStyle } from "@/lib/data/documentos-word";

type MenuId =
  | "font"
  | "size"
  | "paste"
  | "underline"
  | "highlight"
  | "case"
  | "bullets"
  | "numbers"
  | "multilevel"
  | "spacing"
  | "shading"
  | "borders"
  | "styles"
  | "effects";

interface WordHomeRibbonProps {
  fmt: WordSelectionFormat;
  customStyles: WordCustomStyle[];
  onCreateStyle: (nome: string) => void;
  apply: (
    run: (root: HTMLElement) => void,
    scope?: "inline" | "block" | "insert"
  ) => void;
}

export function WordHomeRibbon({
  fmt,
  customStyles,
  onCreateStyle,
  apply,
}: WordHomeRibbonProps) {
  const { open, setOpen, box } = useRibbonMenu<MenuId>();
  const [creating, setCreating] = useState(false);
  const [newStyleName, setNewStyleName] = useState("");
  const [styleFilterOpen, setStyleFilterOpen] = useState(false);
  const [styleFilter, setStyleFilter] = useState("");
  const [sizeEditing, setSizeEditing] = useState(false);
  const [sizeDraft, setSizeDraft] = useState("");
  const [showMarks, setShowMarks] = useState(false);
  const [paraDialog, setParaDialog] = useState(false);
  const [paraLeft, setParaLeft] = useState("0");
  const [paraFirst, setParaFirst] = useState("0");
  const [paraRight, setParaRight] = useState("0");
  const [paraLine, setParaLine] = useState("1.15");
  const [painterOn, setPainterOn] = useState(false);
  const [fontDialog, setFontDialog] = useState(false);
  const painterFmt = useRef<WordCopiedFormat | null>(null);
  const sizeInputRef = useRef<HTMLInputElement>(null);
  const fontValue = WORD_FONTS.includes(
    fmt.fontFamily as (typeof WORD_FONTS)[number]
  )
    ? fmt.fontFamily
    : "Calibri";

  const displaySize = Math.min(
    WORD_FONT_SIZE_MAX,
    Math.max(WORD_FONT_SIZE_MIN, Math.round(Number(fmt.fontSize) || 12))
  );

  useEffect(() => {
    if (!sizeEditing) return;
    sizeInputRef.current?.focus();
    sizeInputRef.current?.select();
  }, [sizeEditing]);

  useEffect(() => {
    if (!painterOn) return;
    let armed = false;
    const t = window.setTimeout(() => {
      armed = true;
    }, 200);
    function onUp() {
      if (!armed || !painterFmt.current) return;
      apply(() => applyWordCopiedFormat(painterFmt.current!));
      setPainterOn(false);
      painterFmt.current = null;
    }
    document.addEventListener("mouseup", onUp);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("mouseup", onUp);
    };
  }, [painterOn, apply]);

  function commitFontSize(raw: string) {
    const n = Number.parseInt(raw.trim(), 10);
    setSizeEditing(false);
    if (!Number.isFinite(n)) return;
    const size = Math.min(
      WORD_FONT_SIZE_MAX,
      Math.max(WORD_FONT_SIZE_MIN, n)
    );
    apply((root) => applyFontSizePx(size, root));
  }

  function pickFontSize(n: number) {
    setOpen(null);
    setSizeEditing(false);
    apply((root) => applyFontSizePx(n, root));
  }

  function setLineHeight(sp: number) {
    apply(() => {
      const sel = window.getSelection();
      const el =
        sel?.anchorNode instanceof HTMLElement
          ? sel.anchorNode
          : sel?.anchorNode?.parentElement;
      const block = el?.closest("p,h1,h2,h3,li,div") as HTMLElement | null;
      if (block) block.style.lineHeight = String(sp);
    }, "block");
    setOpen(null);
  }

  function setDoubleUnderline() {
    apply(() => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (range.collapsed) {
        exec("underline");
        return;
      }
      try {
        const span = document.createElement("span");
        span.style.textDecorationLine = "underline";
        span.style.textDecorationStyle = "double";
        range.surroundContents(span);
      } catch {
        exec("underline");
      }
    });
    setOpen(null);
  }

  function openParaDialog() {
    const sel = window.getSelection();
    const el =
      sel?.anchorNode instanceof HTMLElement
        ? sel.anchorNode
        : sel?.anchorNode?.parentElement;
    const block = el?.closest("p,h1,h2,h3,li,div") as HTMLElement | null;
    if (block) {
      setParaLeft(String(cssLenToCm(block.style.marginLeft)));
      setParaFirst(String(cssLenToCm(block.style.textIndent)));
      setParaRight(String(cssLenToCm(block.style.marginRight)));
      const lh = parseFloat(block.style.lineHeight);
      if (Number.isFinite(lh) && lh > 0) setParaLine(String(lh));
    }
    setParaDialog(true);
    setOpen(null);
  }

  function applyParaDialog() {
    const leftCm = Number(paraLeft) || 0;
    const firstLineCm = Number(paraFirst) || 0;
    const rightCm = Number(paraRight) || 0;
    const sp = Number(paraLine) || 1.15;
    apply((root) => {
      applyWordParaIndents(root, { leftCm, firstLineCm, rightCm });
      const sel = window.getSelection();
      const el =
        sel?.anchorNode instanceof HTMLElement
          ? sel.anchorNode
          : sel?.anchorNode?.parentElement;
      const block = el?.closest("p,h1,h2,h3,li,div") as HTMLElement | null;
      if (block) block.style.lineHeight = String(sp);
    }, "block");
    setParaDialog(false);
  }

  return (
    <RibbonBar boxRef={box}>
      <RibbonToolsScroll>
      {/* Área de Transferência */}
      <div className="relative flex shrink-0 flex-col items-center justify-start gap-0.5 self-stretch px-0.5 snap-start">
        <div className="flex items-stretch gap-0.5">
          <div className="relative">
            <button
              type="button"
              title="Colar"
              aria-expanded={open === "paste"}
              onPointerDown={keepWordFocus}
              onMouseDown={keepWordFocus}
              onClick={() => setOpen(open === "paste" ? null : "paste")}
              className={`flex h-[3.35rem] w-[3.1rem] flex-col items-center justify-center gap-0.5 rounded-md text-[#333] hover:bg-white ${
                open === "paste" ? "bg-[#c5d3e8]" : ""
              }`}
            >
              <PasteIcon />
              <span className="text-[9px] font-semibold leading-none">Colar</span>
              <ChevronDown size={9} className="text-[#555]" />
            </button>
            {open === "paste" && (
              <Menu>
                <MenuItem
                  onClick={() => {
                    setOpen(null);
                    void (async () => {
                      try {
                        if (navigator.clipboard?.read) {
                          const items = await navigator.clipboard.read();
                          for (const item of items) {
                            if (item.types.includes("text/html")) {
                              const html = await (
                                await item.getType("text/html")
                              ).text();
                              if (html.trim()) {
                                apply(
                                  () =>
                                    document.execCommand(
                                      "insertHTML",
                                      false,
                                      html
                                    ),
                                  "insert"
                                );
                                return;
                              }
                            }
                          }
                        }
                        const text = await navigator.clipboard.readText();
                        if (text) {
                          apply(() => exec("insertText", text), "insert");
                          return;
                        }
                      } catch {
                        /* permissão / API */
                      }
                      apply(() => {
                        try {
                          document.execCommand("paste");
                        } catch {
                          /* clipboard pode exigir permissão */
                        }
                      }, "insert");
                    })();
                  }}
                >
                  Colar
                </MenuItem>
                <MenuItem
                  onClick={async () => {
                    setOpen(null);
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text) apply(() => exec("insertText", text), "insert");
                    } catch {
                      apply(() => {
                        try {
                          document.execCommand("paste");
                        } catch {
                          /* ignore */
                        }
                      }, "insert");
                    }
                  }}
                >
                  Colar somente texto
                </MenuItem>
              </Menu>
            )}
          </div>
          <div className="flex flex-col justify-center gap-px">
            <IconMini
              title="Recortar"
              onClick={() => apply(() => exec("cut"))}
            >
              <CutIcon />
            </IconMini>
            <IconMini
              title="Copiar"
              onClick={() => apply(() => exec("copy"))}
            >
              <CopyIcon />
            </IconMini>
            <IconMini
              title="Pincel de Formatação"
              active={painterOn}
              onClick={() => {
                const captured = captureWordSelectionFormat();
                if (!captured) return;
                painterFmt.current = captured;
                setPainterOn(true);
              }}
            >
              <FormatPainterIcon />
            </IconMini>
          </div>
        </div>
        <div className="mt-auto flex w-full items-center justify-center gap-1">
          <span className="hidden max-w-[6.5rem] truncate text-center text-[9px] font-semibold uppercase tracking-wide text-[#666] sm:inline">
            Área de Transferência
          </span>
        </div>
      </div>

      <span className="my-0.5 w-px shrink-0 self-stretch bg-[#d0d0d0]" />

      {/* Fonte — 3 fileiras (fonte/tamanho no topo) */}
      <div className="relative flex shrink-0 flex-col items-center justify-start gap-0.5 self-stretch px-0.5 snap-start">
        <div className="flex flex-col gap-px">
          {/* Linha 1: fonte + tamanho */}
          <div className="flex items-center gap-0.5">
            <div className="relative">
              <button
                type="button"
                aria-label="Fonte"
                aria-expanded={open === "font"}
                title={fontValue}
                onPointerDown={keepWordFocus}
                onMouseDown={keepWordFocus}
                onClick={() => setOpen(open === "font" ? null : "font")}
                className={`flex h-6 w-[7.5rem] items-center gap-0.5 rounded-sm border border-[#c5c5c5] bg-white px-1 text-left text-[11px] text-[#222] hover:bg-[#f5f5f5] ${
                  open === "font" ? "bg-[#c5d3e8]" : ""
                }`}
              >
                <span
                  className="min-w-0 flex-1 truncate"
                  style={{ fontFamily: `${fontValue}, sans-serif` }}
                >
                  {fontValue}
                </span>
                <ChevronDown size={10} className="shrink-0 text-[#555]" />
              </button>
              {open === "font" && (
                <Menu scroll minWidthClass="min-w-[min(14rem,92vw)]">
                  {WORD_FONTS.map((f) => (
                    <MenuItem
                      key={f}
                      active={fontValue === f}
                      onClick={() => {
                        setOpen(null);
                        apply(() => exec("fontName", f));
                      }}
                    >
                      <span
                        className="block truncate text-[14px] leading-snug"
                        style={{ fontFamily: `${f}, sans-serif` }}
                      >
                        {f}
                      </span>
                    </MenuItem>
                  ))}
                </Menu>
              )}
            </div>

            <div className="relative">
              {sizeEditing ? (
                <input
                  ref={sizeInputRef}
                  type="number"
                  inputMode="numeric"
                  min={WORD_FONT_SIZE_MIN}
                  max={WORD_FONT_SIZE_MAX}
                  aria-label="Tamanho da fonte"
                  title={`Digite o tamanho (${WORD_FONT_SIZE_MIN}–${WORD_FONT_SIZE_MAX})`}
                  className="h-6 w-[2.85rem] rounded-sm border border-[#2b579a] bg-white px-0.5 text-center text-[11px] text-[#222] outline-none ring-1 ring-[#2b579a]/30"
                  value={sizeDraft}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onChange={(e) => setSizeDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitFontSize(sizeDraft);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setSizeEditing(false);
                    }
                  }}
                  onBlur={() => commitFontSize(sizeDraft)}
                />
              ) : (
                <button
                  type="button"
                  aria-label="Tamanho da fonte"
                  aria-expanded={open === "size"}
                  title="Clique para escolher · dois cliques para digitar (até 120)"
                  onPointerDown={keepWordFocus}
                  onMouseDown={keepWordFocus}
                  onClick={() => setOpen(open === "size" ? null : "size")}
                  onDoubleClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen(null);
                    setSizeDraft(String(displaySize));
                    setSizeEditing(true);
                  }}
                  className={`flex h-6 w-[2.85rem] items-center justify-center rounded-sm border border-[#c5c5c5] bg-white px-0.5 text-center text-[11px] font-semibold text-[#222] hover:bg-[#f5f5f5] ${
                    open === "size" ? "bg-[#c5d3e8]" : ""
                  }`}
                >
                  {displaySize}
                </button>
              )}
              {open === "size" && !sizeEditing && (
                <Menu scroll minWidthClass="min-w-[4.5rem]">
                  {WORD_FONT_SIZES.map((n) => (
                    <MenuItem
                      key={n}
                      active={displaySize === n}
                      onClick={() => pickFontSize(n)}
                    >
                      {n}
                    </MenuItem>
                  ))}
                  <div className="my-1 border-t border-[#ddd]" />
                  <MenuItem
                    onClick={() => {
                      setOpen(null);
                      setSizeDraft(String(displaySize));
                      setSizeEditing(true);
                    }}
                  >
                    Digitar…
                  </MenuItem>
                </Menu>
              )}
            </div>

            <span className="mx-0.5 h-5 w-px bg-[#d0d0d0]" />

            <IconMini
              title="Aumentar tamanho da fonte"
              onClick={() =>
                apply((root) =>
                  applyFontSizePx(nextFontSize(displaySize, 1), root)
                )
              }
            >
              <GrowFontIcon />
            </IconMini>
            <IconMini
              title="Diminuir tamanho da fonte"
              onClick={() =>
                apply((root) =>
                  applyFontSizePx(nextFontSize(displaySize, -1), root)
                )
              }
            >
              <ShrinkFontIcon />
            </IconMini>
            <IconMini
              title="Limpar toda a formatação"
              onClick={() => apply(() => exec("removeFormat"))}
            >
              <ClearFormatIcon />
            </IconMini>
          </div>

          {/* Linha 2: N I S ab x₂ x² */}
          <div className="flex items-center gap-px">
            <LetterBtn
              title="Negrito"
              active={fmt.bold}
              className="font-bold"
              onClick={() => apply(() => exec("bold"))}
            >
              N
            </LetterBtn>
            <LetterBtn
              title="Itálico"
              active={fmt.italic}
              className="italic"
              onClick={() => apply(() => exec("italic"))}
            >
              I
            </LetterBtn>
            <div className="relative flex">
              <LetterBtn
                title="Sublinhado"
                active={fmt.underline}
                className="underline"
                onClick={() => apply(() => exec("underline"))}
              >
                S
              </LetterBtn>
              <SplitArrow
                label="Estilos de sublinhado"
                open={open === "underline"}
                onClick={() =>
                  setOpen(open === "underline" ? null : "underline")
                }
              />
              {open === "underline" && (
                <Menu>
                  <MenuItem
                    icon={
                      <span className="text-[11px] font-semibold underline text-[#2b579a]">
                        U
                      </span>
                    }
                    onClick={() => {
                      apply(() => exec("underline"));
                      setOpen(null);
                    }}
                  >
                    Sublinhado
                  </MenuItem>
                  <MenuItem
                    icon={
                      <span
                        className="text-[11px] font-semibold text-[#2b579a]"
                        style={{ textDecoration: "underline double" }}
                      >
                        U
                      </span>
                    }
                    onClick={setDoubleUnderline}
                  >
                    Sublinhado duplo
                  </MenuItem>
                  <MenuItem
                    icon={
                      <span className="text-[11px] font-semibold text-[#888]">
                        U
                      </span>
                    }
                    onClick={() => {
                      if (fmt.underline) apply(() => exec("underline"));
                      setOpen(null);
                    }}
                  >
                    Sem sublinhado
                  </MenuItem>
                </Menu>
              )}
            </div>
            <LetterBtn
              title="Tachado"
              active={fmt.strike}
              className="line-through"
              onClick={() => apply(() => exec("strikeThrough"))}
            >
              ab
            </LetterBtn>
            <LetterBtn
              title="Subscrito"
              active={fmt.subscript}
              onClick={() => apply(() => exec("subscript"))}
            >
              <span className="text-[11px]">
                x<sub className="text-[8px]">2</sub>
              </span>
            </LetterBtn>
            <LetterBtn
              title="Sobrescrito"
              active={fmt.superscript}
              onClick={() => apply(() => exec("superscript"))}
            >
              <span className="text-[11px]">
                x<sup className="text-[8px]">2</sup>
              </span>
            </LetterBtn>
          </div>

          {/* Linha 3: efeitos · realce · cor · Aa */}
          <div className="flex items-center gap-px">
            <div className="relative">
              <button
                type="button"
                title="Efeitos de texto"
                aria-label="Efeitos de texto"
                aria-expanded={open === "effects"}
                onPointerDown={keepWordFocus}
                onMouseDown={keepWordFocus}
                onClick={() => setOpen(open === "effects" ? null : "effects")}
                className={`flex h-6 w-6 items-center justify-center rounded hover:bg-white ${
                  open === "effects" ? "bg-[#c5d3e8]" : ""
                }`}
              >
                <TextEffectsIcon />
              </button>
              {open === "effects" && (
                <Menu wide>
                  <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                    Estilos de texto
                  </p>
                  <div className="grid grid-cols-5 gap-1 px-2 pb-2">
                    {TEXT_PRESETS.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        title={p.label}
                        onPointerDown={keepWordFocus}
                        onMouseDown={keepWordFocus}
                        onClick={() => {
                          apply(() => applyInlineTextStyle(p.css));
                          setOpen(null);
                        }}
                        className="flex h-8 items-center justify-center rounded border border-[#ddd] bg-white text-[15px] font-bold hover:bg-[#eef3fa]"
                        style={p.css}
                      >
                        A
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-[#ddd] pt-1">
                    {TEXT_EFFECTS.map((e) => (
                      <MenuItem
                        key={e.id}
                        onClick={() => {
                          apply(() => applyInlineTextStyle(e.css));
                          setOpen(null);
                        }}
                      >
                        {e.label}
                      </MenuItem>
                    ))}
                  </div>
                </Menu>
              )}
            </div>

            <div className="relative flex">
              <button
                type="button"
                title="Cor do realce do texto"
                aria-expanded={open === "highlight"}
                onPointerDown={keepWordFocus}
                onMouseDown={keepWordFocus}
                onClick={() =>
                  setOpen(open === "highlight" ? null : "highlight")
                }
                className={`flex h-6 items-center gap-px rounded px-0.5 hover:bg-white ${
                  open === "highlight" ? "bg-[#c5d3e8]" : ""
                }`}
              >
                <HighlightIcon />
                <ChevronDown size={9} className="text-[#555]" />
              </button>
              {open === "highlight" && (
                <Menu>
                  <MenuItem
                    onClick={() => {
                      apply(() => applyWordHighlight(null));
                      setOpen(null);
                    }}
                  >
                    Sem cor
                  </MenuItem>
                  <div className="grid grid-cols-6 gap-1 px-2 py-1.5">
                    {[
                      "#ffff00",
                      "#00ff00",
                      "#00ffff",
                      "#ff00ff",
                      "#0000ff",
                      "#ff0000",
                      "#000080",
                      "#008080",
                      "#008000",
                      "#800000",
                      "#800080",
                      "#808000",
                    ].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        onPointerDown={keepWordFocus}
                        onMouseDown={keepWordFocus}
                        onClick={() => {
                          apply(() => applyWordHighlight(hex));
                          setOpen(null);
                        }}
                        className="h-5 w-5 rounded-sm border border-[#bbb]"
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                </Menu>
              )}
            </div>

            <FontColorPicker
              mini
              color={fmt.color}
              onPick={(hex) => apply(() => exec("foreColor", hex))}
            />

            <div className="relative flex">
              <button
                type="button"
                title="Maiúsculas/Minúsculas"
                aria-expanded={open === "case"}
                onPointerDown={keepWordFocus}
                onMouseDown={keepWordFocus}
                onClick={() => setOpen(open === "case" ? null : "case")}
                className={`flex h-6 items-center gap-px rounded px-1 text-[11px] font-semibold text-[#333] hover:bg-white ${
                  open === "case" ? "bg-[#c5d3e8]" : ""
                }`}
              >
                Aa
                <ChevronDown size={9} className="text-[#555]" />
              </button>
              {open === "case" && (
                <Menu side="right">
                  <MenuItem
                    onClick={() => {
                      apply(() => applyWordTextCase("sentence"));
                      setOpen(null);
                    }}
                  >
                    Tipo sentença
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      apply(() => applyWordTextCase("lower"));
                      setOpen(null);
                    }}
                  >
                    minúsculas
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      apply(() => applyWordTextCase("upper"));
                      setOpen(null);
                    }}
                  >
                    MAIÚSCULAS
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      apply(() => applyWordTextCase("title"));
                      setOpen(null);
                    }}
                  >
                    Maiúscula Em Cada Palavra
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      apply(() => applyWordTextCase("toggle"));
                      setOpen(null);
                    }}
                  >
                    aLTERNAR cASO
                  </MenuItem>
                </Menu>
              )}
            </div>
          </div>
        </div>

        <div className="mt-auto flex w-full items-center justify-center gap-1">
          <span className="hidden text-center text-[9px] font-semibold uppercase tracking-wide text-[#666] sm:inline">
            Fonte
          </span>
          <button
            type="button"
            title="Fonte"
            aria-label="Abrir caixa de diálogo Fonte"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => setFontDialog(true)}
            className="hidden h-3.5 w-3.5 items-center justify-center rounded-sm text-[#555] hover:bg-[#e6e6e6] sm:flex"
          >
            <DialogLauncherIcon />
          </button>
        </div>
      </div>

      <span className="my-0.5 w-px shrink-0 self-stretch bg-[#d0d0d0]" />

      {/* Grupo Parágrafo — layout 3 linhas como no Word */}
      <div className="relative flex shrink-0 flex-col items-center justify-end gap-0.5 px-0.5">
        <div className="flex flex-col gap-px">
          {/* Linha 1: listas | recuos */}
          <div className="flex items-center gap-px">
            <div className="relative flex">
              <IconMini
                title="Marcadores"
                onClick={() => apply(() => applyBulletMarker("•"), "block")}
              >
                <ListBulletsIcon />
              </IconMini>
              <SplitArrow
                label="Biblioteca de marcadores"
                open={open === "bullets"}
                onClick={() => setOpen(open === "bullets" ? null : "bullets")}
              />
              {open === "bullets" && (
                <Menu side="right" wide>
                  <p className="px-2 pb-1 pt-0.5 text-[10px] font-bold text-[#555]">
                    Biblioteca de Marcadores
                  </p>
                  <div className="grid grid-cols-4 gap-1 px-2 pb-2">
                    {BULLET_LIBRARY.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        title={b.label}
                        onPointerDown={keepWordFocus}
                        onMouseDown={keepWordFocus}
                        onClick={() => {
                          apply(() => applyBulletMarker(b.marker), "block");
                          setOpen(null);
                        }}
                        className="flex h-8 items-center justify-center rounded border border-[#ddd] bg-white text-sm hover:bg-[#eef3fa]"
                      >
                        {b.preview}
                      </button>
                    ))}
                  </div>
                </Menu>
              )}
            </div>

            <div className="relative flex">
              <IconMini
                title="Numeração"
                onClick={() =>
                  apply(() => applyNumberedListStyle("decimal"), "block")
                }
              >
                <ListNumbersIcon />
              </IconMini>
              <SplitArrow
                label="Biblioteca de numeração"
                open={open === "numbers"}
                onClick={() => setOpen(open === "numbers" ? null : "numbers")}
              />
              {open === "numbers" && (
                <Menu side="right">
                  {[
                    ["decimal", "1, 2, 3…"],
                    ["lower-alpha", "a, b, c…"],
                    ["upper-alpha", "A, B, C…"],
                    ["lower-roman", "i, ii, iii…"],
                    ["upper-roman", "I, II, III…"],
                  ].map(([style, label]) => (
                    <MenuItem
                      key={style}
                      onClick={() => {
                        apply(() => applyNumberedListStyle(style), "block");
                        setOpen(null);
                      }}
                    >
                      {label}
                    </MenuItem>
                  ))}
                  <div className="my-1 border-t border-[#ddd]" />
                  <MenuItem
                    onClick={() => {
                      apply(() => exec("insertOrderedList"), "block");
                      setOpen(null);
                    }}
                  >
                    Remover numeração
                  </MenuItem>
                </Menu>
              )}
            </div>

            <div className="relative flex">
              <IconMini
                title="Lista multinível"
                onClick={() => apply(() => applyMultilevelList(), "block")}
              >
                <ListMultiIcon />
              </IconMini>
              <SplitArrow
                label="Lista multinível"
                open={open === "multilevel"}
                onClick={() =>
                  setOpen(open === "multilevel" ? null : "multilevel")
                }
              />
              {open === "multilevel" && (
                <Menu side="right">
                  <MenuItem
                    onClick={() => {
                      apply(() => applyMultilevelList(), "block");
                      setOpen(null);
                    }}
                  >
                    1 / a / i
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      apply(() => {
                        applyNumberedListStyle("decimal");
                        document.execCommand("indent");
                        document.execCommand("indent");
                      }, "block");
                      setOpen(null);
                    }}
                  >
                    Aumentar nível
                  </MenuItem>
                  <MenuItem
                    onClick={() => {
                      apply(() => document.execCommand("outdent"), "block");
                      setOpen(null);
                    }}
                  >
                    Diminuir nível
                  </MenuItem>
                </Menu>
              )}
            </div>

            <span className="mx-0.5 h-5 w-px bg-[#d0d0d0]" />

            <IconMini
              title="Diminuir recuo"
              onClick={() =>
                apply((root) => {
                  adjustWordIndent(root, -1);
                }, "block")
              }
            >
              <IndentDecIcon />
            </IconMini>
            <IconMini
              title="Aumentar recuo"
              onClick={() =>
                apply((root) => {
                  adjustWordIndent(root, 1);
                }, "block")
              }
            >
              <IndentIncIcon />
            </IconMini>
          </div>

          {/* Linha 2: alinhamento | espaçamento */}
          <div className="flex items-center gap-px">
            <IconMini
              title="Alinhar à esquerda"
              active={fmt.align === "left"}
              onClick={() => apply(() => exec("justifyLeft"), "block")}
            >
              <AlignLeft size={13} />
            </IconMini>
            <IconMini
              title="Centralizar"
              active={fmt.align === "center"}
              onClick={() => apply(() => exec("justifyCenter"), "block")}
            >
              <AlignCenter size={13} />
            </IconMini>
            <IconMini
              title="Alinhar à direita"
              active={fmt.align === "right"}
              onClick={() => apply(() => exec("justifyRight"), "block")}
            >
              <AlignRight size={13} />
            </IconMini>
            <IconMini
              title="Justificar"
              active={fmt.align === "justify"}
              onClick={() => apply(() => exec("justifyFull"), "block")}
            >
              <AlignJustify size={13} />
            </IconMini>

            <span className="mx-0.5 h-5 w-px bg-[#d0d0d0]" />

            <div className="relative flex">
              <button
                type="button"
                title="Espaçamento entre linhas e parágrafos"
                aria-label="Espaçamento entre linhas e parágrafos"
                aria-expanded={open === "spacing"}
                onPointerDown={keepWordFocus}
                onMouseDown={keepWordFocus}
                onClick={() => setOpen(open === "spacing" ? null : "spacing")}
                className={`flex h-6 items-center gap-px rounded px-0.5 hover:bg-white ${
                  open === "spacing" ? "bg-[#c5d3e8]" : ""
                }`}
              >
                <LineSpacingIcon />
                <ChevronDown size={9} className="text-[#555]" />
              </button>
              {open === "spacing" && (
                <Menu side="right">
                  {[1, 1.15, 1.5, 2, 2.5, 3].map((sp) => (
                    <MenuItem key={sp} onClick={() => setLineHeight(sp)}>
                      {sp}
                    </MenuItem>
                  ))}
                  <div className="my-1 border-t border-[#ddd]" />
                  <MenuItem
                    onClick={() => {
                      setOpen(null);
                      openParaDialog();
                    }}
                  >
                    Opções de espaçamento de linha…
                  </MenuItem>
                </Menu>
              )}
            </div>
          </div>

          {/* Linha 3: sombreamento, bordas, classificar, ¶ */}
          <div className="flex items-center gap-px">
            <div className="relative flex">
              <IconMini
                title="Sombreamento"
                active={open === "shading"}
                onClick={() => setOpen(open === "shading" ? null : "shading")}
              >
                <ShadingIcon />
              </IconMini>
              <SplitArrow
                label="Cor do sombreamento"
                open={open === "shading"}
                onClick={() => setOpen(open === "shading" ? null : "shading")}
              />
              {open === "shading" && (
                <Menu side="right" scroll minWidthClass="min-w-[12rem]">
                  <MenuItem
                    onClick={() => {
                      apply(() => applyParagraphShading(null));
                      setOpen(null);
                    }}
                  >
                    Sem cor
                  </MenuItem>
                  <div className="grid grid-cols-10 gap-0.5 px-2 py-1.5">
                    {WORD_THEME_GRID.flat().map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        onPointerDown={keepWordFocus}
                        onMouseDown={keepWordFocus}
                        onClick={() => {
                          apply(() => applyParagraphShading(hex));
                          setOpen(null);
                        }}
                        className="h-4 w-4 rounded-sm border border-[#bbb]"
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                </Menu>
              )}
            </div>

            <div className="relative flex">
              <IconMini
                title="Bordas"
                active={open === "borders"}
                onClick={() => setOpen(open === "borders" ? null : "borders")}
              >
                <BordersIcon />
              </IconMini>
              <SplitArrow
                label="Bordas"
                open={open === "borders"}
                onClick={() => setOpen(open === "borders" ? null : "borders")}
              />
              {open === "borders" && (
                <Menu side="right" scroll>
                  {BORDER_ITEMS.map((item, i) =>
                    item === "div" ? (
                      <div key={`d-${i}`} className="my-1 border-t border-[#ddd]" />
                    ) : (
                      <MenuItem
                        key={item.id}
                        onClick={() => {
                          apply(() => applyWordBorder(item.id), "block");
                          setOpen(null);
                        }}
                      >
                        <span className="flex items-center gap-2">
                          <BorderPreview kind={item.id} />
                          {item.label}
                        </span>
                      </MenuItem>
                    )
                  )}
                </Menu>
              )}
            </div>

            <IconMini
              title="Classificar"
              onClick={() =>
                apply((root) => {
                  if (!sortWordBlocks(root)) {
                    /* keep silent; studio may flash via no-op */
                  }
                }, "block")
              }
            >
              <SortIcon />
            </IconMini>

            <IconMini
              title="Mostrar/Ocultar ¶"
              active={showMarks}
              onClick={() => {
                const roots = Array.from(
                  document.querySelectorAll<HTMLElement>(
                    ".word-studio-page [contenteditable=true]"
                  )
                );
                if (roots.length === 0) return;
                setShowMarks(toggleWordShowMarks(roots));
              }}
            >
              <PilcrowIcon />
            </IconMini>
          </div>
        </div>

        <div className="flex w-full items-center justify-center gap-1">
          <span className="hidden text-center text-[9px] font-semibold uppercase tracking-wide text-[#666] sm:inline">
            Parágrafo
          </span>
          <button
            type="button"
            title="Parágrafo"
            aria-label="Abrir caixa de diálogo Parágrafo"
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={openParaDialog}
            className="hidden h-3.5 w-3.5 items-center justify-center rounded-sm text-[#555] hover:bg-[#e6e6e6] sm:flex"
          >
            <DialogLauncherIcon />
          </button>
        </div>
      </div>

      <span className="my-0.5 w-px shrink-0 self-stretch bg-[#d0d0d0]" />

      <RibbonGroup label="Estilos">
        <div className="relative">
          <button
            type="button"
            title="Estilos"
            aria-label="Estilos"
            aria-expanded={open === "styles"}
            onPointerDown={keepWordFocus}
            onMouseDown={keepWordFocus}
            onClick={() => setOpen(open === "styles" ? null : "styles")}
            className={`flex h-[3.4rem] min-w-[3.2rem] flex-col items-center justify-center gap-0.5 rounded px-1.5 text-[10px] font-semibold text-[#333] hover:bg-white ${
              open === "styles" ? "bg-[#c5d3e8]" : ""
            }`}
          >
            <span className="text-base leading-none">Aa</span>
            <span className="flex items-center gap-0.5">
              Estilos
              <ChevronDown size={9} className="text-[#555]" />
            </span>
          </button>
          {open === "styles" && (
            <Menu side="right" scroll minWidthClass="min-w-[17rem] sm:min-w-[22rem]">
              {styleFilterOpen && (
                <div className="border-b border-[#e5e5e5] px-2 py-1.5">
                  <input
                    value={styleFilter}
                    onChange={(e) => setStyleFilter(e.target.value)}
                    onPointerDown={(e) => e.stopPropagation()}
                    placeholder="Aplicar estilos… digite o nome"
                    className="h-8 w-full rounded border border-[#c5c5c5] px-2 text-xs"
                    autoFocus
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-1 p-2 sm:grid-cols-3 md:grid-cols-4">
                {WORD_STYLE_GALLERY.filter((s) =>
                  styleFilter.trim()
                    ? s.label
                        .toLowerCase()
                        .includes(styleFilter.trim().toLowerCase())
                    : true
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.label}
                    onPointerDown={keepWordFocus}
                    onMouseDown={keepWordFocus}
                    onClick={() => {
                      apply((root) => applyWordGalleryStyle(s.id, root));
                      setOpen(null);
                      setCreating(false);
                      setStyleFilterOpen(false);
                      setStyleFilter("");
                    }}
                    className="flex h-[3.1rem] items-center justify-center overflow-hidden rounded border border-[#ddd] bg-white px-1 text-center hover:border-[#2b579a] hover:bg-[#eef3fa]"
                  >
                    <span
                      className="line-clamp-2 w-full leading-tight"
                      style={s.preview}
                    >
                      {s.label}
                    </span>
                  </button>
                ))}
                {customStyles
                  .filter((s) =>
                    styleFilter.trim()
                      ? s.nome
                          .toLowerCase()
                          .includes(styleFilter.trim().toLowerCase())
                      : true
                  )
                  .map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      title={s.nome}
                      onPointerDown={keepWordFocus}
                      onMouseDown={keepWordFocus}
                      onClick={() => {
                        apply((root) => applyWordCustomStyle(s, root));
                        setOpen(null);
                        setCreating(false);
                        setStyleFilterOpen(false);
                        setStyleFilter("");
                      }}
                      className="flex h-[3.1rem] items-center justify-center overflow-hidden rounded border border-[#c5d3e8] bg-[#f7faff] px-1 text-center hover:border-[#2b579a]"
                    >
                      <span
                        className="line-clamp-2 w-full leading-tight"
                        style={{
                          fontFamily: s.fontFamily,
                          fontSize: `${Math.min(14, s.fontSize)}pt`,
                          color: s.color,
                          fontWeight: s.bold ? 700 : 400,
                          fontStyle: s.italic ? "italic" : "normal",
                          textDecoration: s.underline ? "underline" : "none",
                        }}
                      >
                        {s.nome}
                      </span>
                    </button>
                  ))}
              </div>
              <div className="border-t border-[#e5e5e5] pt-1">
                {creating ? (
                  <div className="space-y-1.5 px-2 py-1.5">
                    <p className="text-[10px] font-bold text-[#555]">
                      Nome do estilo (usa a formatação atual)
                    </p>
                    <input
                      value={newStyleName}
                      onChange={(e) => setNewStyleName(e.target.value)}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="h-8 w-full rounded border border-[#c5c5c5] px-2 text-xs"
                      placeholder="Ex.: Destaque azul"
                      maxLength={40}
                    />
                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="flex-1 rounded border border-[#ccc] py-1.5 text-[11px] font-semibold"
                        onClick={() => {
                          setCreating(false);
                          setNewStyleName("");
                        }}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className="flex-1 rounded bg-[#2b579a] py-1.5 text-[11px] font-bold text-white disabled:opacity-50"
                        disabled={!newStyleName.trim()}
                        onClick={() => {
                          const nome = newStyleName.trim();
                          if (!nome) return;
                          onCreateStyle(nome);
                          setNewStyleName("");
                          setCreating(false);
                          setOpen(null);
                        }}
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <MenuItem
                      icon={
                        <span className="text-[11px] font-bold text-[#2b579a]">
                          +
                        </span>
                      }
                      onClick={() => {
                        setCreating(true);
                        setNewStyleName("");
                        setStyleFilterOpen(false);
                      }}
                    >
                      Criar um estilo…
                    </MenuItem>
                    <MenuItem
                      icon={
                        <span className="text-[10px] font-semibold text-[#c00]">
                          ⌫
                        </span>
                      }
                      onClick={() => {
                        apply((root) => clearWordBlockStyle(root), "block");
                        setOpen(null);
                      }}
                    >
                      Limpar formatação
                    </MenuItem>
                    <MenuItem
                      icon={
                        <span className="text-[10px] font-semibold text-[#2b579a]">
                          Aa
                        </span>
                      }
                      onClick={() => {
                        setStyleFilterOpen(true);
                        setStyleFilter("");
                        setCreating(false);
                      }}
                    >
                      Aplicar estilos…
                    </MenuItem>
                  </>
                )}
              </div>
            </Menu>
          )}
        </div>
      </RibbonGroup>
      </RibbonToolsScroll>

      {paraDialog ? (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-3 sm:items-center"
          role="dialog"
          aria-modal
          onClick={() => setParaDialog(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[#c5c5c5] bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-2 text-sm font-bold text-[#2b579a]">Parágrafo</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="space-y-0.5">
                <span className="text-[#666]">Recuo esquerdo (cm)</span>
                <input
                  value={paraLeft}
                  onChange={(e) => setParaLeft(e.target.value)}
                  className="h-8 w-full rounded border border-[#ccc] px-2"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[#666]">Recuo direito (cm)</span>
                <input
                  value={paraRight}
                  onChange={(e) => setParaRight(e.target.value)}
                  className="h-8 w-full rounded border border-[#ccc] px-2"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[#666]">1ª linha (cm)</span>
                <input
                  value={paraFirst}
                  onChange={(e) => setParaFirst(e.target.value)}
                  className="h-8 w-full rounded border border-[#ccc] px-2"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[#666]">Espaçamento entre linhas</span>
                <input
                  value={paraLine}
                  onChange={(e) => setParaLine(e.target.value)}
                  className="h-8 w-full rounded border border-[#ccc] px-2"
                />
              </label>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                className="rounded px-3 py-1.5 text-xs hover:bg-[#eee]"
                onClick={() => setParaDialog(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="rounded bg-[#2b579a] px-3 py-1.5 text-xs font-semibold text-white"
                onClick={applyParaDialog}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {fontDialog ? (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-3 sm:items-center"
          role="dialog"
          aria-modal
          onClick={() => setFontDialog(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[#c5c5c5] bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-2 text-sm font-bold text-[#2b579a]">Fonte</h2>
            <div className="space-y-2 text-xs">
              <label className="block space-y-0.5">
                <span className="text-[#666]">Fonte</span>
                <select
                  className="h-8 w-full rounded border border-[#ccc] px-2"
                  value={fontValue}
                  onChange={(e) => apply(() => exec("fontName", e.target.value))}
                  style={{ fontFamily: fontValue }}
                >
                  {WORD_FONTS.map((f) => (
                    <option key={f} value={f} style={{ fontFamily: f }}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-0.5">
                <span className="text-[#666]">Tamanho (1–120)</span>
                <input
                  type="number"
                  min={WORD_FONT_SIZE_MIN}
                  max={WORD_FONT_SIZE_MAX}
                  defaultValue={displaySize}
                  className="h-8 w-full rounded border border-[#ccc] px-2"
                  onBlur={(e) => {
                    const n = Number.parseInt(e.target.value, 10);
                    if (Number.isFinite(n)) {
                      apply((root) => applyFontSizePx(n, root));
                    }
                  }}
                />
              </label>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                className="rounded bg-[#2b579a] px-3 py-1.5 text-xs font-semibold text-white"
                onClick={() => setFontDialog(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </RibbonBar>
  );
}

const WORD_STYLE_GALLERY: {
  id: WordGalleryStyleId;
  label: string;
  preview: CSSProperties;
}[] = [
  { id: "normal", label: "Normal", preview: { fontSize: "12px", color: "#222" } },
  {
    id: "no-spacing",
    label: "Sem Espaçamento",
    preview: { fontSize: "12px", color: "#222", lineHeight: 1 },
  },
  {
    id: "h1",
    label: "Título 1",
    preview: { fontSize: "16px", fontWeight: 700, color: "#2b579a" },
  },
  {
    id: "h2",
    label: "Título 2",
    preview: { fontSize: "14px", fontWeight: 700, color: "#2b579a" },
  },
  {
    id: "title",
    label: "Título",
    preview: { fontSize: "18px", fontWeight: 700, color: "#111" },
  },
  {
    id: "subtitle",
    label: "Subtítulo",
    preview: { fontSize: "12px", fontStyle: "italic", color: "#666" },
  },
  {
    id: "subtle-emphasis",
    label: "Ênfase Sutil",
    preview: { fontSize: "12px", fontStyle: "italic", color: "#5a5a5a" },
  },
  {
    id: "emphasis",
    label: "Ênfase",
    preview: { fontSize: "12px", fontStyle: "italic", color: "#222" },
  },
  {
    id: "intense-emphasis",
    label: "Ênfase Intensa",
    preview: {
      fontSize: "12px",
      fontStyle: "italic",
      fontWeight: 700,
      color: "#2b579a",
    },
  },
  {
    id: "strong",
    label: "Forte",
    preview: { fontSize: "12px", fontWeight: 700, color: "#111" },
  },
  {
    id: "quote",
    label: "Citação",
    preview: { fontSize: "12px", fontStyle: "italic", color: "#333" },
  },
  {
    id: "intense-quote",
    label: "Citação Intensa",
    preview: {
      fontSize: "11px",
      fontStyle: "italic",
      color: "#2b579a",
      borderTop: "1px solid #2b579a",
      borderBottom: "1px solid #2b579a",
      padding: "2px 0",
    },
  },
  {
    id: "subtle-ref",
    label: "Referência Sutil",
    preview: {
      fontSize: "10px",
      letterSpacing: "0.05em",
      textTransform: "uppercase",
      color: "#666",
    },
  },
  {
    id: "intense-ref",
    label: "Referência Intensa",
    preview: {
      fontSize: "10px",
      fontWeight: 700,
      letterSpacing: "0.05em",
      textTransform: "uppercase",
      color: "#2b579a",
    },
  },
  {
    id: "book-title",
    label: "Título do Livro",
    preview: {
      fontSize: "12px",
      fontWeight: 700,
      fontStyle: "italic",
      color: "#111",
    },
  },
  {
    id: "list-paragraph",
    label: "Parágrafo da Lista",
    preview: { fontSize: "12px", color: "#222", paddingLeft: "0.4rem" },
  },
];

function LetterBtn({
  title,
  active,
  className = "",
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  className?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex h-6 min-w-6 items-center justify-center rounded px-1 text-[13px] leading-none text-[#333] ${
        active ? "bg-[#c5d3e8] text-[#1b4f8a]" : "hover:bg-white"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function IconMini({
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
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex h-6 w-6 items-center justify-center rounded text-[#333] ${
        active ? "bg-[#c5d3e8] text-[#1b4f8a]" : "hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}

function SplitArrow({
  label,
  open,
  onClick,
}: {
  label: string;
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-expanded={open}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex h-6 w-3 items-center justify-center rounded-r text-[#555] hover:bg-white ${
        open ? "bg-[#c5d3e8]" : ""
      }`}
    >
      <ChevronDown size={9} />
    </button>
  );
}

function ClearFormatIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <text x="1" y="11" fontSize="11" fontFamily="Calibri" fontWeight="700" fill="#222">
        A
      </text>
      <path d="M7.5 9.2l4.2-3.2 1.1 1.4-4.6 3.5-2.1.3z" fill="#c9a0dc" stroke="#8b5a9e" strokeWidth="0.6" />
    </svg>
  );
}

function PasteIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <rect x="7" y="4" width="10" height="3" rx="1" fill="#c5d3e8" stroke="#2b579a" strokeWidth="1" />
      <rect x="5" y="6" width="14" height="14" rx="1.5" fill="#fff" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M9 11h6M9 14h6M9 17h4" stroke="#5b9bd5" strokeWidth="1.2" />
    </svg>
  );
}

function CutIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <circle cx="4" cy="12" r="2" fill="none" stroke="#2b579a" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="2" fill="none" stroke="#2b579a" strokeWidth="1.2" />
      <path d="M5.5 10.5L13 3M10.5 10.5L3 3" stroke="#333" strokeWidth="1.2" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <rect x="5" y="3" width="8" height="10" fill="#fff" stroke="#2b579a" strokeWidth="1.2" />
      <rect x="3" y="5" width="8" height="10" fill="#e8f0fa" stroke="#2b579a" strokeWidth="1.2" />
    </svg>
  );
}

function FormatPainterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 11h7l1.5-4H4.5L3 11z" fill="#f4a460" stroke="#b87333" strokeWidth="0.8" />
      <rect x="9" y="2" width="4" height="5" rx="0.5" fill="#5b9bd5" stroke="#2b579a" strokeWidth="0.8" />
    </svg>
  );
}

function HighlightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 10l5-7 2 1.5-5 7H3v-1.5z" fill="#5b9bd5" stroke="#2b579a" strokeWidth="0.7" />
      <rect x="2" y="12.5" width="12" height="2" fill="#ffe566" stroke="#c9a800" strokeWidth="0.5" />
    </svg>
  );
}

function GrowFontIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="13" fontSize="12" fontWeight="700" fill="#333">
        A
      </text>
      <path d="M11 9V3M8.5 5.5L11 3l2.5 2.5" stroke="#2b579a" fill="none" strokeWidth="1.3" />
    </svg>
  );
}

function ShrinkFontIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="13" fontSize="12" fontWeight="700" fill="#333">
        A
      </text>
      <path d="M11 3v6M8.5 6.5L11 9l2.5-2.5" stroke="#2b579a" fill="none" strokeWidth="1.3" />
    </svg>
  );
}

function ListBulletsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
      <rect x="1.5" y="2.5" width="2.2" height="2.2" fill="#2b579a" />
      <rect x="1.5" y="7" width="2.2" height="2.2" fill="#2b579a" />
      <rect x="1.5" y="11.5" width="2.2" height="2.2" fill="#2b579a" />
      <path d="M6 3.5h8M6 8h8M6 12.5h8" stroke="#333" strokeWidth="1.3" />
    </svg>
  );
}

function ListNumbersIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="5" fontSize="5" fill="#2b579a" fontWeight="700">
        1
      </text>
      <text x="1" y="9.2" fontSize="5" fill="#2b579a" fontWeight="700">
        2
      </text>
      <text x="1" y="13.5" fontSize="5" fill="#2b579a" fontWeight="700">
        3
      </text>
      <path d="M6 3.5h8M6 8h8M6 12.5h8" stroke="#333" strokeWidth="1.3" />
    </svg>
  );
}

function ListMultiIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
      <text x="1" y="5" fontSize="5" fill="#2b579a" fontWeight="700">
        1
      </text>
      <text x="4" y="9.2" fontSize="5" fill="#2b579a" fontWeight="700">
        a
      </text>
      <text x="7" y="13.5" fontSize="5" fill="#2b579a" fontWeight="700">
        i
      </text>
      <path d="M6 3.5h8M9 8h5M12 12.5h2.5" stroke="#333" strokeWidth="1.2" />
    </svg>
  );
}

function IndentDecIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <path d="M7 8H2.5M4 5.5L1.5 8 4 10.5" stroke="#2b579a" fill="none" strokeWidth="1.3" />
      <path d="M7 3.5h8M7 8h8M7 12.5h8" stroke="#333" strokeWidth="1.2" />
    </svg>
  );
}

function IndentIncIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <path d="M2 8h4.5M5 5.5L7.5 8 5 10.5" stroke="#2b579a" fill="none" strokeWidth="1.3" />
      <path d="M9 3.5h6M9 8h6M9 12.5h6" stroke="#333" strokeWidth="1.2" />
    </svg>
  );
}

function ShadingIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 10l4-7 4 7H3z" fill="#5b9bd5" stroke="#2b579a" strokeWidth="0.8" />
      <rect x="2" y="12" width="12" height="2.2" fill="#2b579a" />
    </svg>
  );
}

function SortIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <text x="2" y="7" fontSize="7" fontWeight="700" fill="#333">
        A
      </text>
      <text x="2" y="14" fontSize="7" fontWeight="700" fill="#333">
        Z
      </text>
      <path d="M11 3v10M9 10.5L11 13.5 13 10.5" stroke="#2b579a" fill="none" strokeWidth="1.3" />
    </svg>
  );
}

function PilcrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
      <text x="3" y="13" fontSize="13" fontFamily="Georgia,serif" fill="#333">
        ¶
      </text>
    </svg>
  );
}

function DialogLauncherIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
      <rect x="1" y="1" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M5 5l3.5 3.5M6.5 8.5h2v-2" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  );
}

function cssLenToCm(v: string): number {
  const s = (v || "").trim();
  if (!s) return 0;
  const n = parseFloat(s);
  if (!Number.isFinite(n)) return 0;
  if (s.endsWith("cm")) return Math.round(n * 100) / 100;
  if (s.endsWith("mm")) return Math.round((n / 10) * 100) / 100;
  if (s.endsWith("px")) return Math.round((n / 37.8) * 100) / 100;
  return Math.round(n * 100) / 100;
}

function LineSpacingIcon() {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden>
      <path
        d="M3 1.5v11M1.5 3L3 1.5 4.5 3M1.5 11L3 12.5 4.5 11"
        stroke="#2b579a"
        fill="none"
        strokeWidth="1.2"
      />
      <path d="M7 3h8M7 6.2h8M7 9.4h8M7 12.5h8" stroke="#333" strokeWidth="1.2" />
    </svg>
  );
}

const BULLET_LIBRARY: {
  id: string;
  label: string;
  marker: string | null;
  preview: ReactNode;
}[] = [
  { id: "none", label: "Nenhum", marker: null, preview: <span className="text-[9px] text-[#666]">Nenhum</span> },
  { id: "disc", label: "Círculo", marker: "•", preview: "•" },
  { id: "circle", label: "Círculo vazio", marker: "○", preview: "○" },
  { id: "square", label: "Quadrado", marker: "■", preview: "■" },
  {
    id: "plus",
    label: "Cruz colorida",
    marker: "✚",
    preview: (
      <span className="grid grid-cols-2 gap-px">
        <span className="h-1.5 w-1.5 bg-[#c00000]" />
        <span className="h-1.5 w-1.5 bg-[#ffc000]" />
        <span className="h-1.5 w-1.5 bg-[#0070c0]" />
        <span className="h-1.5 w-1.5 bg-[#000]" />
      </span>
    ),
  },
  { id: "diamonds", label: "Losangos", marker: "❖", preview: "❖" },
  { id: "arrow", label: "Seta", marker: "➤", preview: "➤" },
  { id: "check", label: "Marca de seleção", marker: "✓", preview: "✓" },
];

const BORDER_ITEMS: ({ id: WordBorderKind; label: string } | "div")[] = [
  { id: "bottom", label: "Borda Inferior" },
  { id: "top", label: "Borda Superior" },
  { id: "left", label: "Borda Esquerda" },
  { id: "right", label: "Borda Direita" },
  "div",
  { id: "none", label: "Sem Borda" },
  { id: "all", label: "Todas as Bordas" },
  { id: "outside", label: "Bordas Externas" },
  { id: "inside", label: "Bordas Internas" },
  "div",
  { id: "inside-h", label: "Borda Horizontal Interna" },
  { id: "inside-v", label: "Borda Vertical Interna" },
  "div",
  { id: "hr", label: "Linha Horizontal" },
];

const TEXT_PRESETS: { label: string; css: Record<string, string> }[] = [
  { label: "Preto", css: { color: "#000000", WebkitTextStroke: "0", textShadow: "none" } },
  { label: "Contorno azul", css: { color: "transparent", WebkitTextStroke: "1.4px #2b579a", textShadow: "1px 1px 0 #c5d3e8" } },
  { label: "Contorno laranja", css: { color: "transparent", WebkitTextStroke: "1.4px #ed7d31", textShadow: "none" } },
  { label: "Contorno roxo", css: { color: "transparent", WebkitTextStroke: "1.4px #7030a0", textShadow: "none" } },
  { label: "Azul 3D", css: { color: "#2b579a", WebkitTextStroke: "0", textShadow: "0 1px 0 #fff, 0 2px 0 #1b4f8a" } },
  { label: "Cinza", css: { color: "#b4b4b4", WebkitTextStroke: "0", textShadow: "none" } },
  { label: "Roxo reflexo", css: { color: "#7030a0", WebkitTextStroke: "0", textShadow: "0 10px 8px rgba(112,48,160,0.35)" } },
  { label: "Contorno azul claro", css: { color: "transparent", WebkitTextStroke: "1.4px #5b9bd5", textShadow: "none" } },
  { label: "Branco azul", css: { color: "#ffffff", WebkitTextStroke: "1px #2b579a", textShadow: "2px 2px 4px rgba(0,0,0,0.3)" } },
  { label: "Verde", css: { color: "#548235", WebkitTextStroke: "0", textShadow: "none" } },
  { label: "Sombra forte", css: { color: "#000000", WebkitTextStroke: "1px #fff", textShadow: "3px 3px 0 #888" } },
  { label: "Cinza rosa", css: { color: "#595959", WebkitTextStroke: "0", textShadow: "2px 2px 0 #f4b6c8" } },
  { label: "Roxo rosa", css: { color: "#7030a0", WebkitTextStroke: "1px #fff", textShadow: "2px 2px 0 #f4b6c8" } },
  { label: "Laranja 3D", css: { color: "#ed7d31", WebkitTextStroke: "1px #fff", textShadow: "3px 3px 0 #c65911" } },
  { label: "Cinza suave", css: { color: "#f2f2f2", WebkitTextStroke: "0", textShadow: "1px 1px 2px #888" } },
];

const TEXT_EFFECTS: { id: string; label: string; css: Record<string, string> }[] = [
  { id: "outline", label: "Contorno", css: { color: "transparent", WebkitTextStroke: "1.4px #2b579a", textShadow: "none" } },
  { id: "shadow", label: "Sombra", css: { textShadow: "2px 2px 4px rgba(0,0,0,0.45)" } },
  { id: "reflect", label: "Reflexo", css: { textShadow: "0 12px 8px rgba(0,0,0,0.28)" } },
  { id: "glow", label: "Brilho", css: { textShadow: "0 0 8px #5b9bd5, 0 0 14px #2b579a" } },
];

function TextEffectsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <text x="1" y="11" fontSize="11" fontFamily="Calibri" fontWeight="700" fill="#2b579a">
        A
      </text>
      <text x="2" y="12" fontSize="11" fontFamily="Calibri" fontWeight="700" fill="#9bb7d4" opacity="0.7">
        A
      </text>
    </svg>
  );
}

function BordersIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <rect x="1.5" y="1.5" width="11" height="11" fill="#fff" stroke="#2b579a" strokeDasharray="1.5 1.2" />
      <path d="M1.5 7h11M7 1.5v11" stroke="#5b9bd5" strokeDasharray="1.2 1" />
    </svg>
  );
}

function BorderPreview({ kind }: { kind: WordBorderKind }) {
  const common = "h-4 w-4 shrink-0 rounded-[1px] bg-white";
  if (kind === "hr") {
    return <span className="text-[10px] text-[#333]">A—A</span>;
  }
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" className={common} aria-hidden>
      <rect x="2" y="2" width="10" height="10" fill="none" stroke="#bbb" strokeDasharray="1.2 1" />
      {kind === "bottom" && <path d="M2 12h10" stroke="#222" strokeWidth="1.6" />}
      {kind === "top" && <path d="M2 2h10" stroke="#222" strokeWidth="1.6" />}
      {kind === "left" && <path d="M2 2v10" stroke="#222" strokeWidth="1.6" />}
      {kind === "right" && <path d="M12 2v10" stroke="#222" strokeWidth="1.6" />}
      {kind === "none" && (
        <rect x="2" y="2" width="10" height="10" fill="none" stroke="#bbb" strokeDasharray="1.2 1" />
      )}
      {kind === "all" && (
        <>
          <rect x="2" y="2" width="10" height="10" fill="none" stroke="#222" strokeWidth="1.4" />
          <path d="M2 7h10M7 2v10" stroke="#222" strokeWidth="1.2" />
        </>
      )}
      {kind === "outside" && (
        <rect x="2" y="2" width="10" height="10" fill="none" stroke="#222" strokeWidth="1.6" />
      )}
      {kind === "inside" && <path d="M2 7h10M7 2v10" stroke="#222" strokeWidth="1.4" />}
      {kind === "inside-h" && <path d="M2 7h10" stroke="#222" strokeWidth="1.6" />}
      {kind === "inside-v" && <path d="M7 2v10" stroke="#222" strokeWidth="1.6" />}
    </svg>
  );
}
