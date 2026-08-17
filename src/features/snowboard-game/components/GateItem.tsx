"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { sampleHeight } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

interface GateItemProps {
  x: number;
  z: number;
  collected: boolean;
  physicsRef: PhysicsRef;
}

/** Arco translúcido — checkpoint freeride. */
export function GateItem({ x, z, collected, physicsRef }: GateItemProps) {
  const groupRef = useRef<Group>(null!);

  useFrame(() => {
    if (!groupRef.current || collected) return;
    const worldZ = physicsRef.current.worldScroll + z;
    const y = sampleHeight(x, worldZ) + 1.2;
    groupRef.current.position.set(x, y, z);
  });

  if (collected) return null;

  return (
    <group ref={groupRef} position={[x, 1.2, z]}>
      <mesh position={[-2.2, 0.8, 0]}>
        <boxGeometry args={[0.25, 2.4, 0.25]} />
        <meshStandardMaterial
          color="#7dd3fc"
          transparent
          opacity={0.55}
          emissive="#38bdf8"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[2.2, 0.8, 0]}>
        <boxGeometry args={[0.25, 2.4, 0.25]} />
        <meshStandardMaterial
          color="#7dd3fc"
          transparent
          opacity={0.55}
          emissive="#38bdf8"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <boxGeometry args={[4.6, 0.2, 0.2]} />
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.65}
          emissive="#0ea5e9"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  );
}
