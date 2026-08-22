"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { keepWordFocus } from "@/components/word-online/WordRibbonChrome";
import {
  formatMarginCm,
  resolveWordMargins,
  type WordDocLayout,
  type WordMarginSides,
  type WordOrientation,
} from "@/lib/data/documentos-word";

function parseCmInput(raw: string, fallback: number): number {
  const n = Number(raw.trim().replace(",", ".").replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(8, Math.max(0, Math.round(n * 100) / 100));
}

export function WordPageMarginsDialog({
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
  const [tab, setTab] = useState<"margens" | "papel" | "layout">("margens");
  const [sides, setSides] = useState<WordMarginSides>(() =>
    resolveWordMargins(layout)
  );
  const [orientation, setOrientation] = useState<WordOrientation>(
    layout.orientation
  );
  const [topIn, setTopIn] = useState("");
  const [bottomIn, setBottomIn] = useState("");
  const [leftIn, setLeftIn] = useState("");
  const [rightIn, setRightIn] = useState("");

  useEffect(() => {
    if (!open) return;
    const s = resolveWordMargins(layout);
    setSides(s);
    setOrientation(layout.orientation);
    setTab("margens");
    setTopIn(String(s.top).replace(".", ","));
    setBottomIn(String(s.bottom).replace(".", ","));
    setLeftIn(String(s.left).replace(".", ","));
    setRightIn(String(s.right).replace(".", ","));
  }, [open, layout]);

  if (!open || typeof document === "undefined") return null;

  function commitSide(
    key: keyof WordMarginSides,
    raw: string,
    setRaw: (v: string) => void
  ) {
    const n = parseCmInput(raw, sides[key]);
    setSides((prev) => ({ ...prev, [key]: n }));
    setRaw(String(n).replace(".", ","));
  }

  function submit() {
    onConfirm({
      margins: "custom",
      marginCustom: { ...sides },
      orientation,
    });
    onClose();
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-3"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="word-page-setup-title"
        className="w-full max-w-[26rem] overflow-hidden rounded-sm border border-[#8a8a8a] bg-[#f0f0f0] shadow-2xl"
        onMouseDown={keepWordFocus}
        onPointerDown={keepWordFocus}
      >
        <div className="flex items-center justify-between border-b border-[#cfcfcf] bg-white px-3 py-1.5">
          <h2
            id="word-page-setup-title"
            className="text-[13px] font-semibold text-[#222]"
          >
            Configurar página
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded text-[#555] hover:bg-[#e5e5e5]"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        <div className="flex gap-0 border-b border-[#cfcfcf] bg-[#f0f0f0] px-2 pt-1">
          {(
            [
              ["margens", "Margens"],
              ["papel", "Papel"],
              ["layout", "Layout"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-t px-3 py-1.5 text-[12px] ${
                tab === id
                  ? "bg-white font-semibold text-[#222] shadow-sm"
                  : "text-[#555] hover:bg-white/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="bg-white px-3 py-3">
          {tab === "margens" && (
            <div className="space-y-3">
              <fieldset className="rounded border border-[#c5c5c5] px-2.5 pb-2.5 pt-1">
                <legend className="px-1 text-[11px] font-semibold text-[#333]">
                  Margens
                </legend>
                <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
                  <MarginField
                    id="m-top"
                    label="Superior:"
                    value={topIn}
                    onChange={setTopIn}
                    onBlur={() => commitSide("top", topIn, setTopIn)}
                  />
                  <MarginField
                    id="m-bottom"
                    label="Inferior:"
                    value={bottomIn}
                    onChange={setBottomIn}
                    onBlur={() => commitSide("bottom", bottomIn, setBottomIn)}
                  />
                  <MarginField
                    id="m-left"
                    label="Esquerda:"
                    value={leftIn}
                    onChange={setLeftIn}
                    onBlur={() => commitSide("left", leftIn, setLeftIn)}
                  />
                  <MarginField
                    id="m-right"
                    label="Direita:"
                    value={rightIn}
                    onChange={setRightIn}
                    onBlur={() => commitSide("right", rightIn, setRightIn)}
                  />
                </div>
              </fieldset>

              <fieldset className="rounded border border-[#c5c5c5] px-2.5 pb-2.5 pt-1">
                <legend className="px-1 text-[11px] font-semibold text-[#333]">
                  Orientação
                </legend>
                <div className="mt-1 flex gap-2">
                  <OrientPick
                    active={orientation === "portrait"}
                    label="Retrato"
                    onClick={() => setOrientation("portrait")}
                    portrait
                  />
                  <OrientPick
                    active={orientation === "landscape"}
                    label="Paisagem"
                    onClick={() => setOrientation("landscape")}
                    portrait={false}
                  />
                </div>
              </fieldset>

              <fieldset className="rounded border border-[#c5c5c5] px-2.5 pb-2.5 pt-1">
                <legend className="px-1 text-[11px] font-semibold text-[#333]">
                  Visualização
                </legend>
                <div className="mt-1 flex justify-center bg-[#e8e8e8] py-3">
                  <div
                    className="relative bg-white shadow-md"
                    style={{
                      width: orientation === "portrait" ? 72 : 96,
                      height: orientation === "portrait" ? 96 : 72,
                    }}
                  >
                    <div
                      className="absolute inset-0 border border-dashed border-[#2b579a]/50"
                      style={{
                        top: `${(sides.top / 8) * 18}%`,
                        bottom: `${(sides.bottom / 8) * 18}%`,
                        left: `${(sides.left / 8) * 18}%`,
                        right: `${(sides.right / 8) * 18}%`,
                      }}
                    />
                  </div>
                </div>
                <p className="mt-1 text-center text-[10px] text-[#666]">
                  Sup. {formatMarginCm(sides.top)} · Inf.{" "}
                  {formatMarginCm(sides.bottom)} · Esq.{" "}
                  {formatMarginCm(sides.left)} · Dir.{" "}
                  {formatMarginCm(sides.right)}
                </p>
              </fieldset>
            </div>
          )}

          {tab === "papel" && (
            <p className="py-6 text-center text-[12px] text-[#555]">
              O tamanho do papel continua em Layout → Tamanho.
            </p>
          )}
          {tab === "layout" && (
            <p className="py-6 text-center text-[12px] text-[#555]">
              Cabeçalho, rodapé e colunas ficam nas faixas Layout / Inserir.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#cfcfcf] bg-[#f0f0f0] px-3 py-2.5">
          <button
            type="button"
            onClick={submit}
            className="min-w-[4.5rem] rounded border border-[#2b579a] bg-[#2b579a] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[#1e4a82]"
          >
            OK
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[4.5rem] rounded border border-[#adadad] bg-white px-3 py-1 text-[12px] text-[#222] hover:bg-[#eee]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function MarginField({
  id,
  label,
  value,
  onChange,
  onBlur,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 text-[12px] text-[#222]">
      <span>{label}</span>
      <span className="flex h-7 items-center overflow-hidden rounded border border-[#ababab] bg-white">
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-14 border-0 bg-transparent px-1.5 text-[12px] outline-none"
          inputMode="decimal"
        />
        <span className="pr-1.5 text-[11px] text-[#666]">cm</span>
      </span>
    </label>
  );
}

function OrientPick({
  active,
  label,
  onClick,
  portrait,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  portrait: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-1 rounded border px-2 py-2 ${
        active
          ? "border-[#2b579a] bg-[#eef3fa] ring-1 ring-[#2b579a]"
          : "border-[#ccc] bg-white hover:bg-[#f7f7f7]"
      }`}
    >
      <span
        className="border border-[#2b579a] bg-white"
        style={{
          width: portrait ? 22 : 30,
          height: portrait ? 30 : 22,
        }}
      />
      <span className="text-[11px] font-semibold text-[#333]">{label}</span>
    </button>
  );
}
