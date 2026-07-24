"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import type { UserRole } from "@/types/database";

/** Asset do selo — contas com role teacher (cadastro como professor). */
export const TEACHER_VERIFIED_ICON = "/badges/verificado-professor.png";

/** Conta criada como professor (escolheu o próprio nome no cadastro). */
export function isTeacherAccount(role?: UserRole | string | null): boolean {
  return role === "teacher";
}

interface TeacherVerifiedBadgeProps {
  size?: number;
  className?: string;
  /** Posição do rótulo "Professor" ao clicar. */
  labelSide?: "right" | "left" | "top" | "bottom";
}

/**
 * Miniatura do verificado de professor.
 * Clique (sem navegar) exibe a palavra "Professor".
 */
export function TeacherVerifiedBadge({
  size = 18,
  className = "",
  labelSide = "right",
}: TeacherVerifiedBadgeProps) {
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
        : labelSide === "bottom"
          ? "top-full left-1/2 mt-1.5 -translate-x-1/2"
          : "left-full top-1/2 ml-1.5 -translate-y-1/2";

  return (
    <span ref={rootRef} className={`relative inline-flex shrink-0 ${className}`}>
      <button
        type="button"
        className="inline-flex items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
        style={{ width: size, height: size }}
        aria-label="Professor"
        aria-expanded={open}
        aria-controls={open ? labelId : undefined}
        title="Professor"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Image
          src={TEACHER_VERIFIED_ICON}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]"
          unoptimized
        />
      </button>
      {open ? (
        <span
          id={labelId}
          role="tooltip"
          className={`absolute z-30 whitespace-nowrap rounded-md border border-amber-500/35 bg-surface-elevated px-2 py-0.5 text-[11px] font-bold text-amber-200 shadow-lg ${labelPos}`}
        >
          Professor
        </span>
      ) : null}
    </span>
  );
}
