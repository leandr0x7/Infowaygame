"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { FogExp2 } from "three";
import { MAX_SPEED } from "../constants";
import {
  mountainProgress,
  sampleCanyonEnvelope,
} from "../lib/heightmap";
import {
  ACTIVE_LIGHTING,
  CLEAR_COLOR_T01,
  FOG_DENSITY_AIR,
  FOG_DENSITY_DROP,
  FOG_DENSITY_HIGH,
  FOG_DENSITY_IDLE,
  FOG_DENSITY_MIN,
  FOG_DENSITY_SPEED,
  FOG_POST,
} from "../lib/postprocess";
import type { PhysicsRef } from "../useSnowboardPhysics";

/**
 * Névoa cinematográfica:
 * - clear_color.fog_t01 = 1.0 → cor = skybox fog
 * - renderer.various.fog.speed 0.8 / alpha 0.5 / rev true
 */
export function DynamicFog({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const fogRef = useRef<FogExp2>(null!);
  const pulse = useRef(0);
  const fogRgb = ACTIVE_LIGHTING.fogRgb;
  const clearRgb = ACTIVE_LIGHTING.clearRgb;

  useFrame((_, dt) => {
    if (!fogRef.current) return;

    pulse.current += dt * FOG_POST.speed * (FOG_POST.rev ? 1 : -1);
    const breath = 1 + Math.sin(pulse.current) * 0.05 * FOG_POST.alpha;

    const fogT = CLEAR_COLOR_T01.fog;
    // fog_t01=1 → 100% fogRgb do skybox; senão mistura com clear
    fogRef.current.color.setRGB(
      fogRgb.r * fogT + clearRgb.r * (1 - fogT),
      fogRgb.g * fogT + clearRgb.g * (1 - fogT),
      fogRgb.b * fogT + clearRgb.b * (1 - fogT)
    );

    if (!playing) {
      fogRef.current.density = FOG_DENSITY_IDLE * breath;
      return;
    }

    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    const drop = sampleCanyonEnvelope(p.worldScroll);
    const t = mountainProgress(p.worldScroll);
    const highLook = t < 0.5 ? (0.5 - t) * 0.35 : 0;

    fogRef.current.density =
      (FOG_DENSITY_MIN +
        speed01 * FOG_DENSITY_SPEED +
        drop * FOG_DENSITY_DROP +
        highLook * FOG_DENSITY_HIGH +
        (p.airborne ? FOG_DENSITY_AIR : 0)) *
      breath *
      (0.85 + FOG_POST.alpha * 0.3);
  });

  return (
    <fogExp2
      ref={fogRef}
      attach="fog"
      args={[ACTIVE_LIGHTING.clearHex, FOG_DENSITY_IDLE]}
    />
  );
}
