"use client";

import { useEffect, useState } from "react";
import { MAX_SPEED } from "../constants";
import { useSnowboardState } from "../useSnowboardState";

/**
 * Pós FX leve via CSS (vignette + bloom soft + shear de velocidade).
 * Zero custo de GPU no Three — só overlay DOM.
 */
export function PostFXOverlay() {
  const status = useSnowboardState((s) => s.status);
  const speed = useSnowboardState((s) => s.speed);
  const flow = useSnowboardState((s) => s.flow);
  const [landFlash, setLandFlash] = useState(0);

  useEffect(() => {
    if (status !== "PLAYING") setLandFlash(0);
  }, [status]);

  // Escuta trick labels de pouso via store (leve)
  const trickLabel = useSnowboardState((s) => s.trickLabel);
  useEffect(() => {
    if (!trickLabel) return;
    if (
      trickLabel.startsWith("Clean") ||
      trickLabel.startsWith("Shaky") ||
      trickLabel.startsWith("Slam") ||
      trickLabel === "Avalanche!"
    ) {
      setLandFlash(trickLabel === "Avalanche!" || trickLabel.startsWith("Slam") ? 0.55 : 0.28);
      const t = window.setTimeout(() => setLandFlash(0), 280);
      return () => window.clearTimeout(t);
    }
  }, [trickLabel]);

  if (status !== "PLAYING") return null;

  const speed01 = Math.min(1, speed / MAX_SPEED);
  const vignette = 0.42 + speed01 * 0.22 + (1 - flow) * 0.08;
  const bloom = 0.04 + speed01 * 0.12 + flow * 0.06;
  const shear = speed01 > 0.55 ? (speed01 - 0.55) * 0.35 : 0;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[5]"
      aria-hidden
      style={{
        background: `
          radial-gradient(ellipse 75% 65% at 50% 45%,
            rgba(255,255,255,${bloom * 0.35}) 0%,
            transparent 55%),
          radial-gradient(ellipse 85% 80% at 50% 50%,
            transparent 40%,
            rgba(15,23,42,${vignette}) 100%)
        `,
        boxShadow: landFlash
          ? `inset 0 0 80px rgba(248,250,252,${landFlash})`
          : undefined,
        opacity: 1,
        mixBlendMode: "normal",
      }}
    >
      {shear > 0.02 && (
        <>
          <div
            className="absolute inset-y-[12%] left-0 w-[18%]"
            style={{
              background: `linear-gradient(90deg, rgba(148,163,184,${shear * 0.45}), transparent)`,
              filter: "blur(1px)",
              transform: `skewY(${shear * 4}deg)`,
            }}
          />
          <div
            className="absolute inset-y-[12%] right-0 w-[18%]"
            style={{
              background: `linear-gradient(270deg, rgba(148,163,184,${shear * 0.45}), transparent)`,
              filter: "blur(1px)",
              transform: `skewY(${-shear * 4}deg)`,
            }}
          />
        </>
      )}
    </div>
  );
}
