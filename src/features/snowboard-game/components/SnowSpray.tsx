"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { VFX_SPRAY_ICE, VFX_SPRAY_POWDER } from "../constants";
import type { PhysicsRef } from "../useSnowboardPhysics";

type SprayParticle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
};

function spawnParticle(
  out: SprayParticle,
  p: {
    spray: number;
    spraySide: number;
    brake: number;
    speed: number;
  },
  ice: boolean
) {
  const intensity = Math.max(0.2, p.spray);
  const brake = p.brake;
  const side = p.spraySide || 1;
  const throwMul = ice ? 1.35 : 1;
  const spread = 0.12 + brake * 0.22;

  out.x = side * (0.18 + Math.random() * 0.28) + (Math.random() - 0.5) * spread;
  out.y = 0.04 + Math.random() * 0.08;
  out.z = 0.15 + Math.random() * 0.35;
  out.vx =
    side * (1.6 + Math.random() * 3.8) * intensity * (0.45 + brake * 1.35) * throwMul +
    (Math.random() - 0.5) * 1.2;
  out.vy = (1.1 + Math.random() * 2.8) * intensity * (0.55 + brake * 0.9) * throwMul;
  out.vz =
    (0.7 + Math.random() * 2.1) * intensity * (1 - brake * 0.55) +
    (-0.8 - Math.random() * 2.6) * intensity * brake * throwMul;
  out.maxLife = (ice ? 0.55 : 0.42) + Math.random() * 0.28 + brake * 0.12;
  out.life = out.maxLife;
}

/** Gelo/neve arremessado: carve = atrás; freio de lado = leque para o lado e descida. */
export function SnowSpray({ physicsRef }: { physicsRef: PhysicsRef }) {
  const powderRef = useRef<THREE.Points>(null!);
  const iceRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const powder = useMemo(() => {
    const list: SprayParticle[] = Array.from({ length: VFX_SPRAY_POWDER }, () => ({
      x: 0,
      y: -4,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.4,
    }));
    const positions = new Float32Array(VFX_SPRAY_POWDER * 3);
    for (let i = 0; i < VFX_SPRAY_POWDER; i++) positions[i * 3 + 1] = -4;
    return { list, positions };
  }, []);

  const ice = useMemo(() => {
    return Array.from({ length: VFX_SPRAY_ICE }, () => ({
      x: 0,
      y: -4,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.5,
    })) as SprayParticle[];
  }, []);

  const spawnAcc = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = physicsRef.current;
    const intensity = p.spray;
    const active = !p.airborne && !p.grinding && intensity > 0.06;

    spawnAcc.current += dt * (active ? 18 + intensity * 38 + p.brake * 22 : 0);
    let powderSpawn = Math.min(8, Math.floor(spawnAcc.current));
    spawnAcc.current -= powderSpawn;
    const iceSpawn = active
      ? Math.min(4, Math.floor(p.brake * 3) + (intensity > 0.7 ? 1 : 0))
      : 0;

    const step = (part: SprayParticle, iceChunk: boolean, budget: { n: number }) => {
      if (part.life <= 0) {
        if (active && budget.n > 0) {
          spawnParticle(part, p, iceChunk);
          budget.n -= 1;
        }
        return;
      }
      part.life -= dt;
      part.vy -= (iceChunk ? 16 : 14) * dt;
      part.vx *= Math.exp(-1.1 * dt);
      part.vz *= Math.exp(-0.9 * dt);
      part.x += part.vx * dt;
      part.y += part.vy * dt;
      part.z += part.vz * dt;
      if (part.y < -0.05 || part.life <= 0) {
        part.life = 0;
        part.y = -4;
      }
    };

    if (powderRef.current) {
      const pos = powderRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const budget = { n: powderSpawn };
      for (let i = 0; i < powder.list.length; i++) {
        const part = powder.list[i]!;
        step(part, false, budget);
        pos.setXYZ(i, part.x, part.y, part.z);
      }
      pos.needsUpdate = true;
      const mat = powderRef.current.material as THREE.PointsMaterial;
      mat.size = 0.12 + Math.min(0.14, intensity * 0.08 + p.brake * 0.06);
      mat.opacity = active ? 0.55 + Math.min(0.4, intensity * 0.22) : 0.12;
      powderRef.current.visible = true;
    }

    if (iceRef.current) {
      const budget = { n: iceSpawn };
      for (let i = 0; i < ice.length; i++) {
        const part = ice[i]!;
        step(part, true, budget);
        if (part.life <= 0) {
          dummy.position.set(0, -8, 0);
          dummy.scale.setScalar(0.001);
        } else {
          const t = part.life / part.maxLife;
          dummy.position.set(part.x, part.y, part.z);
          dummy.rotation.set(part.life * 9, part.life * 6, part.vx);
          dummy.scale.setScalar(0.07 + (1 - t) * 0.05 + p.brake * 0.04);
        }
        dummy.updateMatrix();
        iceRef.current.setMatrixAt(i, dummy.matrix);
      }
      iceRef.current.instanceMatrix.needsUpdate = true;
      iceRef.current.visible = true;
    }
  });

  return (
    <group position={[0, 0.04, 0.15]}>
      <points ref={powderRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[powder.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f4fbff"
          size={0.15}
          transparent
          opacity={0.82}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
      <instancedMesh
        ref={iceRef}
        args={[undefined, undefined, VFX_SPRAY_ICE]}
        visible={false}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial
          color="#d7eefc"
          roughness={0.35}
          metalness={0.08}
          flatShading
        />
      </instancedMesh>
    </group>
  );
}
