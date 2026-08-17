"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Fog } from "three";
import { MAX_SPEED } from "../constants";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Fog responde a velocidade / skid (slope atmosphere). */
export function DynamicFog({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const fogRef = useRef<Fog>(null!);

  useFrame(() => {
    if (!fogRef.current) return;
    if (!playing) {
      fogRef.current.near = 70;
      fogRef.current.far = 180;
      return;
    }
    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    fogRef.current.near = 55 - speed01 * 12 - p.slip * 6;
    fogRef.current.far = 165 - speed01 * 25 - (p.airborne ? 10 : 0);
  });

  return <fog ref={fogRef} attach="fog" args={["#d7e2ec", 70, 180]} />;
}
