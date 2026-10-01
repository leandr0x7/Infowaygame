"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SNOW_TRAIL_WIDTH_MUL } from "../constants";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Segmentos no anel — ~800 u de marca atrás do rider. */
const MAX_SEG = 1600;
/** Comprimento de cada segmento (u). */
const STEP = 0.5;
/** Meia-largura: carve = linha fina; prancha atravessada = faixa da prancha. */
const HALF_CARVE = 0.11;
const HALF_SKID = 0.85;

/**
 * Marca persistente da prancha na neve (1 draw call).
 * Anel de segmentos independentes (2 triângulos cada): o mais velho é
 * sobrescrito, só o segmento novo sobe pra GPU. Pulo/parada/teleporte
 * quebram a marca. Bordas seguem a encosta pela normal do terreno.
 */
export function CarveTrail({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(MAX_SEG * 6 * 3), 3).setUsage(
        THREE.DynamicDrawUsage
      )
    );
    return g;
  }, []);
  const slot = useRef(0);
  /** Borda esquerda/direita do último ponto gravado (null = marca quebrada). */
  const prev = useRef<Float32Array | null>(null);
  const cur = useMemo(() => new Float32Array(6), []);

  useEffect(() => () => geo.dispose(), [geo]);

  useEffect(() => {
    if (!playing) return;
    (geo.attributes.position!.array as Float32Array).fill(0);
    geo.attributes.position!.needsUpdate = true;
    slot.current = 0;
    prev.current = null;
  }, [playing, geo]);

  useFrame(() => {
    if (!playing) return;
    const p = physicsRef.current;
    const x = p.playerX;
    const z = -p.worldScroll;

    if (p.airborne || p.grinding || Math.abs(p.speed) < 0.6) {
      prev.current = null;
      return;
    }
    const pv = prev.current;
    if (pv) {
      const d = Math.hypot(x - (pv[0]! + pv[3]!) / 2, z - (pv[2]! + pv[5]!) / 2);
      if (d < STEP) return;
      if (d > 6) prev.current = null; // lift / warp: marca nova
    }

    const skid = Math.min(1, Math.max(p.brake * 1.4, p.slip - 0.35));
    const half =
      (HALF_CARVE + (HALF_SKID - HALF_CARVE) * skid) *
      (SNOW_TRAIL_WIDTH_MUL[p.snowType] ?? 1);
    // Largura ⊥ ao nariz da prancha: atravessada deixa faixa larga
    const ax = Math.cos(p.yaw);
    const az = Math.sin(p.yaw);
    const dy = -(p.normalX * ax + p.normalZ * az) / Math.max(0.3, p.normalY);
    const y = p.playerY + 0.03;
    cur.set([
      x - ax * half, y - dy * half, z - az * half,
      x + ax * half, y + dy * half, z + az * half,
    ]);

    if (prev.current) {
      const a = prev.current;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      const o = slot.current * 18;
      // tri 1: aL, aR, bL — tri 2: aR, bR, bL
      arr.set(a.subarray(0, 3), o);
      arr.set(a.subarray(3, 6), o + 3);
      arr.set(cur.subarray(0, 3), o + 6);
      arr.set(a.subarray(3, 6), o + 9);
      arr.set(cur.subarray(3, 6), o + 12);
      arr.set(cur.subarray(0, 3), o + 15);
      pos.clearUpdateRanges();
      pos.addUpdateRange(o, 18);
      pos.needsUpdate = true;
      slot.current = (slot.current + 1) % MAX_SEG;
      a.set(cur);
    } else {
      prev.current = Float32Array.from(cur);
    }
  });

  return (
    <mesh geometry={geo} frustumCulled={false} renderOrder={1}>
      <meshBasicMaterial
        color="#8ea3bb"
        transparent
        opacity={0.55}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
        polygonOffsetUnits={-2}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
