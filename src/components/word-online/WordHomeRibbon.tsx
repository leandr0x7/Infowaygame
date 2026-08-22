"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, ChevronDown } from "lucide-react";
import { FontColorPicker } from "@/components/word-online/FontColorPicker";
import {
  Menu,
  MenuItem,
  keepWordFocus,
  useRibbonMenu,
} from "@/components/word-online/WordRibbonChrome";
import {
  applyBulletMarker,
  applyFontSizePx,
  applyInlineTextStyle,
  applyWordBorder,
  applyWordCustomStyle,
  applyWordGalleryStyle,
  clearWordBlockStyle,
  exec,
  type WordBorderKind,
  type WordGalleryStyleId,
  type WordSelectionFormat,
} from "@/lib/simulator/word-edit";
import { WORD_FONTS, WORD_FONT_SIZES } from "@/lib/simulator/word-types";
import type { WordCustomStyle } from "@/lib/data/documentos-word";

type MenuId = "underline" | "list" | "spacing" | "styles" | "borders" | "effects";

interface WordHomeRibbonProps {
  fmt: WordSelectionFormat;
  customStyles: WordCustomStyle[];
  onCreateStyle: (nome: string) => void;
  apply: (
    run: (root: HTMLElement) => void,
    scope?: "inline" | "block"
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
  const fontValue = WORD_FONTS.includes(
    fmt.fontFamily as (typeof WORD_FONTS)[number]
  )
    ? fmt.fontFamily
    : "Calibri";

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

  return (
    <div
      ref={box}
      className="word-studio-chrome relative z-40 flex shrink-0 items-stretch gap-1 overflow-visible bg-[#f3f3f3] px-1.5 py-1"
    >
      <div className="flex w-auto shrink-0 flex-col justify-center gap-0.5">
        <div className="flex gap-1">
          <select
            aria-label="Fonte"
            className="h-6 w-[7.75rem] shrink-0 rounded-sm border border-[#c5c5c5] bg-white px-1 text-[11px] text-[#222]"
            value={fontValue}
            onChange={(e) => apply(() => exec("fontName", e.target.value))}
          >
            {WORD_FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <select
            aria-label="Tamanho da fonte"
            className="h-6 w-[2.6rem] shrink-0 rounded-sm border border-[#c5c5c5] bg-white px-0.5 text-center text-[11px] text-[#222]"
            value={fmt.fontSize}
            onChange={(e) =>
              apply((root) => applyFontSizePx(Number(e.target.value), root))
            }
          >
            {WORD_FONT_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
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
                }}>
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
            title="Sobrescrito"
            active={fmt.superscript}
            onClick={() => apply(() => exec("superscript"))}
          >
            <span className="text-[11px]">
              x<sup className="text-[8px]">2</sup>
            </span>
          </LetterBtn>
          <span className="mx-0.5 h-5 w-px bg-[#d0d0d0]" />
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
          <button
            type="button"
            title="Limpar formatação"
            aria-label="Limpar formatação"
            onPointerDown={keepWordFocus}
              onMouseDown={keepWordFocus}
            onClick={() => apply(() => exec("removeFormat"))}
            className="flex h-6 w-6 items-center justify-center rounded hover:bg-white"
          >
            <ClearFormatIcon />
          </button>
          <FontColorPicker
            mini
            color={fmt.color}
            onPick={(hex) => apply(() => exec("foreColor", hex))}
          />
        </div>
      </div>

      <span className="my-0.5 w-px shrink-0 bg-[#d0d0d0]" />

      <div className="flex shrink-0 flex-col justify-center gap-0.5">
        <div className="flex items-center">
          <IconMini
            title="Esquerda"
            active={fmt.align === "left"}
            onClick={() => apply(() => exec("justifyLeft"), "block")}
          >
            <AlignLeft size={13} />
          </IconMini>
          <IconMini
            title="Centro"
            active={fmt.align === "center"}
            onClick={() => apply(() => exec("justifyCenter"), "block")}
          >
            <AlignCenter size={13} />
          </IconMini>
          <IconMini
            title="Direita"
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
          <div className="relative">
            <IconMini
              title="Bordas"
              active={open === "borders"}
              onClick={() => setOpen(open === "borders" ? null : "borders")}
            >
              <BordersIcon />
            </IconMini>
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
        </div>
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
              open={open === "list"}
              onClick={() => setOpen(open === "list" ? null : "list")}
            />
            {open === "list" && (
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
                <div className="border-t border-[#ddd] pt-1">
                  <MenuItem
                    onClick={() => {
                      apply(() => exec("insertOrderedList"), "block");
                      setOpen(null);
                    }}
                  >
                    Numeração
                  </MenuItem>
                </div>
              </Menu>
            )}
          </div>
          <div className="relative flex">
            <button
              type="button"
              title="Espaçamento entre linhas"
              aria-label="Espaçamento entre linhas"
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
                {[1, 1.15, 1.5, 2].map((sp) => (
                  <MenuItem key={sp} onClick={() => setLineHeight(sp)}>
                    {sp}
                  </MenuItem>
                ))}
              </Menu>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              title="Estilos"
              aria-label="Estilos"
              aria-expanded={open === "styles"}
              onPointerDown={keepWordFocus}
              onMouseDown={keepWordFocus}
              onClick={() => setOpen(open === "styles" ? null : "styles")}
              className={`flex h-6 items-center gap-0.5 rounded px-1 text-[10px] font-semibold text-[#333] hover:bg-white ${
                open === "styles" ? "bg-[#c5d3e8]" : ""
              }`}
            >
              Aa
              <ChevronDown size={9} className="text-[#555]" />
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
                        apply(
                          (root) => applyWordGalleryStyle(s.id, root),
                          "block"
                        );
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
                          apply(
                            (root) => applyWordCustomStyle(s, root),
                            "block"
                          );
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
        </div>
      </div>
    </div>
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
      <path d="M7.5 9.2l4.2-3.2 1.1 1.4-4.6 3.5-2.1.3z" fill="#f4b6c8" stroke="#c45c7a" strokeWidth="0.6" />
    </svg>
  );
}

function ListBulletsIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
      <circle cx="3" cy="4" r="1.2" fill="currentColor" />
      <circle cx="3" cy="8" r="1.2" fill="currentColor" />
      <circle cx="3" cy="12" r="1.2" fill="currentColor" />
      <path d="M6 4h8M6 8h8M6 12h8" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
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
