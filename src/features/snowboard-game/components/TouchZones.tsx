"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Hand } from "lucide-react";
import {
  releaseManeuverFromUI as release,
  triggerManeuverFromUI as trigger,
} from "../maneuverBridge";
import { useSnowboardState } from "../useSnowboardState";

type Side = "left" | "right";
type Toque = { side: Side; x: number; y: number; swipe: "up" | "down" | null };

/** Arrasto vertical (px) que vira gesto em vez de curva. */
const SWIPE_PX = 48;

const steerId = (side: Side) => (side === "left" ? "steer_left" : "steer_right");

/**
 * Controle de toque: cada metade da tela é uma mão.
 * Segurar um lado = curva · os dois = freio · toque curto num lado e logo
 * no outro = pulinho (tremida) · no ar: um lado gira, os dois = grab ·
 * arrastar ↑ = backflip ·
 * arrastar ↓ = freio (no ar, frontflip). Teclado continua valendo.
 */
export function TouchZones() {
  const toques = useRef(new Map<number, Toque>());
  const [held, setHeld] = useState({ left: false, right: false });
  const showHint = useSnowboardState((s) => s.elapsedSec < 10);

  const segurando = (side: Side) =>
    [...toques.current.values()].some((t) => t.side === side && !t.swipe);
  const sync = () => setHeld({ left: segurando("left"), right: segurando("right") });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const side: Side = e.clientX < window.innerWidth / 2 ? "left" : "right";
    const ja = segurando(side);
    toques.current.set(e.pointerId, { side, x: e.clientX, y: e.clientY, swipe: null });
    if (!ja) trigger(steerId(side));
    sync();
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const t = toques.current.get(e.pointerId);
    if (!t || t.swipe) return;
    const dx = e.clientX - t.x;
    const dy = e.clientY - t.y;
    if (Math.abs(dy) < SWIPE_PX || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    t.swipe = dy < 0 ? "up" : "down";
    // Este dedo deixa de curvar (se era o único daquele lado)
    if (!segurando(t.side)) release(steerId(t.side));
    trigger(t.swipe === "up" ? "flip_back" : "swipe_down");
    sync();
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const t = toques.current.get(e.pointerId);
    if (!t) return;
    toques.current.delete(e.pointerId);
    if (t.swipe === "down") release("swipe_down");
    else if (!t.swipe && !segurando(t.side)) release(steerId(t.side));
    sync();
  };

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-[15] touch-none select-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <Luva side="left" ativa={held.left} />
      <Luva side="right" ativa={held.right} />
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-[calc(max(0.5rem,env(safe-area-inset-bottom))+4.6rem)] flex justify-center px-24 transition-opacity duration-700 ${
          showHint ? "opacity-100" : "opacity-0"
        }`}
      >
        <p className="max-w-[24rem] rounded-2xl bg-slate-900/35 px-3 py-1.5 text-center text-[11px] font-semibold leading-snug text-white/85 backdrop-blur-sm">
          Segure um lado para curvar · os dois para frear
          <br />
          Toque rápido num lado e no outro = pulinho · no ar: um lado gira · os dois = grab · arraste ↑ = mortal
        </p>
      </div>
    </div>
  );
}

/** Luva translúcida no canto — acende enquanto aquele lado está seguro. */
function Luva({ side, ativa }: { side: Side; ativa: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute bottom-[calc(max(0.5rem,env(safe-area-inset-bottom))+4.6rem)] ${
        side === "left" ? "left-4" : "right-4"
      } flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-150 ${
        ativa
          ? "scale-95 border-white/70 bg-white/45 text-white"
          : "border-white/30 bg-white/15 text-white/70"
      } backdrop-blur-sm`}
      aria-hidden
    >
      <Hand className={`h-8 w-8 ${side === "left" ? "-scale-x-100" : ""}`} strokeWidth={1.8} />
    </div>
  );
}
