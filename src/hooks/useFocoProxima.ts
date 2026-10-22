"use client";

import { useEffect, type RefObject } from "react";

/**
 * Desktop e TV: quando o botão "Próxima" aparece, ele já recebe o foco — Enter (teclado) ou OK (controle
 * da TV) avança sem precisar mover até o botão. No celular (tela estreita) não mexe no foco.
 */
export function useFocoProxima(ref: RefObject<HTMLElement | null>, ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    if (typeof window === "undefined" || !window.matchMedia("(min-width: 768px)").matches) return;
    const id = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 120);
    return () => window.clearTimeout(id);
  }, [ref, ativo]);
}
