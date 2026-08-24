"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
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
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({
    position: "fixed",
    top: 0,
    left: 0,
    visibility: "hidden",
    zIndex: 90,
  });

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      const t = e.target as Node;
      if (box.current?.contains(t)) return;
      if (
        t instanceof Element &&
        t.closest("[data-word-ribbon-menu]")
      ) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !box.current) return;
    function place() {
      const r = box.current!.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxW = Math.min(vw - 16, 240);
      const top = Math.min(r.bottom + 4, vh - 24);
      setMenuStyle({
        position: "fixed",
        top,
        left: Math.max(8, Math.min(r.left, vw - maxW - 8)),
        zIndex: 90,
        visibility: "visible",
        maxWidth: maxW,
        maxHeight: `min(62vh, ${Math.max(160, vh - top - 12)}px)`,
      });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  function pick(hex: string) {
    onPick(hex);
    setOpen(false);
  }

  function toggleOpen() {
    setOpen((v) => !v);
  }

  const menu = open ? (
    <div
      data-word-ribbon-menu
      className="overflow-y-auto rounded-lg border border-[#c5c5c5] bg-white shadow-xl"
      style={menuStyle}
    >
      <WordColorPalette selected={color} onPick={pick} />
    </div>
  ) : null;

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
          aria-expanded={open}
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
          onClick={() => {
            // No mobile (mini) o botão inteiro abre a paleta — o dropdown era fácil de perder.
            if (mini) toggleOpen();
            else onPick(color);
          }}
          className={`flex flex-col items-center justify-center ${
            mini ? "min-w-6 px-1" : "min-w-9 px-1.5"
          } ${open && mini ? "bg-[#c5d3e8]" : ""}`}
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
          onClick={toggleOpen}
          className={`border-l border-[#d0d0d0] text-[#444] ${
            mini ? "px-0.5" : "px-1"
          } ${open ? "bg-[#c5d3e8]" : "bg-white"}`}
        >
          <ChevronDown size={mini ? 10 : 14} />
        </button>
      </div>
      {typeof document !== "undefined" && menu
        ? createPortal(menu, document.body)
        : null}
    </div>
  );
}
