"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { FogExp2 } from "three";
import { MAX_SPEED } from "../constants";
import {
  mountainProgress,
  sampleCanyonEnvelope,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Névoa: mais densa na crista (vale some no fundo, gma-08). */
export function DynamicFog({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const fogRef = useRef<FogExp2>(null!);

  useFrame(() => {
    if (!fogRef.current) return;
    if (!playing) {
      fogRef.current.density = 0.006;
      fogRef.current.color.set("#e8c39a");
      return;
    }
    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    const drop = sampleCanyonEnvelope(p.worldScroll);
    const t = mountainProgress(p.worldScroll);
    const highLook = t < 0.5 ? (0.5 - t) * 0.35 : 0;
    fogRef.current.density =
      0.0048 + speed01 * 0.0022 + drop * 0.0055 + highLook * 0.003 + (p.airborne ? 0.001 : 0);
    fogRef.current.color.setRGB(
      0.91 - drop * 0.06,
      0.76 - drop * 0.04,
      0.6 + drop * 0.05
    );
  });

  return <fogExp2 ref={fogRef} attach="fog" args={["#e8c39a", 0.006]} />;
}
