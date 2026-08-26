"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { keepWordFocus } from "@/components/word-online/WordRibbonChrome";
import { WordColorPalette } from "@/components/word-online/FontColorPicker";
import {
  ALL_PAGE_BORDER_SIDES,
  NO_PAGE_BORDER_SIDES,
  WORD_BORDER_FILLS,
  WORD_PAGE_BORDER_LINE_STYLES,
  WORD_PAGE_BORDER_WIDTHS,
  type WordDocLayout,
  type WordPageBorder,
  type WordPageBorderLineStyle,
  type WordPageBorderSides,
  type WordPageBorderWidthPt,
} from "@/lib/data/documentos-word";

type DialogTab = "bordas" | "pagina" | "sombra";

const SETTINGS: {
  id: WordPageBorder;
  label: string;
}[] = [
  { id: "none", label: "Nenhuma" },
  { id: "box", label: "Caixa" },
  { id: "shadow", label: "Sombra" },
  { id: "three_d", label: "3D" },
  { id: "custom", label: "Outra" },
];

export function WordPageBordersDialog({
  open,
  layout,
  onClose,
  onConfirm,
}: {
  open: boolean;
  layout: WordDocLayout;
  onClose: () => void;
  onConfirm: (patch: Partial<WordDocLayout>) => void;
}) {
  const [tab, setTab] = useState<DialogTab>("pagina");
  const [setting, setSetting] = useState<WordPageBorder>(layout.pageBorder);
  const [lineStyle, setLineStyle] = useState<WordPageBorderLineStyle>(
    layout.pageBorderLineStyle ?? "solid"
  );
  const [color, setColor] = useState(layout.pageBorderColor || "#000000");
  const [widthPt, setWidthPt] = useState<WordPageBorderWidthPt>(
    layout.pageBorderWidthPt ?? 0.5
  );
  const [sides, setSides] = useState<WordPageBorderSides>(
    layout.pageBorder === "none"
      ? { ...NO_PAGE_BORDER_SIDES }
      : layout.pageBorderSides?.top ||
          layout.pageBorderSides?.right ||
          layout.pageBorderSides?.bottom ||
          layout.pageBorderSides?.left
        ? { ...layout.pageBorderSides }
        : { ...ALL_PAGE_BORDER_SIDES }
  );
  const [pageShade, setPageShade] = useState(layout.pageColor || "#ffffff");
  const [colorOpen, setColorOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab("pagina");
    setSetting(layout.pageBorder);
    setLineStyle(layout.pageBorderLineStyle ?? "solid");
    setColor(layout.pageBorderColor || "#000000");
    setWidthPt(layout.pageBorderWidthPt ?? 0.5);
    setPageShade(layout.pageColor || "#ffffff");
    setColorOpen(false);
    if (layout.pageBorder === "none") {
      setSides({ ...NO_PAGE_BORDER_SIDES });
    } else if (layout.pageBorder === "custom" && layout.pageBorderSides) {
      setSides({ ...layout.pageBorderSides });
    } else {
      setSides({ ...ALL_PAGE_BORDER_SIDES });
    }
  }, [open, layout]);

  if (!open || typeof document === "undefined") return null;

  function pickSetting(id: WordPageBorder) {
    setSetting(id);
    if (id === "none") setSides({ ...NO_PAGE_BORDER_SIDES });
    else if (id !== "custom") setSides({ ...ALL_PAGE_BORDER_SIDES });
    else if (!sides.top && !sides.right && !sides.bottom && !sides.left) {
      setSides({ ...ALL_PAGE_BORDER_SIDES });
    }
  }

  function toggleSide(key: keyof WordPageBorderSides) {
    setSides((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      setSetting("custom");
      return next;
    });
  }

  function submit() {
    const patch: Partial<WordDocLayout> = {
      pageBorder: setting,
      pageBorderColor: color,
      pageBorderLineStyle: lineStyle,
      pageBorderWidthPt: widthPt,
      pageBorderSides:
        setting === "none"
          ? { ...NO_PAGE_BORDER_SIDES }
          : setting === "custom"
            ? { ...sides }
            : { ...ALL_PAGE_BORDER_SIDES },
    };
    if (tab === "sombra") {
      patch.pageColor = pageShade;
    }
    onConfirm(patch);
    onClose();
  }

  const previewBorder =
    setting === "none" || (!sides.top && !sides.right && !sides.bottom && !sides.left)
      ? "none"
      : `${Math.max(1, Math.round(widthPt * 1.33))}px ${
          lineStyle === "double"
            ? "double"
            : lineStyle === "dashed" || lineStyle === "dash_dot"
              ? "dashed"
              : lineStyle === "dotted"
                ? "dotted"
                : "solid"
        } ${color}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/35 p-2 sm:items-center sm:p-3"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="word-borders-title"
        className="flex max-h-[min(92vh,40rem)] w-full max-w-[min(34rem,100%)] flex-col overflow-hidden rounded-sm border border-[#8a8a8a] bg-[#f0f0f0] shadow-2xl"
        onMouseDown={keepWordFocus}
        onPointerDown={keepWordFocus}
      >
        <div className="flex items-center justify-between border-b border-[#cfcfcf] bg-white px-3 py-1.5">
          <h2
            id="word-borders-title"
            className="text-[13px] font-semibold text-[#222]"
          >
            Bordas e sombreamento
          </h2>
          <button
            type="button"
            className="rounded px-2 text-lg leading-none text-[#666] hover:bg-[#eee]"
            aria-label="Fechar"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="flex gap-1 border-b border-[#cfcfcf] bg-[#e8e8e8] px-2 pt-1">
          {(
            [
              ["bordas", "Bordas"],
              ["pagina", "Borda da página"],
              ["sombra", "Sombreamento"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-t px-2.5 py-1 text-[11px] font-semibold ${
                tab === id
                  ? "bg-[#f0f0f0] text-[#222]"
                  : "text-[#555] hover:bg-[#ddd]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "sombra" ? (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#444]">
                Preenchimento da página
              </p>
              <div className="rounded border border-[#c5c5c5] bg-white">
                <WordColorPalette
                  selected={pageShade}
                  onPick={(hex) => setPageShade(hex)}
                />
              </div>
              <button
                type="button"
                className="text-[11px] font-semibold text-[#2b579a] hover:underline"
                onClick={() => setPageShade("#ffffff")}
              >
                Sem cor (branco)
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,9rem)]">
              {/* Definição */}
              <div>
                <p className="mb-1 text-[10px] font-bold text-[#555]">
                  Definição
                </p>
                <div className="flex flex-col gap-1">
                  {SETTINGS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => pickSetting(s.id)}
                      className={`flex flex-col items-center gap-0.5 rounded border px-1 py-1.5 text-[10px] font-semibold ${
                        setting === s.id
                          ? "border-[#2b579a] bg-[#e8f0fe] text-[#1b4f8a]"
                          : "border-[#ccc] bg-white text-[#333] hover:bg-[#f7f7f7]"
                      }`}
                    >
                      <SettingIcon id={s.id} active={setting === s.id} />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Estilo / cor / largura */}
              <div className="min-w-0 space-y-2">
                <div>
                  <p className="mb-1 text-[10px] font-bold text-[#555]">
                    Estilo
                  </p>
                  <div className="max-h-36 overflow-y-auto rounded border border-[#c5c5c5] bg-white">
                    {WORD_PAGE_BORDER_LINE_STYLES.map((ls) => (
                      <button
                        key={ls.id}
                        type="button"
                        onClick={() => setLineStyle(ls.id)}
                        className={`flex w-full items-center gap-2 px-2 py-1.5 text-left text-[11px] ${
                          lineStyle === ls.id
                            ? "bg-[#c5d3e8] font-semibold"
                            : "hover:bg-[#eee]"
                        }`}
                      >
                        <span
                          className="h-0 w-14 border-t-[2px]"
                          style={{
                            borderColor: color,
                            borderStyle:
                              ls.id === "double"
                                ? "double"
                                : ls.id === "dashed" || ls.id === "dash_dot"
                                  ? "dashed"
                                  : ls.id === "dotted"
                                    ? "dotted"
                                    : "solid",
                            borderTopWidth: ls.id === "double" ? 3 : 2,
                          }}
                        />
                        {ls.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <p className="mb-1 text-[10px] font-bold text-[#555]">Cor</p>
                  <button
                    type="button"
                    onClick={() => setColorOpen((v) => !v)}
                    className="flex h-7 w-full items-center gap-2 rounded border border-[#ababab] bg-white px-2 text-[11px]"
                  >
                    <span
                      className="h-4 w-4 rounded-sm border border-[#999]"
                      style={{ background: color }}
                    />
                    {WORD_BORDER_FILLS.find(
                      (c) => c.hex.toLowerCase() === color.toLowerCase()
                    )?.label ?? color}
                  </button>
                  {colorOpen ? (
                    <div className="absolute left-0 z-20 mt-1 rounded border border-[#c5c5c5] bg-white shadow-xl">
                      <WordColorPalette
                        selected={color}
                        onPick={(hex) => {
                          setColor(hex);
                          setColorOpen(false);
                          if (setting === "none") pickSetting("box");
                        }}
                      />
                    </div>
                  ) : null}
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold text-[#555]">
                    Largura
                  </p>
                  <select
                    value={widthPt}
                    onChange={(e) =>
                      setWidthPt(Number(e.target.value) as WordPageBorderWidthPt)
                    }
                    className="h-7 w-full rounded border border-[#ababab] bg-white px-1.5 text-[11px]"
                  >
                    {WORD_PAGE_BORDER_WIDTHS.map((w) => (
                      <option key={w} value={w}>
                        {String(w).replace(".", ",")} pt
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold text-[#555]">Arte</p>
                  <select
                    disabled
                    className="h-7 w-full rounded border border-[#ababab] bg-[#f7f7f7] px-1.5 text-[11px] text-[#888]"
                    defaultValue="none"
                  >
                    <option value="none">(nenhuma)</option>
                  </select>
                </div>
              </div>

              {/* Visualização */}
              <div>
                <p className="mb-1 text-[10px] font-bold text-[#555]">
                  Visualização
                </p>
                <p className="mb-1 text-[9px] leading-snug text-[#666]">
                  Clique no diagrama ou use os botões para aplicar as bordas
                </p>
                <div className="relative mx-auto flex h-[9.5rem] w-[7.2rem] items-center justify-center">
                  <SideToggle
                    className="absolute left-1/2 top-0 -translate-x-1/2"
                    active={sides.top}
                    onClick={() => toggleSide("top")}
                    label="Superior"
                  />
                  <SideToggle
                    className="absolute bottom-0 left-1/2 -translate-x-1/2"
                    active={sides.bottom}
                    onClick={() => toggleSide("bottom")}
                    label="Inferior"
                  />
                  <SideToggle
                    className="absolute left-0 top-1/2 -translate-y-1/2"
                    active={sides.left}
                    onClick={() => toggleSide("left")}
                    label="Esquerda"
                  />
                  <SideToggle
                    className="absolute right-0 top-1/2 -translate-y-1/2"
                    active={sides.right}
                    onClick={() => toggleSide("right")}
                    label="Direita"
                  />
                  <div
                    className="h-[7.2rem] w-[5.2rem] bg-white"
                    style={{
                      borderTop: sides.top ? previewBorder : "1px solid #ddd",
                      borderRight: sides.right ? previewBorder : "1px solid #ddd",
                      borderBottom: sides.bottom
                        ? previewBorder
                        : "1px solid #ddd",
                      borderLeft: sides.left ? previewBorder : "1px solid #ddd",
                      boxShadow:
                        setting === "shadow"
                          ? "3px 3px 0 rgba(0,0,0,0.25)"
                          : setting === "three_d"
                            ? "inset 0 0 0 1px rgba(255,255,255,0.8), 2px 2px 0 rgba(0,0,0,0.2)"
                            : undefined,
                    }}
                  >
                    <div className="space-y-1 p-2">
                      <div className="h-1 rounded bg-[#ccc]" />
                      <div className="h-1 w-4/5 rounded bg-[#ddd]" />
                      <div className="h-1 w-3/5 rounded bg-[#ddd]" />
                      <div className="h-1 w-4/5 rounded bg-[#ddd]" />
                    </div>
                  </div>
                </div>
                <label className="mt-2 block text-[10px] font-bold text-[#555]">
                  Aplicar a
                  <select
                    className="mt-0.5 h-7 w-full rounded border border-[#ababab] bg-white px-1.5 text-[11px] font-normal"
                    defaultValue="doc"
                  >
                    <option value="doc">Documento inteiro</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {tab === "bordas" ? (
            <p className="mt-2 text-[10px] text-[#666]">
              Use esta guia para a borda da página. Bordas de parágrafo ficam na
              faixa Início.
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#cfcfcf] bg-white px-3 py-2">
          <button
            type="button"
            onClick={submit}
            className="min-w-[4.5rem] rounded border border-[#2b579a] bg-[#2b579a] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[#1b4f8a]"
          >
            OK
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[4.5rem] rounded border border-[#ababab] bg-white px-3 py-1 text-[12px] font-semibold text-[#333] hover:bg-[#f3f3f3]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function SideToggle({
  active,
  onClick,
  label,
  className,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-5 w-5 items-center justify-center rounded border text-[9px] ${
        active
          ? "border-[#2b579a] bg-[#c5d3e8] text-[#1b4f8a]"
          : "border-[#bbb] bg-white text-[#888]"
      } ${className ?? ""}`}
    >
      ║
    </button>
  );
}

function SettingIcon({
  id,
  active,
}: {
  id: WordPageBorder;
  active: boolean;
}) {
  const stroke = active ? "#2b579a" : "#666";
  if (id === "none") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <rect x="6" y="5" width="16" height="18" fill="#fff" stroke="#bbb" />
        <path d="M8 22 L20 6" stroke="#c00" strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === "shadow") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <rect x="8" y="7" width="14" height="16" fill="#ccc" />
        <rect x="5" y="4" width="14" height="16" fill="#fff" stroke={stroke} strokeWidth="1.6" />
      </svg>
    );
  }
  if (id === "three_d") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <rect x="6" y="5" width="16" height="18" fill="#fff" stroke={stroke} strokeWidth="2.2" />
        <path d="M7 6h14M7 6v16" stroke="#fff" strokeWidth="1" />
      </svg>
    );
  }
  if (id === "custom") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <rect x="6" y="5" width="16" height="18" fill="#fff" stroke="#bbb" />
        <path d="M6 5h16M6 5v18" stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect
        x="6"
        y="5"
        width="16"
        height="18"
        fill="#fff"
        stroke={stroke}
        strokeWidth="1.8"
      />
    </svg>
  );
}
