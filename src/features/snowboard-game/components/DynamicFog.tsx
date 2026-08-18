"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { FogExp2 } from "three";
import { MAX_SPEED } from "../constants";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Névoa exp2: montanhas somem no horizonte (Pilar 1 / refs). */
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
      fogRef.current.density = 0.011;
      return;
    }
    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    fogRef.current.density = 0.009 + speed01 * 0.006 + (p.airborne ? 0.002 : 0);
  });

  return <fogExp2 ref={fogRef} attach="fog" args={["#dceaf4", 0.011]} />;
}
