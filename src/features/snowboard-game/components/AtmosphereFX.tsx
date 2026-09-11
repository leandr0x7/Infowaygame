"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  GLACIER_DRESSING,
  MAX_SPEED,
  PISTE_HALF_WIDTH,
  RUN_FINISH_SCROLL,
  START_SCROLL,
  VFX_RUSH_COUNT,
  VFX_SNOW_COUNT,
  VFX_WIND_COUNT,
} from "../constants";
import {
  sampleCanyonEnvelope,
  sampleCanyonSide,
  sampleDecorHeight,
  sampleLakeCenterX,
  samplePisteCenterX,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

/**
 * Etapa 8 — neve ambiente leve + vento + slope-rush.
 * Partículas em espaço local da câmera/mundo próximo (barato).
 */
export function AtmosphereFX({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const root = useRef<THREE.Group>(null!);

  useFrame(() => {
    if (!root.current) return;
    if (!playing) {
      root.current.visible = false;
      return;
    }
    root.current.visible = true;
    const p = physicsRef.current;
    root.current.position.set(p.playerX, 0, -p.worldScroll);
  });

  return (
    <>
      <group ref={root}>
        <AmbientSnow physicsRef={physicsRef} playing={playing} />
        <WindStreaks physicsRef={physicsRef} playing={playing} />
        <SlopeRush physicsRef={physicsRef} playing={playing} />
      </group>
      <ValleyMist physicsRef={physicsRef} playing={playing} />
    </>
  );
}

function AmbientSnow({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const ref = useRef<THREE.Points>(null!);
  const count = VFX_SNOW_COUNT;
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = Math.random() * 14 + 1;
      pos[i * 3 + 2] = -Math.random() * 40 - 2;
      vel[i] = 0.6 + Math.random() * 1.4;
    }
    return { pos, vel };
  }, []);

  useFrame((_, delta) => {
    if (!ref.current || !playing) {
      if (ref.current) ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const p = physicsRef.current;
    const wind = 0.35 + (p.speed / MAX_SPEED) * 0.9 + p.slip * 0.4;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let x = attr.getX(i) + (Math.sin(i + p.worldScroll * 0.02) * 0.4 - 0.15) * wind * delta;
      let y = attr.getY(i) - data.vel[i]! * delta * (1.1 + wind * 0.35);
      let z = attr.getZ(i);
      if (y < 0.2 || z > 6) {
        x = (Math.random() - 0.5) * 26;
        y = 6 + Math.random() * 10;
        z = -12 - Math.random() * 28;
      }
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} visible={false} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#f8fafc"
        size={0.11}
        transparent
        opacity={0.55}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function WindStreaks({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const ref = useRef<THREE.Points>(null!);
  const count = VFX_WIND_COUNT;
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = 0.8 + Math.random() * 3.5;
      pos[i * 3 + 2] = -Math.random() * 18;
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    if (!playing || speed01 < 0.35) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const mat = ref.current.material as THREE.PointsMaterial;
    mat.opacity = 0.15 + speed01 * 0.35 + p.slip * 0.15;
    mat.size = 0.08 + speed01 * 0.22;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const rush = p.speed * (1.6 + speed01);
    for (let i = 0; i < count; i++) {
      let x = attr.getX(i);
      let y = attr.getY(i);
      let z = attr.getZ(i) + rush * delta;
      if (z > 6) {
        x = (Math.random() - 0.5) * 14;
        y = 0.6 + Math.random() * 3.2;
        z = -12 - Math.random() * 10;
      }
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} visible={false} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#e2e8f0"
        size={0.15}
        transparent
        opacity={0.3}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/** Partículas “subindo a pista” — sensação de slope-up em alta velocidade */
function SlopeRush({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const ref = useRef<THREE.Points>(null!);
  const count = VFX_RUSH_COUNT;
  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = 0.05 + Math.random() * 0.4;
      pos[i * 3 + 2] = -Math.random() * 22;
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    if (!playing || speed01 < 0.45 || p.airborne) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const mat = ref.current.material as THREE.PointsMaterial;
    mat.opacity = (speed01 - 0.4) * 0.7;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let x = attr.getX(i);
      let y = attr.getY(i);
      let z = attr.getZ(i) + p.speed * delta * 2.4;
      if (z > 4) {
        x = (Math.random() - 0.5) * (6 + p.slip * 4);
        y = 0.04 + Math.random() * 0.35;
        z = -8 - Math.random() * 18;
      }
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} visible={false} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#cbd5e1"
        size={0.09}
        transparent
        opacity={0.25}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/** Mar de névoa no cânion e no fundo do vale (gma-08). */
function ValleyMist({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const canyon = useRef<THREE.Mesh>(null!);
  const far = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (!canyon.current || !far.current) return;
    if (!playing) {
      canyon.current.visible = false;
      far.current.visible = false;
      return;
    }
    const p = physicsRef.current;
    const drop = sampleCanyonEnvelope(p.worldScroll);
    const center = samplePisteCenterX(p.worldScroll);
    const side = sampleCanyonSide(p.worldScroll);
    const threeZ = -p.worldScroll;

    canyon.current.visible = drop > 0.12;
    if (drop > 0.12) {
      const x = center + side * (PISTE_HALF_WIDTH + 22);
      const y = sampleDecorHeight(center, p.worldScroll) - 7.5;
      canyon.current.position.set(x, y, threeZ - 18);
      const mat = canyon.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.28 + drop * 0.38;
    }

    const farZ = START_SCROLL + 0.78 * (RUN_FINISH_SCROLL - START_SCROLL);
    far.current.visible = p.worldScroll < farZ - 30;
    const fx = sampleLakeCenterX(farZ);
    far.current.position.set(fx, sampleDecorHeight(fx, farZ) + 4, -farZ);
    const fmat = far.current.material as THREE.MeshBasicMaterial;
    fmat.opacity = 0.22 + drop * 0.2;
  });

  const nearMist = GLACIER_DRESSING ? "#c8dff2" : "#e4d0b4";
  const farMist = GLACIER_DRESSING ? "#b5d4ec" : "#dcc6ae";

  return (
    <group>
      <mesh ref={canyon} rotation={[-Math.PI / 2.15, 0, 0]} visible={false}>
        <planeGeometry args={[54, 70]} />
        <meshBasicMaterial
          color={nearMist}
          transparent
          opacity={0.4}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={far} rotation={[-Math.PI / 2.08, 0, 0]} visible={false}>
        <planeGeometry args={[90, 80]} />
        <meshBasicMaterial
          color={farMist}
          transparent
          opacity={0.28}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
