"use client";

import type { ManeuverId } from "../maneuverBridge";

interface ManeuverPadProps {
  onTrigger: (id: ManeuverId) => void;
  onRelease: (id: ManeuverId) => void;
  trickLabel: string | null;
}

const BTN =
  "pointer-events-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-500/50 bg-slate-900/75 text-sm font-black text-white shadow-md backdrop-blur active:scale-95 transition-transform select-none touch-none";

export function ManeuverPad({ onTrigger, onRelease, trickLabel }: ManeuverPadProps) {
  return (
    <div className="pointer-events-none absolute bottom-[5.4rem] left-3 right-3 z-30 flex items-end justify-between md:bottom-[5.8rem] md:left-6 md:right-6">
      <div className="flex flex-col gap-1.5">
        <div className="flex gap-2">
          <button
            type="button"
            data-maneuver
            aria-label="Spin esquerda"
            className={BTN}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onTrigger("spin_left");
            }}
            onPointerUp={() => onRelease("spin_left")}
            onPointerLeave={() => onRelease("spin_left")}
            onPointerCancel={() => onRelease("spin_left")}
          >
            ↺
          </button>
          <button
            type="button"
            data-maneuver
            aria-label="Tuck"
            className={BTN}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onTrigger("tuck");
            }}
            onPointerUp={() => onRelease("tuck")}
            onPointerLeave={() => onRelease("tuck")}
            onPointerCancel={() => onRelease("tuck")}
          >
            ↓
          </button>
        </div>
        <button
          type="button"
          data-maneuver
          aria-label="Flip frente"
          className={`${BTN} self-start`}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTrigger("flip_front");
          }}
          onPointerUp={() => onRelease("flip_front")}
          onPointerLeave={() => onRelease("flip_front")}
          onPointerCancel={() => onRelease("flip_front")}
        >
          ▲
        </button>
      </div>

      <div className="flex flex-col items-center gap-1">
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
        <button
          type="button"
          data-maneuver
          aria-label="Pop — segure e solte"
          className={`${BTN} h-14 w-14 bg-cyan-600/90 border-cyan-300/40 text-base`}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTrigger("jump");
          }}
          onPointerUp={() => onRelease("jump")}
          onPointerLeave={() => onRelease("jump")}
          onPointerCancel={() => onRelease("jump")}
        >
          ↑
        </button>
        <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-wide">
          hold pop
        </p>
      </div>

      <div className="flex flex-col gap-1.5 items-end">
        <button
          type="button"
          data-maneuver
          aria-label="Spin direita"
          className={BTN}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTrigger("spin_right");
          }}
          onPointerUp={() => onRelease("spin_right")}
          onPointerLeave={() => onRelease("spin_right")}
          onPointerCancel={() => onRelease("spin_right")}
        >
          ↻
        </button>
        <button
          type="button"
          data-maneuver
          aria-label="Flip costas"
          className={BTN}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTrigger("flip_back");
          }}
          onPointerUp={() => onRelease("flip_back")}
          onPointerLeave={() => onRelease("flip_back")}
          onPointerCancel={() => onRelease("flip_back")}
        >
          ▼
        </button>
      </div>
    </div>
  );
}
