"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { keepWordFocus } from "@/components/word-online/WordRibbonChrome";
import {
  WORD_STANDARD_COLORS,
  WORD_THEME_GRID,
} from "@/lib/simulator/word-types";

export function WordColorPalette({
  onPick,
  selected,
}: {
  onPick: (hex: string) => void;
  selected?: string;
}) {
  const current = selected?.toLowerCase();

  return (
    <div className="w-[13.5rem] p-2">
      <p className="mb-1 text-[10px] font-bold text-[#444]">Cores do tema</p>
      <div className="flex flex-col gap-0.5">
        {WORD_THEME_GRID.map((row, ri) => (
          <div key={ri} className="grid grid-cols-10 gap-0.5">
            {row.map((hex) => (
              <Swatch
                key={`${ri}-${hex}`}
                hex={hex}
                active={current === hex.toLowerCase()}
                onPick={onPick}
              />
            ))}
          </div>
        ))}
      </div>
      <p className="mb-1 mt-2 text-[10px] font-bold text-[#444]">
        Cores padrão
      </p>
      <div className="grid grid-cols-10 gap-0.5">
        {WORD_STANDARD_COLORS.map((hex) => (
          <Swatch
            key={hex}
            hex={hex}
            active={current === hex.toLowerCase()}
            onPick={onPick}
          />
        ))}
      </div>
    </div>
  );
}

function Swatch({
  hex,
  active,
  onPick,
}: {
  hex: string;
  active?: boolean;
  onPick: (hex: string) => void;
}) {
  return (
    <button
      type="button"
      title={hex}
      aria-label={hex}
      aria-pressed={active}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={() => onPick(hex)}
      className={`h-[1.05rem] w-[1.05rem] border ${
        active ? "border-[#1b4f8a] ring-1 ring-[#1b4f8a]" : "border-black/15"
      }`}
      style={{ background: hex }}
    />
  );
}

export function FontColorPicker({
  color,
  onPick,
  compact = false,
  mini = false,
}: {
  color: string;
  onPick: (hex: string) => void;
  compact?: boolean;
  mini?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function pick(hex: string) {
    onPick(hex);
    setOpen(false);
  }

  return (
    <div ref={box} className="relative">
      <div
        className={`flex overflow-hidden rounded-md border border-[#d0d0d0] bg-white ${
          mini ? "h-6" : compact ? "h-9" : "h-10"
        }`}
      >
        <button
          type="button"
          title="Cor do texto"
          aria-label="Cor do texto"
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
          onClick={() => onPick(color)}
          className={`flex flex-col items-center justify-center ${
            mini ? "min-w-6 px-1" : "min-w-9 px-1.5"
          }`}
        >
          <span
            className={`font-black leading-none text-[#222] ${
              mini ? "text-[11px]" : "text-sm"
            }`}
          >
            A
          </span>
          <span
            className={`rounded-sm ${mini ? "mt-px h-[2px] w-3.5" : "mt-0.5 h-[3px] w-5"}`}
            style={{ background: color }}
          />
        </button>
        <button
          type="button"
          title="Paleta de cores"
          aria-expanded={open}
          aria-label="Abrir paleta de cores"
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
          onClick={() => setOpen((v) => !v)}
          className={`border-l border-[#d0d0d0] text-[#444] ${
            mini ? "px-0.5" : "px-1"
          } ${open ? "bg-[#c5d3e8]" : "bg-white"}`}
        >
          <ChevronDown size={mini ? 10 : 14} />
        </button>
      </div>
      {open ? (
        <div className="absolute left-0 z-50 mt-1 rounded-lg border border-[#c5c5c5] bg-white shadow-xl">
          <WordColorPalette selected={color} onPick={pick} />
        </div>
      ) : null}
    </div>
  );
}
