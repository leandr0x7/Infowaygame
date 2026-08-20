"use client";

import type { ManeuverId } from "../maneuverBridge";

interface ManeuverPadProps {
  onTrigger: (id: ManeuverId) => void;
  onRelease: (id: ManeuverId) => void;
  trickLabel: string | null;
}

const BTN =
  "pointer-events-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-slate-950/55 text-lg font-black text-white shadow-md backdrop-blur-md active:scale-95 transition-transform select-none touch-none md:h-[4.25rem] md:w-[4.25rem]";

export function ManeuverPad({ onTrigger, onRelease, trickLabel }: ManeuverPadProps) {
  return (
    <div className="pointer-events-none absolute bottom-[5.4rem] left-3 right-3 z-30 flex items-end justify-between md:bottom-[5.8rem] md:left-6 md:right-6">
      <button
        type="button"
        data-maneuver
        aria-label="Esquerda"
        className={BTN}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onTrigger("steer_left");
        }}
        onPointerUp={() => onRelease("steer_left")}
        onPointerLeave={() => onRelease("steer_left")}
        onPointerCancel={() => onRelease("steer_left")}
      >
        ←
      </button>

      <div className="flex flex-col items-center gap-1 pb-1">
        {trickLabel && (
          <p
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              trickLabel.startsWith("Clean")
                ? "bg-emerald-400/90 text-slate-950"
                : trickLabel.startsWith("Slam")
                  ? "bg-rose-500/90 text-white"
                  : trickLabel.startsWith("Shaky")
                    ? "bg-amber-400/90 text-slate-950"
                    : "bg-cyan-500/85 text-slate-950"
            }`}
          >
            {trickLabel}
          </p>
        )}
        <p className="max-w-[11rem] text-center text-[9px] font-semibold uppercase tracking-wide text-white/45">
          puxar trás = freio · 2 toques = pulo
        </p>
      </div>

      <button
        type="button"
        data-maneuver
        aria-label="Direita"
        className={BTN}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onTrigger("steer_right");
        }}
        onPointerUp={() => onRelease("steer_right")}
        onPointerLeave={() => onRelease("steer_right")}
        onPointerCancel={() => onRelease("steer_right")}
      >
        →
      </button>
    </div>
  );
}
