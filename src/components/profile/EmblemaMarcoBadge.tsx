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

type TipPos = { top: number; left: number };

const ESCALA_ASAS = 1.8;
const PAD = 10;
const GAP = 8;

/** Escolhe lado com espaço e prende o balão dentro da viewport. */
function encaixarNaTela(
  btn: DOMRect,
  tipW: number,
  tipH: number,
  prefer: "right" | "left" | "top" | "bottom"
): TipPos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxW = Math.min(tipW, vw - PAD * 2);
  const maxH = Math.min(tipH, vh - PAD * 2);

  const room = {
    right: vw - btn.right - GAP - PAD,
    left: btn.left - GAP - PAD,
    bottom: vh - btn.bottom - GAP - PAD,
    top: btn.top - GAP - PAD,
  };

  const order: Array<"right" | "left" | "top" | "bottom"> = [
    prefer,
    prefer === "right" ? "left" : prefer === "left" ? "right" : prefer,
    "bottom",
    "top",
    "left",
    "right",
  ];
  // unique preserve order
  const sides = [...new Set(order)];

  let side = prefer;
  for (const s of sides) {
    const need = s === "left" || s === "right" ? maxW : maxH;
    if (room[s] >= Math.min(need, 80)) {
      side = s;
      break;
    }
  }

  let top = 0;
  let left = 0;

  if (side === "right") {
    left = btn.right + GAP;
    top = btn.top + btn.height / 2 - maxH / 2;
  } else if (side === "left") {
    left = btn.left - GAP - maxW;
    top = btn.top + btn.height / 2 - maxH / 2;
  } else if (side === "bottom") {
    top = btn.bottom + GAP;
    // No perfil (nome centralizado) puxa um pouco à esquerda do centro do ícone
    left = btn.left + btn.width / 2 - maxW * 0.65;
  } else {
    top = btn.top - GAP - maxH;
    left = btn.left + btn.width / 2 - maxW * 0.65;
  }

  left = Math.min(Math.max(PAD, left), vw - maxW - PAD);
  top = Math.min(Math.max(PAD, top), vh - maxH - PAD);

  return { top, left };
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
      const btnEl = rootRef.current?.querySelector("button");
      if (!btnEl) return;
      const btn = btnEl.getBoundingClientRect();
      const tipEl = tipRef.current;
      // Se ainda não mediu o balão, usa estimativa e reposiciona no próximo frame
      const tipW = tipEl?.offsetWidth || Math.min(288, window.innerWidth - PAD * 2);
      const tipH = tipEl?.offsetHeight || 56;
      setTip(encaixarNaTela(btn, tipW, tipH, labelSide));
    }

    update();
    // 2º passe após o portal pintar com largura real
    const raf = requestAnimationFrame(update);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, labelSide, emblema?.nome]);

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
    open && mounted
      ? createPortal(
          <span
            ref={tipRef}
            id={labelId}
            role="tooltip"
            className="pointer-events-auto fixed z-[100] box-border w-max max-w-[min(18rem,calc(100vw-1.25rem))] whitespace-normal break-words rounded-md border border-cyan-500/35 bg-surface-elevated px-2.5 py-1.5 text-[11px] font-bold text-cyan-200 shadow-xl"
            style={{
              top: tip?.top ?? -9999,
              left: tip?.left ?? -9999,
              visibility: tip ? "visible" : "hidden",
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

  const comAsas = emblema.icone_path.includes("30k");

  return (
    <span
      ref={rootRef}
      className={`relative inline-flex shrink-0 ${className}`}
      style={comAsas ? { marginInline: Math.round(((ESCALA_ASAS - 1) / 2) * size * 0.6) } : undefined}
    >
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
          // 30k tem asas: amplia para o "30" ficar do tamanho dos números do 1k/10k/20k (asas vazam da caixa).
          style={comAsas ? { transform: `scale(${ESCALA_ASAS})` } : undefined}
          unoptimized
        />
      </button>
      {tooltip}
    </span>
  );
}
