"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  TRACK_BERM_HEIGHT,
  TRACK_GROOVE_SINK,
  TRACK_LIFE_SEC,
  VFX_TRACK_COUNT,
  VFX_TRACK_SPAWN,
  type SnowType,
} from "../constants";
import { sampleHeightFast } from "../lib/heightmap";
import { materialDepthForSnow } from "../lib/materials";
import type { PhysicsRef } from "../useSnowboardPhysics";

const CANAL = "#4a6178";
const CANAL_ICE = "#6a849c";
const BERM = "#e8f2fa";
const BERM_SHADOW = "#b8c8d8";
const ICE_SPREAD = "#c5d8e8";

type TrackSlot = {
  meshCanal: THREE.Mesh | null;
  meshBermL: THREE.Mesh | null;
  meshBermR: THREE.Mesh | null;
  meshSpread: THREE.Mesh | null;
  active: boolean;
  z: number;
  x: number;
  yaw: number;
  age: number;
  width: number;
  icey: boolean;
  snowType: SnowType;
  depth: number;
};

/**
 * Sulco 3D estilo GMA: canal afundado + bermas elevadas nas bordas + mancha de gelo.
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
    return Array.from({ length: VFX_TRACK_COUNT }, (): TrackSlot => ({
      meshCanal: null,
      meshBermL: null,
      meshBermR: null,
      meshSpread: null,
      active: false,
      z: 0,
      x: 0,
      yaw: 0,
      age: 0,
      width: 0.14,
      icey: false,
      snowType: "packed",
      depth: -0.1,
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
      if (s.meshCanal) s.meshCanal.visible = false;
      if (s.meshBermL) s.meshBermL.visible = false;
      if (s.meshBermR) s.meshBermR.visible = false;
      if (s.meshSpread) s.meshSpread.visible = false;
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
      if (s.z > playerZ + 58 || s.age > TRACK_LIFE_SEC) {
        s.active = false;
        if (s.meshCanal) s.meshCanal.visible = false;
        if (s.meshBermL) s.meshBermL.visible = false;
        if (s.meshBermR) s.meshBermR.visible = false;
        if (s.meshSpread) s.meshSpread.visible = false;
        continue;
      }

      const fade = Math.max(0.08, 1 - s.age / TRACK_LIFE_SEC);
      const spread = 1 + Math.min(1.8, s.age * 0.5);
      const hmZ = -s.z;
      const surfaceY = sampleHeightFast(s.x, hmZ);
      // depth é negativo (MATERIAL_DEPTH); afunda o canal
      const sink = Math.abs(s.depth) * 0.42 + TRACK_GROOVE_SINK;
      const canalY = surfaceY - sink;
      const bermY = surfaceY + TRACK_BERM_HEIGHT * (0.85 + Math.min(0.35, s.width));

      const halfW = 0.22 + s.width;
      const ox = Math.cos(s.yaw) * halfW;
      const oz = Math.sin(s.yaw) * halfW;
      const sx = 1.05 + s.width * 3.2;
      const bermScaleX = 0.9 + s.width * 2.4;

      if (s.meshCanal) {
        s.meshCanal.visible = true;
        s.meshCanal.position.set(s.x, canalY, s.z);
        s.meshCanal.rotation.set(0, s.yaw, 0);
        s.meshCanal.scale.set(sx * (0.85 + s.width * 1.8), 1, 1.08);
        const mat = s.meshCanal.material as THREE.MeshStandardMaterial;
        mat.opacity = (s.icey ? 0.72 : 0.62) * fade;
        mat.color.set(s.icey ? CANAL_ICE : CANAL);
      }

      if (s.meshBermL) {
        s.meshBermL.visible = true;
        s.meshBermL.position.set(s.x - ox, bermY, s.z + oz * 0.08);
        s.meshBermL.rotation.set(0, s.yaw, 0.08);
        s.meshBermL.scale.set(bermScaleX, 1 + Math.min(0.4, s.width * 2), 1.05);
        const mat = s.meshBermL.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.78 * fade;
      }
      if (s.meshBermR) {
        s.meshBermR.visible = true;
        s.meshBermR.position.set(s.x + ox, bermY, s.z - oz * 0.08);
        s.meshBermR.rotation.set(0, s.yaw, -0.08);
        s.meshBermR.scale.set(bermScaleX, 1 + Math.min(0.4, s.width * 2), 1.05);
        const mat = s.meshBermR.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.78 * fade;
      }

      if (s.meshSpread) {
        s.meshSpread.visible = true;
        s.meshSpread.position.set(s.x, surfaceY - 0.006, s.z);
        s.meshSpread.rotation.set(-Math.PI / 2, 0, s.yaw);
        s.meshSpread.scale.set(
          (0.65 + s.width * 2.4) * spread,
          (1.0 + s.width) * (1 + spread * 0.12),
          1
        );
        const mat = s.meshSpread.material as THREE.MeshStandardMaterial;
        mat.opacity =
          (s.icey ? 0.42 : 0.3) * fade * (1.05 - Math.min(0.5, s.age * 0.07));
      }
    }

    if (p.airborne || warm.current < 0.55) return;
    if (Math.abs(p.speed) < 0.35) return;

    const spawnEvery =
      VFX_TRACK_SPAWN * (1 - Math.min(0.45, p.slip * 0.4 + p.spray * 0.12));
    acc.current += Math.max(2.2, Math.abs(p.speed)) * delta;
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
    s.width =
      0.12 +
      Math.abs(p.lean) * 0.16 +
      p.brake * 0.2 +
      p.slip * 0.12 +
      Math.min(0.14, p.spray * 0.07);
    s.snowType = p.snowType;
    s.depth = materialDepthForSnow(p.snowType);
    s.icey =
      p.snowType === "ice" ||
      p.snowType === "piste_fast" ||
      p.snowType === "packed";
  });

  return (
    <group ref={group}>
      {slots.map((_, i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              slots[i]!.meshSpread = el;
            }}
            visible={false}
            renderOrder={-2}
          >
            <circleGeometry args={[0.6, 12]} />
            <meshStandardMaterial
              color={ICE_SPREAD}
              roughness={0.92}
              transparent
              opacity={0.32}
              depthWrite={false}
            />
          </mesh>
          {/* Canal central afundado */}
          <mesh
            ref={(el) => {
              slots[i]!.meshCanal = el;
            }}
            visible={false}
            renderOrder={-1}
          >
            <boxGeometry args={[0.38, 0.055, 1.05]} />
            <meshStandardMaterial
              color={CANAL}
              roughness={0.98}
              metalness={0.02}
              transparent
              opacity={0.65}
              depthWrite={false}
            />
          </mesh>
          {/* Bermas (lábios) */}
          <mesh
            ref={(el) => {
              slots[i]!.meshBermL = el;
            }}
            visible={false}
          >
            <boxGeometry args={[0.14, 0.07, 0.98]} />
            <meshStandardMaterial
              color={BERM}
              roughness={0.88}
              metalness={0.04}
              emissive={BERM_SHADOW}
              emissiveIntensity={0.04}
              transparent
              opacity={0.78}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={(el) => {
              slots[i]!.meshBermR = el;
            }}
            visible={false}
          >
            <boxGeometry args={[0.14, 0.07, 0.98]} />
            <meshStandardMaterial
              color={BERM}
              roughness={0.88}
              metalness={0.04}
              emissive={BERM_SHADOW}
              emissiveIntensity={0.04}
              transparent
              opacity={0.78}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
