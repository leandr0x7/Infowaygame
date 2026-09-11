"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ACTIVE_LIGHTING } from "../lib/postprocess";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Sol do skybox ativo (mountains) — frustum preso no rider. */
export function MountainSun({
  physicsRef,
  shadows,
}: {
  physicsRef: PhysicsRef;
  shadows: boolean;
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null!);
  const L = ACTIVE_LIGHTING;

  useEffect(() => {
    const light = lightRef.current;
    if (!light) return;
    const cam = light.shadow.camera;
    cam.near = 1;
    cam.far = 220;
    cam.left = -64;
    cam.right = 64;
    cam.top = 64;
    cam.bottom = -64;
    cam.updateProjectionMatrix();
    light.shadow.mapSize.set(2048, 2048);
  }, [shadows]);

  useFrame(() => {
    const light = lightRef.current;
    if (!light) return;
    const p = physicsRef.current;
    const x = p.playerX;
    const y = p.playerY;
    const z = -p.worldScroll;
      // Sol alto e frio — luz difusa favorece leitura de neve fofa
    light.position.set(x + 38, y + 78, z + 14);
    light.target.position.set(x, y, z);
    light.target.updateMatrixWorld();
  });

  return (
    <directionalLight
      ref={lightRef}
      intensity={L.sunIntensity * 1.22}
      color={L.sunHex}
      castShadow={shadows}
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.00025}
      shadow-normalBias={0.04}
    >
      <object3D attach="target" />
    </directionalLight>
  );
}
