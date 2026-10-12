"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";

export type EmblemaMarcoBadgeInfo = {
  nome: string;
  icone_path: string;
  slug?: string;
  /** Quando a tag foi concedida (painel/auto). */
  concedido_em?: string | null;
  /** Quando o jogador cruzou o limiar de PA (preferir na UI). */
  marco_em?: string | null;
};

/** Formata data do marco em pt-BR (fuso São Paulo). */
export function formatarDataMarco(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

interface EmblemaMarcoBadgeProps {
  emblema: EmblemaMarcoBadgeInfo | null | undefined;
  size?: number;
  className?: string;
  labelSide?: "right" | "left" | "top" | "bottom";
}

/** Tag de marco ao lado do nome (estilo verificado). Clique mostra nome + data. */
export function EmblemaMarcoBadge({
  emblema,
  size = 18,
  className = "",
  labelSide = "right",
}: EmblemaMarcoBadgeProps) {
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

  if (!emblema?.icone_path) return null;

  const dataMarco = formatarDataMarco(emblema.marco_em ?? emblema.concedido_em);
  const aria = dataMarco
    ? `${emblema.nome}. Marco em ${dataMarco}`
    : emblema.nome;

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
        className="inline-flex items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
        style={{ width: size, height: size }}
        aria-label={aria}
        aria-expanded={open}
        aria-controls={open ? labelId : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Image
          src={emblema.icone_path}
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
          className={`absolute z-30 max-w-[14rem] whitespace-normal rounded-md border border-cyan-500/35 bg-surface-elevated px-2 py-1.5 text-[11px] font-bold text-cyan-200 shadow-lg ${labelPos}`}
        >
          <span className="block leading-snug">{emblema.nome}</span>
          {dataMarco ? (
            <span className="mt-0.5 block text-[10px] font-semibold text-cyan-200/75">
              Marco em {dataMarco}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
