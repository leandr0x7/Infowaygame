"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PhysicsRef } from "../useSnowboardPhysics";
import {
  SNOW_TRAIL_WIDTH_MUL,
  SNOW_WAKE_DEPTH_MUL,
  VFX_WAKE_SEGMENTS,
  VFX_WAKE_UPDATE_EVERY,
} from "../constants";

const SEG = VFX_WAKE_SEGMENTS;
const LIFE = 2.8;

type WakePt = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  age: number;
  width: number;
  sink: number;
};

/**
 * Etapa 18 — wake local: sulco vivo sob e logo atrás da prancha.
 * O chão “cede” (canal) e abre bermas; some com o tempo (não world-paint).
 */
export function SnowWake({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const canalRef = useRef<THREE.Mesh>(null!);
  const bermLRef = useRef<THREE.Mesh>(null!);
  const bermRRef = useRef<THREE.Mesh>(null!);
  const ribbonRef = useRef<THREE.Mesh>(null!);
  const history = useRef<WakePt[]>([]);
  const acc = useRef(0);
  const frame = useRef(0);

  const ribbonGeo = useMemo(() => {
    // 3 verts across × SEG along: L / center / R
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(SEG * 3 * 3);
    const idx: number[] = [];
    for (let i = 0; i < SEG - 1; i++) {
      const a = i * 3;
      // L-C-C'-L' and C-R-R'-C'
      idx.push(a, a + 1, a + 4, a, a + 4, a + 3);
      idx.push(a + 1, a + 2, a + 5, a + 1, a + 5, a + 4);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = physicsRef.current;

    if (!playing || !canalRef.current) {
      if (canalRef.current) canalRef.current.visible = false;
      if (bermLRef.current) bermLRef.current.visible = false;
      if (bermRRef.current) bermRRef.current.visible = false;
      if (ribbonRef.current) ribbonRef.current.visible = false;
      history.current = [];
      return;
    }

    const active =
      !p.airborne && !p.grinding && Math.abs(p.speed) > 1.2;

    const powder =
      p.snowType === "powder" ||
      p.snowType === "off" ||
      p.snowType === "slush";
    const icy =
      p.snowType === "ice" || p.snowType === "piste_fast";

    const carve =
      Math.abs(p.lean) * 0.9 +
      Math.abs(p.yawVel) * 0.2 +
      Math.abs(p.steer) * 0.4 +
      p.brake * 0.5;

    const trailMul = SNOW_TRAIL_WIDTH_MUL[p.snowType] ?? 1;
    const depthMul = SNOW_WAKE_DEPTH_MUL[p.snowType] ?? 1;
    const baseW =
      (0.28 + carve * 0.22 + Math.min(0.2, Math.abs(p.speed) / 40)) * trailMul;
    const sink =
      (0.04 + carve * 0.035 + Math.min(0.04, Math.abs(p.speed) / 80)) * depthMul;
    const bermH = sink * (powder ? 1.1 : icy ? 0.7 : 0.85);

    // —— Patch vivo sob a board ——
    if (active) {
      const y = p.playerY - 0.02;
      const z = -p.worldScroll;
      const acrossX = Math.cos(p.yaw);
      const acrossZ = -Math.sin(p.yaw);
      const half = baseW * 0.55;

      canalRef.current.visible = true;
      canalRef.current.position.set(p.playerX, y - sink * 0.55, z);
      canalRef.current.rotation.set(0, p.yaw, 0);
      canalRef.current.scale.set(0.55 + carve * 0.35, 1, 1.15 + carve * 0.2);
      const cMat = canalRef.current.material as THREE.MeshStandardMaterial;
      cMat.opacity = 0.35 + carve * 0.25 + (powder ? 0.12 : 0);

      if (bermLRef.current && bermRRef.current) {
        bermLRef.current.visible = true;
        bermRRef.current.visible = true;
        bermLRef.current.position.set(
          p.playerX - acrossX * half,
          y + bermH * 0.35,
          z - acrossZ * half * 0.05
        );
        bermRRef.current.position.set(
          p.playerX + acrossX * half,
          y + bermH * 0.35,
          z + acrossZ * half * 0.05
        );
        bermLRef.current.rotation.set(0.12, p.yaw, 0.08);
        bermRRef.current.rotation.set(-0.12, p.yaw, -0.08);
        bermLRef.current.scale.set(0.7 + carve * 0.4, 1, 1.05);
        bermRRef.current.scale.set(0.7 + carve * 0.4, 1, 1.05);
        const o = 0.4 + carve * 0.25;
        (bermLRef.current.material as THREE.MeshStandardMaterial).opacity = o;
        (bermRRef.current.material as THREE.MeshStandardMaterial).opacity = o;
      }

      // Amostra o rastro atrás
      acc.current += Math.abs(p.speed) * dt;
      if (acc.current > 0.55) {
        acc.current = 0;
        history.current.push({
          x: p.playerX,
          y: p.playerY - 0.015,
          z: -p.worldScroll,
          yaw: p.yaw,
          age: 0,
          width: baseW,
          sink,
        });
        if (history.current.length > SEG) history.current.shift();
      }
    } else {
      canalRef.current.visible = false;
      if (bermLRef.current) bermLRef.current.visible = false;
      if (bermRRef.current) bermRRef.current.visible = false;
    }

    for (const h of history.current) h.age += dt;
    history.current = history.current.filter((h) => h.age < LIFE);

    // —— Ribbon atrás (cede e some) ——
    if (!ribbonRef.current) return;
    if (history.current.length < 2) {
      ribbonRef.current.visible = false;
      return;
    }

    ribbonRef.current.visible = true;
    frame.current += 1;
    if (frame.current % VFX_WAKE_UPDATE_EVERY !== 0) {
      const rMatSkip = ribbonRef.current.material as THREE.MeshStandardMaterial;
      const ageAvgSkip =
        history.current.reduce((a, h) => a + Math.max(0, 1 - h.age / LIFE), 0) /
        history.current.length;
      rMatSkip.opacity = (0.22 + (powder ? 0.14 : 0.06)) * ageAvgSkip;
      return;
    }

    const pos = ribbonRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const n = history.current.length;
    for (let i = 0; i < SEG; i++) {
      const src =
        history.current[
          Math.min(n - 1, Math.floor((i / (SEG - 1)) * (n - 1)))
        ]!;
      const life = Math.max(0, 1 - src.age / LIFE);
      const acrossX = Math.cos(src.yaw);
      const acrossZ = -Math.sin(src.yaw);
      const w = src.width * (0.35 + life * 0.65);
      const s = src.sink * life;
      const yC = src.y - s;
      const yB = src.y + s * 0.55;
      pos.setXYZ(i * 3, src.x - acrossX * w, yB, src.z - acrossZ * w);
      pos.setXYZ(i * 3 + 1, src.x, yC, src.z);
      pos.setXYZ(i * 3 + 2, src.x + acrossX * w, yB, src.z + acrossZ * w);
    }
    pos.needsUpdate = true;
    // flatShading: sem computeVertexNormals todo frame (Etapa 22)
    const rMat = ribbonRef.current.material as THREE.MeshStandardMaterial;
    const ageAvg =
      history.current.reduce((a, h) => a + Math.max(0, 1 - h.age / LIFE), 0) /
      history.current.length;
    rMat.opacity = (0.22 + (powder ? 0.14 : 0.06)) * ageAvg;
  });

  return (
    <group>
      {/* Pressão sob a board — canal */}
      <mesh ref={canalRef} visible={false} renderOrder={1} frustumCulled={false}>
        <boxGeometry args={[0.42, 0.05, 1.15]} />
        <meshStandardMaterial
          color="#4d6278"
          roughness={0.98}
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={bermLRef} visible={false} renderOrder={1} frustumCulled={false}>
        <boxGeometry args={[0.12, 0.06, 1.05]} />
        <meshStandardMaterial
          color="#eaf3fa"
          roughness={0.95}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={bermRRef} visible={false} renderOrder={1} frustumCulled={false}>
        <boxGeometry args={[0.12, 0.06, 1.05]} />
        <meshStandardMaterial
          color="#eaf3fa"
          roughness={0.95}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </mesh>
      {/* Faixa viva atrás */}
      <mesh
        ref={ribbonRef}
        geometry={ribbonGeo}
        visible={false}
        renderOrder={0}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#6a8096"
          roughness={0.97}
          transparent
          opacity={0.35}
          depthWrite={false}
          side={THREE.DoubleSide}
          flatShading
        />
      </mesh>
    </group>
  );
}
