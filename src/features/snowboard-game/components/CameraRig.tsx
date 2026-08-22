"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { CameraFollow } from "./CameraFollow";
import { ACTIVE_LIGHTING } from "../lib/postprocess";
import type { PhysicsRef } from "../useSnowboardPhysics";

interface CameraRigProps {
  physicsRef: PhysicsRef;
  playing: boolean;
}

/** Wrapper legado — lógica GMA está em `CameraFollow`. */
export function CameraRig({ physicsRef, playing }: CameraRigProps) {
  return <CameraFollow physicsRef={physicsRef} playing={playing} />;
}

export { CameraFollow } from "./CameraFollow";

export function WorldTravel({
  children,
}: {
  physicsRef?: PhysicsRef;
  playing?: boolean;
  children: ReactNode;
}) {
  return <>{children}</>;
}

/** Horizonte — cores do skybox mountains (postprocess.skybox_idx 3). */
export function ParallaxHorizon({
  physicsRef,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const ref = useRef<Group>(null!);
  const rock = ACTIVE_LIGHTING.peakRock;
  const snow = ACTIVE_LIGHTING.peakSnow;

  useFrame(() => {
    if (!ref.current) return;
    const scroll = physicsRef.current.worldScroll;
    ref.current.position.z = -scroll - 180;
    ref.current.position.x = physicsRef.current.playerX * 0.06;
    ref.current.position.y = physicsRef.current.playerY - 8;
  });

  return (
    <group ref={ref} position={[0, -2, -120]}>
      <mesh position={[-30, 10, -30]}>
        <coneGeometry args={[16, 26, 6]} />
        <meshStandardMaterial color={rock} flatShading />
      </mesh>
      <mesh position={[-30, 20.6, -30]}>
        <coneGeometry args={[7.2, 8.4, 6]} />
        <meshStandardMaterial color={snow} flatShading />
      </mesh>
      <mesh position={[6, 14, -45]}>
        <coneGeometry args={[20, 32, 6]} />
        <meshStandardMaterial color={rock} flatShading />
      </mesh>
      <mesh position={[6, 27.4, -45]}>
        <coneGeometry args={[9, 10, 6]} />
        <meshStandardMaterial color="#ffffff" flatShading />
      </mesh>
      <mesh position={[34, 9, -28]}>
        <coneGeometry args={[14, 22, 6]} />
        <meshStandardMaterial color={rock} flatShading />
      </mesh>
      <mesh position={[34, 18.2, -28]}>
        <coneGeometry args={[6.2, 7.2, 6]} />
        <meshStandardMaterial color={snow} flatShading />
      </mesh>
      <mesh position={[-12, 7, -50]}>
        <coneGeometry args={[12, 18, 5]} />
        <meshStandardMaterial color={snow} flatShading />
      </mesh>
      <mesh position={[-48, 16, -55]}>
        <coneGeometry args={[22, 38, 6]} />
        <meshStandardMaterial color={rock} flatShading />
      </mesh>
      <mesh position={[-48, 31, -55]}>
        <coneGeometry args={[9.5, 11, 6]} />
        <meshStandardMaterial color={snow} flatShading />
      </mesh>
      <mesh position={[52, 13, -40]}>
        <coneGeometry args={[18, 28, 5]} />
        <meshStandardMaterial color={rock} flatShading />
      </mesh>
    </group>
  );
}
