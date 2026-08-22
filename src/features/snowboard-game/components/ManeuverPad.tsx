"use client";

import type { ManeuverId } from "../maneuverBridge";
import { INGAME_GUI, fontFromHeight01, hudPct } from "../lib/hudLayout";

interface ManeuverPadProps {
  onTrigger: (id: ManeuverId) => void;
  onRelease: (id: ManeuverId) => void;
  trickLabel: string | null;
}

const BTN =
  "pointer-events-auto flex items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-lg font-black text-white shadow-md backdrop-blur-md active:scale-95 transition-transform select-none touch-none";

/**
 * Controles in-game — posição próxima de style_ingamebutton (0.5, 0.85).
 */
export function ManeuverPad({ onTrigger, onRelease, trickLabel }: ManeuverPadProps) {
  const btn = INGAME_GUI.ingameButton;
  const size = `clamp(3.4rem, ${btn.objectSz * 220}vw, 4.4rem)`;

  return (
    <div
      className="pointer-events-none absolute left-0 right-0 z-30 flex items-end justify-between px-3 md:px-6"
      style={{
        top: hudPct(btn.pos.y),
        transform: "translateY(-50%)",
      }}
    >
      <button
        type="button"
        data-maneuver
        aria-label="Esquerda"
        className={BTN}
        style={{ width: size, height: size, color: btn.color }}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
          onTrigger("steer_left");
        }}
        onPointerUp={(e) => {
          try {
            (e.currentTarget as HTMLButtonElement).releasePointerCapture(e.pointerId);
          } catch {
            /* already released */
          }
          onRelease("steer_left");
        }}
        onPointerCancel={() => onRelease("steer_left")}
      >
        ←
      </button>

      <div className="flex flex-col items-center gap-1 pb-1">
        <p
          className="max-w-[14rem] text-center font-semibold uppercase tracking-wide text-white/45"
          style={{ fontSize: fontFromHeight01(INGAME_GUI.hudFontSz * 0.85) }}
        >
          {trickLabel
            ? "manobra na tela"
            : "os dois = pulo · rebola = vai pro baixo · puxar = freio"}
        </p>
      </div>

      <button
        type="button"
        data-maneuver
        aria-label="Direita"
        className={BTN}
        style={{ width: size, height: size, color: btn.color }}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
          onTrigger("steer_right");
        }}
        onPointerUp={(e) => {
          try {
            (e.currentTarget as HTMLButtonElement).releasePointerCapture(e.pointerId);
          } catch {
            /* already released */
          }
          onRelease("steer_right");
        }}
        onPointerCancel={() => onRelease("steer_right")}
      >
        →
      </button>
    </div>
  );
}
