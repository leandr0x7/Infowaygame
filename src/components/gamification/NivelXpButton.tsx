"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { formatXp, progressoNivel } from "@/lib/gamification/xp";

interface NivelXpButtonProps {
  xp: number;
  children: ReactNode;
  className?: string;
}

/** Clique no nível abre a barra de XP até o próximo. */
export function NivelXpButton({ xp, children, className = "" }: NivelXpButtonProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();
  const prog = progressoNivel(xp);
  const pct = Math.round((prog.atual / prog.meta) * 100);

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

  const full = className.includes("w-full");

  return (
    <span
      ref={rootRef}
      // shrink-0: na barra do topo (linha flex min-w-0) o wrapper encolhia e espremia a pílula
      // flex + w-full: no grid do perfil o card precisa ocupar a coluna inteira
      className={`relative max-w-full ${full ? "flex w-full" : "inline-flex shrink-0"}`}
    >
      <button
        type="button"
        className={`cursor-pointer ${full ? "flex min-w-0" : ""} ${className}`}
        aria-label={`Nível ${prog.nivel}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        {children}
      </button>
      {open ? (
        <span
          id={panelId}
          role="dialog"
          aria-label={`Progresso para o nível ${prog.proximo}`}
          className="absolute left-0 top-full z-40 mt-1.5 w-48 rounded-xl border border-surface-border bg-surface-elevated p-2.5 text-left shadow-lg"
        >
          <span className="mb-1.5 flex items-center justify-between text-[11px] font-bold tabular-nums">
            <span>{formatXp(prog.atual)} XP</span>
            <span className="text-muted">{formatXp(prog.meta)} XP</span>
          </span>
          <span className="block h-2 overflow-hidden rounded-full bg-surface-border">
            <span
              className="block h-full rounded-full bg-accent"
              style={{ width: `${pct}%` }}
            />
          </span>
          <span className="mt-1.5 block text-[10px] font-medium text-muted">
            Faltam {formatXp(prog.falta)} XP para o nível {prog.proximo}
          </span>
        </span>
      ) : null}
    </span>
  );
}
