"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PISTE_HALF_WIDTH } from "../constants";
import {
  sampleDecorHeight,
  samplePisteCenterX,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

const NEEDLE = "#2f7a45";
const NEEDLE_DARK = "#245c36";
const SNOW = "#f7fbff";
const TRUNK = "#5a3d2b";
const ROCK = "#9aa3ad";
const ROCK_SNOW = "#eef3f8";
const STEEL = "#4b5563";
const CABLE = "#374151";

/** Pinheiro das refs: cones verdes empilhados + capô de neve. */
export function LowPolyPine({
  scale = 1,
  seed = 0,
}: {
  scale?: number;
  seed?: number;
}) {
  const layers = 3 + (seed % 2);
  const dark = seed % 3 === 0;

  return (
    <group scale={scale}>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.11, 0.16, 0.76, 5]} />
        <meshStandardMaterial color={TRUNK} roughness={0.95} flatShading />
      </mesh>
      {Array.from({ length: layers }, (_, i) => {
        const y = 0.72 + i * 0.58;
        const r = 1.15 - i * 0.24;
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh>
              <coneGeometry args={[r, 0.92, 6]} />
              <meshStandardMaterial
                color={dark ? NEEDLE_DARK : NEEDLE}
                roughness={0.82}
                flatShading
              />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <coneGeometry args={[r * 0.88, 0.42, 6]} />
              <meshStandardMaterial color={SNOW} roughness={0.92} flatShading />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function LowPolyRock({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={ROCK} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 0.28, 0.08]} scale={[0.7, 0.22, 0.7]}>
        <dodecahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color={ROCK_SNOW} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function ChairliftCabin({ x }: { x: number }) {
  return (
    <group position={[x, 14.4, 0]}>
      <mesh>
        <boxGeometry args={[0.7, 0.55, 0.85]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.08, 0.7, 0.08]} />
        <meshStandardMaterial color={STEEL} flatShading />
      </mesh>
    </group>
  );
}

function ChairliftSpan() {
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 16, 7.2, 0]}>
          <cylinderGeometry args={[0.2, 0.32, 14.4, 5]} />
          <meshStandardMaterial color={STEEL} roughness={0.7} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 14.9, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 32, 6]} />
        <meshStandardMaterial color={CABLE} metalness={0.4} roughness={0.4} />
      </mesh>
      {[-10, -3.5, 3.5, 10].map((x) => (
        <ChairliftCabin key={x} x={x} />
      ))}
    </group>
  );
}

interface PineSlot {
  side: -1 | 1;
  worldZ0: number;
  edge: number;
  scale: number;
  seed: number;
  group: THREE.Group | null;
}

const PINE_COUNT = 28;
const PINE_SPACING = 11;
const ROCK_COUNT = 8;
const LIFT_SPACING = 92;

/**
 * Cenário endless no estilo das refs: pinheiros, pedras e teleférico.
 * Não usa o mapa 3D do lobby — só geometria barata na pista procedural.
 */
export function LowPolyScenery({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const pines = useMemo(() => {
    const list: PineSlot[] = [];
    for (let i = 0; i < PINE_COUNT; i++) {
      const clump = Math.floor(i / 2);
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      list.push({
        side,
        worldZ0: -clump * PINE_SPACING - 8 - (i % 2) * 1.6,
        edge: PISTE_HALF_WIDTH + 2.2 + (i % 5) * 2.1 + (clump % 3) * 0.8,
        scale: 1.15 + (i % 5) * 0.22,
        seed: i,
        group: null,
      });
    }
    return list;
  }, []);

  const rocks = useMemo(() => {
    return Array.from({ length: ROCK_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: -i * 38 - 20,
      edge: PISTE_HALF_WIDTH + 5 + (i % 4) * 2.4,
      scale: 0.7 + (i % 3) * 0.35,
      group: null as THREE.Group | null,
    }));
  }, []);

  const lifts = useMemo(
    () =>
      Array.from({ length: 2 }, (_, i) => ({
        worldZ0: -i * LIFT_SPACING - 40,
        group: null as THREE.Group | null,
      })),
    []
  );

  useFrame(() => {
    if (!playing) return;
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;

    const wrap = (
      g: THREE.Group | null,
      worldZ0: number,
      cycle: number,
      ahead: number,
      behind: number
    ) => {
      if (!g) return Number.NaN;
      let threeZ = worldZ0;
      while (threeZ > playerZ + ahead) threeZ -= cycle;
      while (threeZ < playerZ - cycle + ahead) threeZ += cycle;
      g.visible = threeZ < playerZ + ahead && threeZ > playerZ - behind;
      return threeZ;
    };

    const pineCycle = Math.ceil(PINE_COUNT / 2) * PINE_SPACING;
    for (const slot of pines) {
      const threeZ = wrap(slot.group, slot.worldZ0, pineCycle, 32, 95);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * slot.edge;
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of rocks) {
      const threeZ = wrap(slot.group, slot.worldZ0, ROCK_COUNT * 38, 28, 90);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * slot.edge;
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of lifts) {
      const threeZ = wrap(slot.group, slot.worldZ0, 2 * LIFT_SPACING, 40, 120);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const center = samplePisteCenterX(hmZ);
      const y = sampleDecorHeight(center, hmZ);
      slot.group.position.set(center, y, threeZ);
    }
  });

  return (
    <group>
      {pines.map((slot, i) => (
        <group
          key={`p${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <LowPolyPine scale={slot.scale} seed={slot.seed} />
        </group>
      ))}
      {rocks.map((slot, i) => (
        <group
          key={`r${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <LowPolyRock scale={slot.scale} />
        </group>
      ))}
      {lifts.map((slot, i) => (
        <group
          key={`l${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <ChairliftSpan />
        </group>
      ))}
    </group>
  );
}
