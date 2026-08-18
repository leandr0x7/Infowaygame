"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PhysicsRef } from "../useSnowboardPhysics";

const SEGMENTS = 36;

/** Fita translúcida atrás do rider (carve no chão, rastro no ar). Ref 01/02. */
export function CarveTrail({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null!);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(SEGMENTS * 2 * 3);
    const idx: number[] = [];
    for (let i = 0; i < SEGMENTS - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  }, []);

  const history = useRef<{ x: number; y: number; z: number; yaw: number }[]>(
    []
  );

  useFrame(() => {
    if (!mesh.current) return;
    const p = physicsRef.current;
    if (!playing) {
      mesh.current.visible = false;
      history.current = [];
      return;
    }
    const speed01 = Math.min(1, p.speed / 22);
    const carve = Math.abs(p.lean) + p.slip * 0.6 + p.brake * 0.8;
    const show = speed01 > 0.05 || p.airborne || p.brake > 0.18;
    mesh.current.visible = show;
    if (!show) return;

    history.current.push({
      x: p.playerX,
      y: p.playerY + (p.airborne ? 0.35 : 0.08),
      z: -p.worldScroll,
      yaw: p.yaw,
    });
    if (history.current.length > SEGMENTS) history.current.shift();
    while (history.current.length < 2) {
      history.current.unshift({ ...history.current[0]! });
    }

    const pos = mesh.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const halfW = p.airborne ? 0.22 + speed01 * 0.12 : 0.16 + carve * 0.28;
    for (let i = 0; i < SEGMENTS; i++) {
      const src =
        history.current[
          Math.min(
            history.current.length - 1,
            Math.floor((i / (SEGMENTS - 1)) * (history.current.length - 1))
          )
        ]!;
      const nx = Math.cos(src.yaw);
      const nz = Math.sin(src.yaw);
      pos.setXYZ(i * 2, src.x - nx * halfW, src.y, src.z - nz * halfW);
      pos.setXYZ(i * 2 + 1, src.x + nx * halfW, src.y, src.z + nz * halfW);
    }
    pos.needsUpdate = true;
    mesh.current.geometry.computeVertexNormals();
    const mat = mesh.current.material as THREE.MeshBasicMaterial;
    mat.opacity = p.airborne ? 0.22 + speed01 * 0.18 : 0.28 + carve * 0.25;
    mat.color.set(p.airborne ? "#7dd3fc" : "#67e8f9");
  });

  return (
    <mesh ref={mesh} geometry={geo} frustumCulled={false}>
      <meshBasicMaterial
        color="#67e8f9"
        transparent
        opacity={0.35}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
