"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

type TipPos = { top: number; left: number; transform: string };

/** Posiciona o balão fora de overflow dos cards (portal no body). */
function posicaoTooltip(
  btn: DOMRect,
  side: "right" | "left" | "top" | "bottom"
): TipPos {
  const gap = 8;
  switch (side) {
    case "left":
      return {
        top: btn.top + btn.height / 2,
        left: btn.left - gap,
        transform: "translate(-100%, -50%)",
      };
    case "top":
      return {
        top: btn.top - gap,
        left: btn.left + btn.width / 2,
        transform: "translate(-50%, -100%)",
      };
    case "bottom":
      return {
        top: btn.bottom + gap,
        left: btn.left + btn.width / 2,
        transform: "translate(-50%, 0)",
      };
    default:
      return {
        top: btn.top + btn.height / 2,
        left: btn.right + gap,
        transform: "translate(0, -50%)",
      };
  }
}

/** Tag de marco ao lado do nome (estilo verificado). Clique mostra nome + data. */
export function EmblemaMarcoBadge({
  emblema,
  size = 18,
  className = "",
  labelSide = "right",
}: EmblemaMarcoBadgeProps) {
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState<TipPos | null>(null);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const labelId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open || !rootRef.current) {
      setTip(null);
      return;
    }
    function update() {
      const btn = rootRef.current?.querySelector("button");
      if (!btn) return;
      setTip(posicaoTooltip(btn.getBoundingClientRect(), labelSide));
    }
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, labelSide]);

  useEffect(() => {
    if (!open) return;
    function onDocPointer(e: PointerEvent) {
      const t = e.target as Node;
      if (rootRef.current?.contains(t) || tipRef.current?.contains(t)) return;
      setOpen(false);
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

  const tooltip =
    open && mounted && tip
      ? createPortal(
          <span
            ref={tipRef}
            id={labelId}
            role="tooltip"
            className="pointer-events-auto fixed z-[100] w-max max-w-[min(18rem,calc(100vw-1.5rem))] whitespace-normal rounded-md border border-cyan-500/35 bg-surface-elevated px-2.5 py-1.5 text-[11px] font-bold text-cyan-200 shadow-xl"
            style={{
              top: tip.top,
              left: tip.left,
              transform: tip.transform,
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span className="block leading-snug">{emblema.nome}</span>
            {dataMarco ? (
              <span className="mt-0.5 block text-[10px] font-semibold text-cyan-200/75">
                Marco em {dataMarco}
              </span>
            ) : null}
          </span>,
          document.body
        )
      : null;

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
      {tooltip}
    </span>
  );
}
