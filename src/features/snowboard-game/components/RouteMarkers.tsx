"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import {
  ROUTE_WAYPOINTS,
  waypointScroll,
} from "../config/routeWaypoints";
import { isTerrainReady, sampleGroundSurfaceY } from "../lib/terrainRaycast";
import type { PhysicsRef } from "../useSnowboardPhysics";

/**
 * Marcadores leves nos waypoints — sempre na lateral da pista (x ≠ 0).
 */
export function RouteMarkers({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  /** Terreno é estático: 1 raycast por marco, não por frame. */
  const placed = useRef(false);

  useFrame(() => {
    if (!group.current || !playing) return;
    const scroll = physicsRef.current.worldScroll;
    group.current.children.forEach((child, i) => {
      const wp = ROUTE_WAYPOINTS[i];
      if (!wp) return;
      const wz = waypointScroll(wp);
      child.visible = wz > scroll - 40 && wz < scroll + 220;
      if (!placed.current && isTerrainReady()) {
        child.position.y = sampleGroundSurfaceY(wp.x, wz) + 1.2;
      }
    });
    if (isTerrainReady()) placed.current = true;
  });

  return (
    <group ref={group}>
      {ROUTE_WAYPOINTS.map((wp) => {
        const scroll = waypointScroll(wp);
        const y = sampleGroundSurfaceY(wp.x, scroll) + 1.2;
        const z = -scroll;
        return (
          <group key={wp.id} position={[wp.x, y, z]}>
            <mesh position={[0, 1.1, 0]} castShadow={false}>
              <cylinderGeometry args={[0.08, 0.1, 2.2, 6]} />
              <meshStandardMaterial color="#e8a020" roughness={0.85} />
            </mesh>
            <mesh position={[0.55, 2.0, 0]} castShadow={false}>
              <boxGeometry args={[1.0, 0.55, 0.04]} />
              <meshStandardMaterial color="#e23b3b" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
