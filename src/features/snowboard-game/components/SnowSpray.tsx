"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MAX_SPEED, VFX_SPRAY_ICE, VFX_SPRAY_POWDER } from "../constants";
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
    yaw: number;
    spray: number;
    spraySide: number;
    brake: number;
    speed: number;
  },
  ice: boolean,
  speed01: number
) {
  const fx = Math.sin(p.yaw);
  const fz = -Math.cos(p.yaw);
  const bx = -fx;
  const bz = -fz;
  const side = p.spraySide || 1;
  const sx = Math.cos(p.yaw) * side;
  const sz = Math.sin(p.yaw) * side;
  const motion = 0.55 + speed01 * 1.15;
  const burst = 0.35 + p.spray * 0.7 + p.brake * 1.1;
  const throwMul = ice ? 1.4 : 1;
  const back = 0.42 + Math.random() * 0.22;

  out.x = bx * back + sx * (0.08 + Math.random() * 0.16) + (Math.random() - 0.5) * 0.08;
  out.y = 0.03 + Math.random() * 0.06;
  out.z = bz * back + sz * (0.08 + Math.random() * 0.16) + (Math.random() - 0.5) * 0.08;
  out.vx =
    bx * (1.4 + Math.random() * 2.6) * motion * throwMul +
    sx * (0.35 + Math.random() * 2.4) * burst * throwMul;
  out.vy = (0.55 + Math.random() * 1.8) * (motion * 0.55 + burst) * throwMul;
  out.vz =
    bz * (1.4 + Math.random() * 2.6) * motion * throwMul +
    sz * (0.35 + Math.random() * 2.4) * burst * throwMul;
  out.maxLife = (ice ? 0.5 : 0.38) + Math.random() * 0.22 + p.brake * 0.1;
  out.life = out.maxLife;
}

/** Spray constante atrás da prancha; leque extra no freio/carve. */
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
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    const moving = !p.airborne && !p.grinding && p.speed > 0.85;
    const powderRate = moving ? 32 + speed01 * 48 + p.spray * 22 + p.brake * 18 : 0;
    const iceOn = moving && (p.brake > 0.22 || p.spray > 0.55 || Math.abs(p.lean) > 0.35);

    spawnAcc.current += dt * powderRate;
    let powderSpawn = Math.min(10, Math.floor(spawnAcc.current));
    spawnAcc.current -= powderSpawn;
    const iceSpawn = iceOn ? Math.min(4, 1 + Math.floor(p.brake * 3 + speed01 * 1.5)) : 0;

    const step = (
      part: SprayParticle,
      iceChunk: boolean,
      budget: { n: number }
    ) => {
      if (part.life <= 0) {
        if (moving && budget.n > 0) {
          spawnParticle(part, p, iceChunk, speed01);
          budget.n -= 1;
        }
        return;
      }
      part.life -= dt;
      part.vy -= (iceChunk ? 16 : 13) * dt;
      part.vx *= Math.exp(-1.05 * dt);
      part.vz *= Math.exp(-1.05 * dt);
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
      let anyPowder = false;
      for (let i = 0; i < powder.list.length; i++) {
        const part = powder.list[i]!;
        step(part, false, budget);
        pos.setXYZ(i, part.x, part.y, part.z);
        if (part.life > 0) anyPowder = true;
      }
      pos.needsUpdate = true;
      const mat = powderRef.current.material as THREE.PointsMaterial;
      mat.size = 0.13 + speed01 * 0.08 + p.brake * 0.05;
      mat.opacity = moving ? 0.62 + speed01 * 0.28 : 0.1;
      powderRef.current.visible = moving || anyPowder;
    }

    if (iceRef.current) {
      const budget = { n: iceSpawn };
      let any = false;
      for (let i = 0; i < ice.length; i++) {
        const part = ice[i]!;
        step(part, true, budget);
        if (part.life <= 0) {
          dummy.position.set(0, -8, 0);
          dummy.scale.setScalar(0.001);
        } else {
          any = true;
          const t = part.life / part.maxLife;
          dummy.position.set(part.x, part.y, part.z);
          dummy.rotation.set(part.life * 9, part.life * 6, part.vx);
          dummy.scale.setScalar(0.07 + (1 - t) * 0.05 + p.brake * 0.04);
        }
        dummy.updateMatrix();
        iceRef.current.setMatrixAt(i, dummy.matrix);
      }
      iceRef.current.instanceMatrix.needsUpdate = true;
      iceRef.current.visible = any;
    }
  });

  return (
    <group position={[0, 0.04, 0]}>
      <points ref={powderRef} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[powder.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f4fbff"
          size={0.16}
          transparent
          opacity={0.85}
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
