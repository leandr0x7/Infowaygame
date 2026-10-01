"use client";

import { useEffect, useRef } from "react";

type Popup = { sx: number; sy: number; xp: number; label: string };

let listener: ((p: Popup) => void) | null = null;

/** Chamado do loop 3D (fora do React) — só repassa pro overlay montado. */
export function emitPickupPopup(p: Popup) {
  listener?.(p);
}

const POOL = 6;

const GOOD: Keyframe[] = [
  { transform: "translate(-50%, 0) scale(0.4)", opacity: 0 },
  { transform: "translate(-50%, -18px) scale(1.25)", opacity: 1, offset: 0.18 },
  { transform: "translate(-50%, -34px) scale(1)", opacity: 1, offset: 0.55 },
  { transform: "translate(-50%, -80px) scale(0.9)", opacity: 0 },
];

// Trepidação: chacoalha no lugar e cai um pouco.
const BAD: Keyframe[] = [
  { transform: "translate(-50%, 0) scale(1.4)", opacity: 0 },
  { transform: "translate(calc(-50% - 10px), 0) scale(1.2)", opacity: 1, offset: 0.08 },
  { transform: "translate(calc(-50% + 10px), 2px) scale(1.1)", offset: 0.16 },
  { transform: "translate(calc(-50% - 8px), 4px) scale(1.05)", offset: 0.24 },
  { transform: "translate(calc(-50% + 6px), 6px) scale(1)", offset: 0.32 },
  { transform: "translate(calc(-50% - 3px), 8px) scale(1)", offset: 0.4 },
  { transform: "translate(-50%, 10px) scale(1)", opacity: 1, offset: 0.7 },
  { transform: "translate(-50%, 30px) scale(0.95)", opacity: 0 },
];

/**
 * Popups "+100 XP" / "−50 XP" — pool de 6 nós DOM reaproveitados,
 * animados com Web Animations (sem re-render do React por coleta).
 */
export function PickupPopups() {
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const next = useRef(0);

  useEffect(() => {
    listener = ({ sx, sy, xp, label }) => {
      const el = nodes.current[next.current];
      next.current = (next.current + 1) % POOL;
      if (!el) return;
      const good = xp > 0;
      el.style.left = `${Math.min(0.85, Math.max(0.15, sx)) * 100}%`;
      el.style.top = `${Math.min(0.8, Math.max(0.15, sy)) * 100}%`;
      el.style.color = good ? "#4ade80" : "#f87171";
      el.firstElementChild!.textContent = `${good ? "+" : "−"}${Math.abs(xp)} XP`;
      el.lastElementChild!.textContent = label;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(good ? GOOD : BAD, {
        duration: good ? 1000 : 1150,
        easing: "cubic-bezier(.2,.8,.3,1)",
        fill: "forwards",
      });
    };
    return () => {
      listener = null;
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {Array.from({ length: POOL }, (_, i) => (
        <div
          key={i}
          ref={(el) => {
            nodes.current[i] = el;
          }}
          className="absolute text-center opacity-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.7)]"
        >
          <p className="text-2xl font-black tracking-tight" />
          <p className="text-[11px] font-bold uppercase tracking-wide text-white" />
        </div>
      ))}
    </div>
  );
}
