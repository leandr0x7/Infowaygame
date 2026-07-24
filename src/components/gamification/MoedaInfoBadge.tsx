"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface MoedaInfoBadgeProps {
  children: ReactNode;
  className?: string;
  /** Posição do rótulo "Info moeda" ao clicar. */
  labelSide?: "right" | "left" | "top" | "bottom";
}

/**
 * Wrapper clicável para o chip de moedas.
 * Clique (sem navegar) exibe "Info moeda".
 */
export function MoedaInfoBadge({
  children,
  className = "",
  labelSide = "bottom",
}: MoedaInfoBadgeProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const labelId = useId();

  useEffect(() => {
    if (!open) return;
    function onDocPointer(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDocPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const labelPos =
    labelSide === "left"
      ? "right-full top-1/2 mr-1.5 -translate-y-1/2"
      : labelSide === "top"
        ? "bottom-full left-1/2 mb-1.5 -translate-x-1/2"
        : labelSide === "right"
          ? "left-full top-1/2 ml-1.5 -translate-y-1/2"
          : "top-full left-1/2 mt-1.5 -translate-x-1/2";

  return (
    <span ref={rootRef} className={`relative inline-flex shrink-0 ${className}`}>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/60"
        aria-label="Moedas"
        aria-expanded={open}
        aria-controls={open ? labelId : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {children}
      </button>
      {open ? (
        <span
          id={labelId}
          role="tooltip"
          className={`absolute z-30 whitespace-nowrap rounded-md border border-yellow-400/35 bg-surface-elevated px-2 py-0.5 text-[11px] font-bold text-yellow-200 shadow-lg ${labelPos}`}
        >
          Info moeda
        </span>
      ) : null}
    </span>
  );
}
