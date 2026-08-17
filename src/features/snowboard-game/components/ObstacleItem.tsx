"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { OBSTACLES_BY_ID, type ObstacleAsset } from "../config/assets";
import { sampleHeight } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { GlbModel } from "./GlbModel";

interface ObstacleItemProps {
  assetId: ObstacleAsset["id"];
  x: number;
  z: number;
  collected: boolean;
  physicsRef: PhysicsRef;
}

export function ObstacleItem({
  assetId,
  x,
  z,
  collected,
  physicsRef,
}: ObstacleItemProps) {
  const groupRef = useRef<Group>(null!);
  const asset = OBSTACLES_BY_ID[assetId];

  useFrame((_, delta) => {
    if (!groupRef.current || collected || !asset) return;
    groupRef.current.rotation.y += delta * 3.2;
    const worldZ = physicsRef.current.worldScroll + z;
    const y = sampleHeight(x, worldZ) + 0.4;
    groupRef.current.position.set(x, y, z);
  });

  if (!asset || collected) return null;

  return (
    <group ref={groupRef} position={[x, 0.4, z]}>
      <GlbModel
        path={asset.path}
        transform={asset.transform}
        emissiveTint={asset.emissiveTint}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}
