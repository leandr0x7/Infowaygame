"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import * as THREE from "three";
import { PISTE_HALF_WIDTH } from "../constants";
import { sampleGrindRail, samplePisteCenterX } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

const RAIL_SLOTS = 6;

/**
 * Trilhos de grind visíveis à frente do jogador (Etapa 9).
 */
export function GrindRails({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const group = useRef<Group>(null!);
  const meshes = useRef<(Mesh | null)[]>(Array(RAIL_SLOTS).fill(null));

  const geo = useMemo(() => new THREE.BoxGeometry(0.28, 0.18, 18), []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#94a3b8",
        metalness: 0.85,
        roughness: 0.35,
        emissive: "#64748b",
        emissiveIntensity: 0.15,
      }),
    []
  );

  useFrame(() => {
    if (!playing || !group.current) {
      for (const m of meshes.current) {
        if (m) m.visible = false;
      }
      return;
    }
    const scroll = physicsRef.current.worldScroll;
    const grinding = physicsRef.current.grinding;

    for (let i = 0; i < RAIL_SLOTS; i++) {
      const mesh = meshes.current[i];
      if (!mesh) continue;
      const lookHmZ = scroll + 8 + i * 22;
      const period = 88;
      const seg = Math.floor(lookHmZ / period);
      const local = ((lookHmZ % period) + period) % period;
      if (local < 14 || local > 34) {
        mesh.visible = false;
        continue;
      }
      const midLocal = 24;
      const hmZ = seg * period + midLocal;
      const rail = sampleGrindRail(hmZ);
      if (!rail) {
        mesh.visible = false;
        continue;
      }
      const side = seg % 2 === 0 ? 1 : -1;
      const center = samplePisteCenterX(hmZ);
      const x = center + side * (PISTE_HALF_WIDTH + 1.35);
      const threeZ = -hmZ;
      mesh.visible = true;
      mesh.position.set(x, rail.y, threeZ);
      const m = mesh.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = grinding ? 0.45 : 0.15;
      m.emissive.set(grinding ? "#fbbf24" : "#64748b");
    }
  });

  return (
    <group ref={group}>
      {Array.from({ length: RAIL_SLOTS }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          geometry={geo}
          material={mat.clone()}
          visible={false}
          castShadow={false}
        />
      ))}
    </group>
  );
}
