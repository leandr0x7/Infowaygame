"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Sol baixo (fim de tarde) com frustum de sombra preso no rider. */
export function MountainSun({
  physicsRef,
  shadows,
}: {
  physicsRef: PhysicsRef;
  shadows: boolean;
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null!);

  useEffect(() => {
    const light = lightRef.current;
    if (!light) return;
    const cam = light.shadow.camera;
    cam.near = 2;
    cam.far = 150;
    cam.left = -42;
    cam.right = 42;
    cam.top = 42;
    cam.bottom = -42;
    cam.updateProjectionMatrix();
  }, [shadows]);

  useFrame(() => {
    const light = lightRef.current;
    if (!light) return;
    const p = physicsRef.current;
    const x = p.playerX;
    const y = p.playerY;
    const z = -p.worldScroll;
    light.position.set(x + 36, y + 6, z + 22);
    light.target.position.set(x, y, z);
    light.target.updateMatrixWorld();
  });

  return (
    <directionalLight
      ref={lightRef}
      intensity={1.64}
      color="#ffc48a"
      castShadow={shadows}
      shadow-mapSize={[1024, 1024]}
      shadow-bias={-0.00035}
      shadow-normalBias={0.04}
    >
      <object3D attach="target" />
    </directionalLight>
  );
}
