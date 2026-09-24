"use client";

import { useEffect, useLayoutEffect, useState } from "react";

let chatClosedVisible = 0;

export type VisualViewportFrame = {
  height: number;
  offsetTop: number;
  inset: number;
};

function layoutHeight() {
  return Math.max(
    document.documentElement?.clientHeight || 0,
    window.innerHeight || 0
  );
}

function readViewportFrame(): VisualViewportFrame {
  const layoutH = layoutHeight();
  const viewport = window.visualViewport;
  if (!viewport) {
    return { height: layoutH, offsetTop: 0, inset: 0 };
  }
  return {
    height: viewport.height,
    offsetTop: viewport.offsetTop,
    inset: Math.max(0, layoutH - viewport.height - viewport.offsetTop),
  };
}

function keyboardCoverPx() {
  return readViewportFrame().inset;
}

/** Teclado virtual aberto (viewport encolheu ou cobre a tela). */
export function useKeyboardOpen(threshold = 140): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    function sync() {
      setOpen(keyboardCoverPx() > threshold);
    }

    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [threshold]);

  return open;
}

/** Área visível (acima do teclado) + quanto o teclado cobre embaixo. */
export function useVisualViewportFrame(): VisualViewportFrame {
  const [frame, setFrame] = useState<VisualViewportFrame>({
    height: 0,
    offsetTop: 0,
    inset: 0,
  });

  useEffect(() => {
    function sync() {
      setFrame(readViewportFrame());
    }

    sync();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return frame;
}

/** Quanto o teclado cobre a parte de baixo (px), com overlays-content. */
export function useKeyboardInset(): number {
  return useVisualViewportFrame().inset;
}

function visualBottom(): number {
  const vv = window.visualViewport;
  if (!vv) return window.innerHeight;
  return vv.offsetTop + vv.height;
}

/** Guarda a altura visível antes do teclado abrir (chamar no pointerdown do input). */
export function captureChatKeyboardBaseline() {
  if (typeof window === "undefined") return;
  const visible = visualBottom();
  if (visible > 160) {
    chatClosedVisible = Math.max(chatClosedVisible, visible, window.innerHeight);
  }
}

/**
 * Quanto subir o compositor (input + enviar) para ficar colado acima do teclado.
 * Combina layout vs visualViewport e a altura “de tela fechada” (iOS às vezes
 * encolhe innerHeight junto com o visualViewport e o inset fica 0).
 */
export function useChatKeyboardLift(active: boolean): number {
  const [lift, setLift] = useState(0);

  useEffect(() => {
    function measure() {
      const vv = window.visualViewport;
      const vvH = vv?.height ?? window.innerHeight;
      const vvTop = vv?.offsetTop ?? 0;
      const layoutH = Math.max(
        document.documentElement?.clientHeight || 0,
        window.innerHeight || 0,
        chatClosedVisible
      );
      return {
        vvH,
        vvTop,
        inset: Math.max(0, layoutH - vvH - vvTop),
      };
    }

    function sync() {
      const m = measure();
      if (!active) {
        captureChatKeyboardBaseline();
        setLift(0);
        return;
      }
      if (chatClosedVisible < 160) {
        captureChatKeyboardBaseline();
      }
      const fromBaseline = Math.max(0, chatClosedVisible - m.vvH - m.vvTop);
      setLift(Math.max(m.inset, fromBaseline));
    }

    sync();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);

    const pulse = window.setInterval(sync, active ? 80 : 400);

    return () => {
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.clearInterval(pulse);
    };
  }, [active]);

  return lift;
}

/** `top` em px para `position:fixed` — cola o compositor na base da área visível. */
export function useChatComposerTop(
  active: boolean,
  composerHeight: number
): number | null {
  const [top, setTop] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!active) {
      setTop(null);
      return;
    }

    const h = Math.max(composerHeight, 56);

    function place() {
      setTop(Math.max(0, visualBottom() - h));
    }

    place();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", place);
    vv?.addEventListener("scroll", place);
    window.addEventListener("resize", place);
    const pulse = window.setInterval(place, 80);

    return () => {
      vv?.removeEventListener("resize", place);
      vv?.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      window.clearInterval(pulse);
    };
  }, [active, composerHeight]);

  return top;
}
