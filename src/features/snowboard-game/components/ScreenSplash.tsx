"use client";

import { useEffect, useRef } from "react";
import { onSplash } from "../lib/fxBus";

const POOL = 10;

/**
 * Respingos de neve na "lente": manchas brancas borradas nas bordas da tela
 * que escorrem e somem. Pool fixo de nós DOM animados por Web Animations.
 */
export function ScreenSplash() {
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const next = useRef(0);

  useEffect(() => {
    onSplash((strength) => {
      const n = Math.round(2 + strength * 6);
      for (let k = 0; k < n; k++) {
        const el = nodes.current[next.current];
        next.current = (next.current + 1) % POOL;
        if (!el) continue;
        // Bordas da tela (o centro fica limpo pra jogar)
        const edge = Math.random();
        const x = edge < 0.5 ? (Math.random() < 0.5 ? Math.random() * 18 : 82 + Math.random() * 18) : Math.random() * 100;
        const y = edge < 0.5 ? Math.random() * 100 : Math.random() < 0.5 ? Math.random() * 15 : 70 + Math.random() * 20;
        const size = 40 + Math.random() * 90 * (0.5 + strength);
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.style.width = el.style.height = `${size}px`;
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { opacity: 0, transform: "translate(-50%,-50%) scale(0.4)" },
            { opacity: 0.85, transform: "translate(-50%,-50%) scale(1)", offset: 0.08 },
            { opacity: 0.6, transform: "translate(-50%,-38%) scale(1.05,1.2)", offset: 0.6 },
            { opacity: 0, transform: "translate(-50%,-20%) scale(1.1,1.4)" },
          ],
          { duration: 1100 + Math.random() * 700, easing: "ease-out", fill: "forwards" }
        );
      }
    });
    return () => onSplash(null);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-[12] overflow-hidden">
      {Array.from({ length: POOL }, (_, i) => (
        <div
          key={i}
          ref={(el) => {
            nodes.current[i] = el;
          }}
          className="absolute rounded-full opacity-0"
          style={{
            background:
              "radial-gradient(circle at 40% 35%, rgba(255,255,255,0.95), rgba(235,244,255,0.7) 45%, rgba(220,235,250,0) 72%)",
            filter: "blur(2px)",
          }}
        />
      ))}
    </div>
  );
}
