"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useSounds } from "@/contexts/SoundsContext";
import { MAX_SPEED } from "../constants";
import { classifyLanding, rideAudio } from "../lib/rideAudio";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** SFX de ride (vento, neve, curva, pulo, pouso) — audio.yaml */
export function RideAudio({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const { enabled } = useSounds();
  const wasAir = useRef(false);
  const airPeak = useRef(0);
  const lastTrick = useRef<string | null>(null);
  const primed = useRef(false);

  useEffect(() => {
    rideAudio.setMuted(!enabled);
  }, [enabled]);

  useEffect(() => {
    if (!playing) {
      rideAudio.silenceLoops();
      return;
    }
    const unlock = () => {
      if (primed.current) return;
      primed.current = true;
      void rideAudio.ensure();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    void rideAudio.ensure();
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [playing]);

  useEffect(() => () => rideAudio.silenceLoops(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!playing || !enabled) {
      rideAudio.silenceLoops();
      return;
    }

    const p = physicsRef.current;
    const powder = p.snowType === "powder" || p.snowType === "off";

    void rideAudio.ensure();
    rideAudio.tick({
      speed01: Math.min(1, p.speed / MAX_SPEED),
      lean01: Math.min(1, Math.abs(p.lean) / 1.1),
      slip01: Math.min(1, p.slip),
      brake01: Math.min(1, p.brake),
      airborne: p.airborne,
      powder,
      dt,
    });

    if (p.justJumped) {
      rideAudio.playJump();
      airPeak.current = 0;
    }

    if (p.airborne) {
      airPeak.current = Math.max(airPeak.current, p.airHeight);
      wasAir.current = true;
    } else if (wasAir.current || p.justLanded) {
      wasAir.current = false;
      const impact = Math.min(1, Math.max(p.compression * 1.2, airPeak.current / 4.5));
      rideAudio.playLanding(classifyLanding(impact, powder));
      airPeak.current = 0;
    }

    if (p.trickLabel && p.trickLabel !== lastTrick.current) {
      lastTrick.current = p.trickLabel;
      if (/flip|spin|cork|360|540|720|trick/i.test(p.trickLabel)) {
        rideAudio.playTrick();
      }
    }
  });

  return null;
}
