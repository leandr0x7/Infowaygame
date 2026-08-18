"use client";

import { useEffect, useState } from "react";

/** Teclado virtual aberto (viewport encolheu). */
export function useKeyboardOpen(threshold = 140): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    function sync() {
      const viewport = window.visualViewport;
      if (!viewport) return;
      setOpen(window.innerHeight - viewport.height > threshold);
    }

    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, [threshold]);

  return open;
}
