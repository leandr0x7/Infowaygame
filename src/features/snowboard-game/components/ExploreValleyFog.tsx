"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RUN_FINISH_SCROLL, START_SCROLL } from "../constants";
import type { PhysicsRef } from "../useSnowboardPhysics";

/**
 * Névoa de vale (Etapa 10) — mais densa no trecho da crista / mid-vale (gma-08).
 * Fog linear: near/far encolhem quando o rider está na zona.
 */
export function ExploreValleyFog({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const fogRef = useRef<THREE.Fog>(null);

  useFrame(() => {
    const fog = fogRef.current;
    if (!fog) return;
    const scroll = physicsRef.current.worldScroll;
    const span = Math.max(1, RUN_FINISH_SCROLL - START_SCROLL);
    const t = (scroll - START_SCROLL) / span;
    // Pico de névoa ~0.35–0.65 (crista longa + vale)
    const mid = 1 - Math.min(1, Math.abs(t - 0.5) / 0.28);
    const haze = playing ? mid * mid : 0;
    fog.near = THREE.MathUtils.lerp(220, 80, haze);
    fog.far = THREE.MathUtils.lerp(1250, 480, haze);
    fog.color.setRGB(
      THREE.MathUtils.lerp(0.76, 0.7, haze),
      THREE.MathUtils.lerp(0.83, 0.78, haze),
      THREE.MathUtils.lerp(0.91, 0.86, haze)
    );
  });

  return <fog ref={fogRef} attach="fog" args={["#c2d4e8", 180, 1120]} />;
}
