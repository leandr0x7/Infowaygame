"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import * as THREE from "three";
import { START_SCROLL } from "../constants";
import { sampleHeightFast, samplePisteCenterX } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

/**
 * Linha de largada inclinada — bandeiras + faixa no solo, olhando a descida (−Z).
 */
export function StartLine({ physicsRef }: { physicsRef: PhysicsRef }) {
  const root = useRef<Group>(null!);
  const bannerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f97316",
        emissive: "#9a3412",
        emissiveIntensity: 0.35,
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
    const hmZ = START_SCROLL;
    const x = samplePisteCenterX(hmZ);
    const y = sampleHeightFast(x, hmZ);
    // Fixo na largada (não segue o scroll após partir)
    root.current.position.set(x, y, -hmZ);
    // Some quando o rider já desceu longe
    const scroll = physicsRef.current.worldScroll;
    root.current.visible = scroll < START_SCROLL + 55;
  });

  return (
    <group ref={root}>
      {/* Faixa no solo (inclinada com a pista via posição Y do heightmap) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <planeGeometry args={[7.2, 0.55]} />
        <meshStandardMaterial
          color="#ea580c"
          emissive="#c2410c"
          emissiveIntensity={0.25}
          roughness={0.85}
        />
      </mesh>
      {/* Postes + bandeirolas */}
      {([-3.4, 3.4] as const).map((sx) => (
        <group key={sx} position={[sx, 0, 0]}>
          <mesh position={[0, 1.15, 0]} material={poleMat}>
            <cylinderGeometry args={[0.05, 0.07, 2.3, 6]} />
          </mesh>
          <mesh position={[0, 2.15, -0.02]} material={bannerMat}>
            <boxGeometry args={[0.85, 0.45, 0.04]} />
          </mesh>
        </group>
      ))}
      {/* Arco leve à frente (marca “descer por aqui”) */}
      <mesh position={[0, 2.4, -1.2]} material={bannerMat}>
        <boxGeometry args={[7.2, 0.12, 0.08]} />
      </mesh>
    </group>
  );
}
