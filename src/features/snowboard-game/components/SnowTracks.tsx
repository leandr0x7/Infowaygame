"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VFX_TRACK_COUNT, VFX_TRACK_SPAWN } from "../constants";
import { sampleHeightFast } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

const TRACK_LIFE = 16;
const GROOVE = "#6d859c";
const GROOVE_HI = "#9eb4c6";

/**
 * Sulco no chão (duas linhas da prancha). Some atrás da câmera / após ~10s.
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
      width: 0.14,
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
      if (s.z > playerZ + 52 || s.age > TRACK_LIFE) {
        s.active = false;
        if (s.meshL) s.meshL.visible = false;
        if (s.meshR) s.meshR.visible = false;
        continue;
      }
      const fade = Math.max(0.08, 1 - s.age / TRACK_LIFE);
      const hmZ = -s.z;
      const y = sampleHeightFast(s.x, hmZ) - 0.02;
      const ox = Math.cos(s.yaw) * (0.2 + s.width);
      const oz = Math.sin(s.yaw) * (0.2 + s.width);
      const sx = 0.9 + s.width * 4;
      if (s.meshL) {
        s.meshL.visible = true;
        s.meshL.position.set(s.x - ox, y, s.z + oz * 0.1);
        s.meshL.rotation.set(0, s.yaw, 0);
        s.meshL.scale.set(sx, 1, 1);
        const mat = s.meshL.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.42 * fade;
      }
      if (s.meshR) {
        s.meshR.visible = true;
        s.meshR.position.set(s.x + ox, y, s.z - oz * 0.1);
        s.meshR.rotation.set(0, s.yaw, 0);
        s.meshR.scale.set(sx, 1, 1);
        const mat = s.meshR.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.42 * fade;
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
    s.width = 0.1 + Math.abs(p.lean) * 0.12 + p.brake * 0.16 + p.slip * 0.08;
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
            <boxGeometry args={[0.16, 0.028, 0.85]} />
            <meshStandardMaterial
              color={GROOVE}
              roughness={1}
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={(el) => {
              slots[i]!.meshR = el;
            }}
            visible={false}
          >
            <boxGeometry args={[0.16, 0.028, 0.85]} />
            <meshStandardMaterial
              color={GROOVE_HI}
              roughness={1}
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
