"use client";

import { useEffect, useState } from "react";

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
