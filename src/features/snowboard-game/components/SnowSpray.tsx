"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PhysicsRef } from "../useSnowboardPhysics";

export function SnowSpray({ physicsRef }: { physicsRef: PhysicsRef }) {
  const pointsRef = useRef<THREE.Points>(null!);
  const count = 56;
  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      velocities[i * 3] = (Math.random() - 0.5) * 2;
      velocities[i * 3 + 1] = Math.random() * 1.5;
      velocities[i * 3 + 2] = Math.random() * 2 + 1;
    }
    return { positions, velocities };
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const p = physicsRef.current;
    if (p.airborne || p.grinding) {
      pointsRef.current.visible = false;
      return;
    }
    // Spray forte na derrapagem, leve no carve
    const intensity = Math.min(1.4, p.speed / 26 + p.slip * 1.2);
    if (intensity < 0.15) {
      pointsRef.current.visible = false;
      return;
    }
    pointsRef.current.visible = true;
    const pos = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let x = pos.getX(i) + velocities[i * 3]! * delta * intensity;
      let y = pos.getY(i) + velocities[i * 3 + 1]! * delta * intensity;
      let z = pos.getZ(i) + velocities[i * 3 + 2]! * delta * intensity * 2;
      if (y > 1.2 || z > 3) {
        x = (Math.random() - 0.5) * (0.35 + p.slip * 0.5);
        y = 0;
        z = 0.2 + Math.random() * 0.3;
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} position={[0, 0, 0.6]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.12}
        transparent
        opacity={0.75}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
