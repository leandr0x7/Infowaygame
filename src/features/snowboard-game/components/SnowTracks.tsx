"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VFX_TRACK_COUNT, VFX_TRACK_SPAWN } from "../constants";
import { sampleHeightFast } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

/**
 * Rastros estáticos no mapa (mapa não se move — o jogador avança).
 */
export function SnowTracks({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const group = useRef<THREE.Group>(null!);
  const acc = useRef(0);
  const cursor = useRef(0);
  const warm = useRef(0);

  const slots = useMemo(() => {
    return Array.from({ length: VFX_TRACK_COUNT }, () => ({
      meshL: null as THREE.Mesh | null,
      meshR: null as THREE.Mesh | null,
      active: false,
      z: 0,
      x: 0,
      yaw: 0,
      age: 0,
      width: 0.12,
    }));
  }, []);

  useEffect(() => {
    if (!playing) return;
    warm.current = 0;
    acc.current = 0;
    cursor.current = 0;
    for (const s of slots) {
      s.active = false;
      s.age = 0;
      if (s.meshL) s.meshL.visible = false;
      if (s.meshR) s.meshR.visible = false;
    }
  }, [playing, slots]);

  useFrame((_, delta) => {
    if (!playing || !group.current) return;
    const p = physicsRef.current;
    const playerZ = -p.worldScroll;
    warm.current += delta;

    for (const s of slots) {
      if (!s.active) continue;
      s.age += delta;
      if (s.z > playerZ + 28 || s.age > 4.5) {
        s.active = false;
        if (s.meshL) s.meshL.visible = false;
        if (s.meshR) s.meshR.visible = false;
        continue;
      }
      const fade = Math.max(0.15, 1 - s.age / 4.2);
      const hmZ = -s.z;
      const y = sampleHeightFast(s.x, hmZ) + 0.04;
      const ox = Math.cos(s.yaw) * (0.18 + s.width);
      const oz = Math.sin(s.yaw) * (0.18 + s.width);
      if (s.meshL) {
        s.meshL.visible = true;
        s.meshL.position.set(s.x - ox, y, s.z + oz * 0.1);
        s.meshL.rotation.set(0, s.yaw, 0);
        const mat = s.meshL.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.55 * fade;
      }
      if (s.meshR) {
        s.meshR.visible = true;
        s.meshR.position.set(s.x + ox, y, s.z - oz * 0.1);
        s.meshR.rotation.set(0, s.yaw, 0);
        const mat = s.meshR.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.55 * fade;
      }
    }

    if (p.airborne || warm.current < 1.0) return;

    const spawnEvery = VFX_TRACK_SPAWN * (1 - Math.min(0.55, p.slip * 0.5));
    acc.current += p.speed * delta;
    if (acc.current < spawnEvery) return;
    acc.current = 0;

    const i = cursor.current % VFX_TRACK_COUNT;
    cursor.current += 1;
    const s = slots[i]!;
    s.active = true;
    s.age = 0;
    s.z = playerZ;
    s.x = p.playerX;
    s.yaw = p.yaw;
    s.width = 0.08 + p.slip * 0.14;
  });

  return (
    <group ref={group}>
      {slots.map((_, i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              slots[i]!.meshL = el;
            }}
            visible={false}
          >
            <boxGeometry args={[0.11, 0.022, 0.7]} />
            <meshStandardMaterial
              color="#7c8ea3"
              roughness={1}
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={(el) => {
              slots[i]!.meshR = el;
            }}
            visible={false}
          >
            <boxGeometry args={[0.11, 0.022, 0.7]} />
            <meshStandardMaterial
              color="#7c8ea3"
              roughness={1}
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
