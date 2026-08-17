"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import {
  COLLECTIBLES_BY_ID,
  type CollectibleAsset,
} from "../config/assets";
import { sampleHeight } from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { GlbModel } from "./GlbModel";

interface CollectibleItemProps {
  assetId: CollectibleAsset["id"];
  x: number;
  z: number;
  collected: boolean;
  physicsRef: PhysicsRef;
}

export function CollectibleItem({
  assetId,
  x,
  z,
  collected,
  physicsRef,
}: CollectibleItemProps) {
  const groupRef = useRef<Group>(null!);
  const asset = COLLECTIBLES_BY_ID[assetId];

  useFrame((_, delta) => {
    if (!groupRef.current || collected || !asset) return;
    groupRef.current.rotation.y += delta * 2.2;
    const worldZ = physicsRef.current.worldScroll + z;
    const y = sampleHeight(x, worldZ) + 0.7;
    groupRef.current.position.set(x, y + Math.sin(Date.now() * 0.004) * 0.08, z);
  });

  if (!asset || collected) return null;

  return (
    <group ref={groupRef} position={[x, 0.7, z]}>
      <GlbModel
        path={asset.path}
        transform={asset.transform}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}
