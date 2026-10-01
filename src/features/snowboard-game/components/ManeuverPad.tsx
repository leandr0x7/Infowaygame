"use client";

import type { ManeuverId } from "../maneuverBridge";
import { useSnowboardState } from "../useSnowboardState";
import { INGAME_GUI, fontFromHeight01, hudPct } from "../lib/hudLayout";

interface ManeuverPadProps {
  onTrigger: (id: ManeuverId) => void;
  onRelease: (id: ManeuverId) => void;
  trickLabel: string | null;
}

const BTN =
  "pointer-events-auto flex items-center justify-center rounded-2xl border border-white/25 bg-black/55 text-lg font-black text-white shadow-md backdrop-blur-md active:scale-95 transition-transform select-none touch-none";

const SMALL =
  "pointer-events-auto mb-2 flex h-10 w-[4.2rem] items-center justify-center rounded-xl border border-white/25 bg-black/50 text-[10px] font-black uppercase tracking-wide text-white shadow-md backdrop-blur-md active:scale-95 select-none touch-none";

/** Botão de segurar: dispara no toque e solta no fim (pointer capture). */
function HoldButton({
  id,
  label,
  className,
  style,
  onTrigger,
  onRelease,
  children,
}: {
  id: ManeuverId;
  label: string;
  className: string;
  style?: React.CSSProperties;
  onTrigger: (id: ManeuverId) => void;
  onRelease: (id: ManeuverId) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      data-maneuver
      aria-label={label}
      className={className}
      style={style}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
        onTrigger(id);
      }}
      onPointerUp={(e) => {
        try {
          (e.currentTarget as HTMLButtonElement).releasePointerCapture(e.pointerId);
        } catch {
          /* already released */
        }
        onRelease(id);
      }}
      onPointerCancel={() => onRelease(id)}
    >
      {children}
    </button>
  );
}

/**
 * Controles in-game — posição próxima de style_ingamebutton (0.5, 0.85).
 * Frear (segurar) acima de ←, Pular (segurar carrega) acima de →.
 */
export function ManeuverPad({ onTrigger, onRelease, trickLabel }: ManeuverPadProps) {
  // Dica só no começo: depois fica em cima do rider na câmera baixa
  const showHint = useSnowboardState((s) => s.elapsedSec < 8);
  const btn = INGAME_GUI.ingameButton;
  const size = `clamp(3.4rem, ${btn.objectSz * 220}vw, 4.4rem)`;
  const arrow = { width: size, height: size, color: btn.color };

  return (
    <div
      className="pointer-events-none absolute left-0 right-0 z-30 flex items-end justify-between px-3 md:px-6"
      style={{
        top: hudPct(btn.pos.y),
        transform: "translateY(-50%)",
      }}
    >
      <div className="flex flex-col items-center">
        <HoldButton id="brake" label="Frear" className={SMALL} onTrigger={onTrigger} onRelease={onRelease}>
          Frear
        </HoldButton>
        <HoldButton id="steer_left" label="Esquerda" className={BTN} style={arrow} onTrigger={onTrigger} onRelease={onRelease}>
          ←
        </HoldButton>
      </div>

      {/* Dica acima da barra de vidro (RideHUD) */}
      <div className={`flex -translate-y-[4.2rem] flex-col items-center gap-1 pb-1 transition-opacity duration-700 ${showHint ? "opacity-100" : "opacity-0"}`}>
        <p
          className="max-w-[14rem] text-center font-semibold uppercase tracking-wide text-white/45"
          style={{ fontSize: fontFromHeight01(INGAME_GUI.hudFontSz * 0.85) }}
        >
          {trickLabel ? "manobra na tela" : "segure pular para carregar · no ar ← → giram"}
        </p>
      </div>

      <div className="flex flex-col items-center">
        <HoldButton id="jump" label="Pular" className={SMALL} onTrigger={onTrigger} onRelease={onRelease}>
          Pular
        </HoldButton>
        <HoldButton id="steer_right" label="Direita" className={BTN} style={arrow} onTrigger={onTrigger} onRelease={onRelease}>
          →
        </HoldButton>
      </div>
    </div>
  );
}
