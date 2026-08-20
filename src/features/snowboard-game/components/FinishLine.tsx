"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import * as THREE from "three";
import { RUN_FINISH_SCROLL } from "../constants";
import { sampleHeightFast, samplePisteCenterX } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Linha de chegada no vale. O teleférico só sobe se o jogador clicar na estação. */
export function FinishLine({ physicsRef }: { physicsRef: PhysicsRef }) {
  const root = useRef<Group>(null!);
  const bannerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#22c55e",
        emissive: "#166534",
        emissiveIntensity: 0.4,
        roughness: 0.55,
      }),
    []
  );
  const poleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f8fafc",
        roughness: 0.7,
      }),
    []
  );

  useFrame(() => {
    if (!root.current) return;
    const hmZ = RUN_FINISH_SCROLL;
    const x = samplePisteCenterX(hmZ);
    const y = sampleHeightFast(x, hmZ);
    root.current.position.set(x, y, -hmZ);
    const scroll = physicsRef.current.worldScroll;
    root.current.visible = Math.abs(scroll - hmZ) < 90;
  });

  return (
    <group ref={root}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[8.4, 0.7]} />
        <meshStandardMaterial
          color="#16a34a"
          emissive="#15803d"
          emissiveIntensity={0.3}
          roughness={0.85}
        />
      </mesh>
      {([-3.8, 3.8] as const).map((sx) => (
        <group key={sx} position={[sx, 0, 0]}>
          <mesh position={[0, 1.35, 0]} material={poleMat}>
            <cylinderGeometry args={[0.07, 0.1, 2.7, 6]} />
          </mesh>
          <mesh position={[0, 2.55, -0.02]} material={bannerMat}>
            <boxGeometry args={[1.15, 0.55, 0.05]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.85, -0.4]} material={bannerMat}>
        <boxGeometry args={[8.2, 0.16, 0.1]} />
      </mesh>
      <group position={[0, 0, 3.2]}>
        <mesh position={[0, 1.7, 0]}>
          <boxGeometry args={[4.6, 3.4, 3.8]} />
          <meshStandardMaterial
            color="#3a7fc4"
            emissive="#1d4ed8"
            emissiveIntensity={0.35}
            roughness={0.72}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.42, 1.95]}>
          <boxGeometry args={[4.8, 0.5, 0.18]} />
          <meshStandardMaterial color="#eab308" roughness={0.55} flatShading />
        </mesh>
        <mesh position={[0, 3.55, 0]}>
          <boxGeometry args={[5.1, 0.28, 4.2]} />
          <meshStandardMaterial color="#f7fbff" roughness={0.95} flatShading />
        </mesh>
      </group>
    </group>
  );
}
