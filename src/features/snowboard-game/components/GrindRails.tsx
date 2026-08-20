"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { START_SCROLL, RUN_FINISH_SCROLL } from "../constants";
import {
  sampleDecorHeight,
  samplePisteCenterX,
  TERRAIN_PARK,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

const BOX = "#6ee7b7";
const BOX_EDGE = "#34d399";
const RAIL = "#94a3b8";
const SNOW = "#f4f7fb";

function ParkBox({ length }: { length: number }) {
  return (
    <group>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.55, 0.28, length]} />
        <meshStandardMaterial
          color={BOX}
          roughness={0.45}
          metalness={0.08}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0.37, 0]}>
        <boxGeometry args={[1.62, 0.04, length + 0.12]} />
        <meshStandardMaterial color={BOX_EDGE} roughness={0.5} flatShading />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 0.62, 0.08, 0]}>
          <boxGeometry args={[0.12, 0.22, length * 0.92]} />
          <meshStandardMaterial color="#1e3a32" roughness={0.85} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function ParkRail({ length }: { length: number }) {
  return (
    <group>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.22, 0.16, length]} />
        <meshStandardMaterial
          color={RAIL}
          metalness={0.82}
          roughness={0.32}
          flatShading
        />
      </mesh>
      {[-0.32, 0.32].map((z) =>
        ([-1, 1] as const).map((s) => (
          <mesh key={`${z}${s}`} position={[s * 0.18, 0.2, z * length * 0.42]}>
            <boxGeometry args={[0.08, 0.42, 0.08]} />
            <meshStandardMaterial color="#334155" roughness={0.7} flatShading />
          </mesh>
        ))
      )}
    </group>
  );
}

function ParkKicker() {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[5.6, 1.15, 4.4]} />
        <meshStandardMaterial color={SNOW} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 0.15, 1.6]}>
        <boxGeometry args={[5.8, 0.28, 2.2]} />
        <meshStandardMaterial color="#e8eef6" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

/**
 * Parque da etapa 07 — box menta, rail e kickers no trecho do vilarejo.
 */
export function GrindRails({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const slots = useMemo(
    () =>
      TERRAIN_PARK.map((f) => ({
        f,
        group: null as THREE.Group | null,
      })),
    []
  );

  useFrame(() => {
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;
    for (const slot of slots) {
      const g = slot.group;
      if (!g) continue;
      const mid = (slot.f.z0 + slot.f.z1) * 0.5;
      const threeZ = -mid;
      const onRun = mid >= START_SCROLL - 8 && mid <= RUN_FINISH_SCROLL + 20;
      g.visible =
        playing &&
        onRun &&
        threeZ < playerZ + 90 &&
        threeZ > playerZ - 70;
      if (!g.visible) continue;
      const center = samplePisteCenterX(mid);
      const x = center + slot.f.side * slot.f.offset;
      g.position.set(x, sampleDecorHeight(x, mid), threeZ);
    }
  });

  return (
    <group>
      {slots.map((slot, i) => {
        const len = Math.max(4, slot.f.z1 - slot.f.z0);
        return (
          <group
            key={i}
            ref={(el) => {
              slot.group = el;
            }}
          >
            {slot.f.kind === "box" && <ParkBox length={len} />}
            {slot.f.kind === "rail" && <ParkRail length={len} />}
            {slot.f.kind === "kicker" && <ParkKicker />}
          </group>
        );
      })}
    </group>
  );
}
