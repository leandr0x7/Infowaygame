"use client";

import { useEffect, useRef, useState } from "react";

/** Liga uma vez quando o elemento entra perto da tela (ou já começa ligado). */
export function useInViewOnce(options?: {
  rootMargin?: string;
  initial?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(Boolean(options?.initial));

  useEffect(() => {
    if (inView) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: options?.rootMargin ?? "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, options?.rootMargin]);

  return { ref, inView };
}

export function rankingHashAtivo(): boolean {
  if (typeof window === "undefined") return false;
  return window.location.hash === "#ranking";
}
