"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PhysicsRef } from "../useSnowboardPhysics";

const SEGMENTS = 40;
const CARVE_ON = 0.36;
const CARVE_OFF = 0.22;

/**
 * Ribbon azul translúcido só em curva fechada (carve), como gelo cortado.
 */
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
  const carving = useRef(false);
  const fade = useRef(0);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const p = physicsRef.current;
    if (!playing) {
      mesh.current.visible = false;
      history.current = [];
      carving.current = false;
      fade.current = 0;
      return;
    }

    const carveAmt =
      Math.abs(p.lean) * 0.85 +
      Math.abs(p.yaw) * 0.7 +
      Math.abs(p.steer) * 0.55 +
      p.brake * 0.35;
    const want =
      !p.airborne &&
      !p.grinding &&
      p.speed > 3.2 &&
      carveAmt > (carving.current ? CARVE_OFF : CARVE_ON);
    carving.current = want;

    const fadeTarget = want ? Math.min(1, 0.35 + carveAmt * 0.7) : 0;
    fade.current += (fadeTarget - fade.current) * Math.min(1, 10 * delta);

    if (want) {
      history.current.push({
        x: p.playerX,
        y: p.playerY + 0.06,
        z: -p.worldScroll,
        yaw: p.yaw,
      });
      if (history.current.length > SEGMENTS) history.current.shift();
    } else if (fade.current < 0.04) {
      history.current = [];
      mesh.current.visible = false;
      return;
    }

    if (history.current.length < 2) {
      mesh.current.visible = false;
      return;
    }

    mesh.current.visible = true;
    const pos = mesh.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const halfW = 0.14 + carveAmt * 0.22;
    const n = history.current.length;
    for (let i = 0; i < SEGMENTS; i++) {
      const src =
        history.current[
          Math.min(n - 1, Math.floor((i / (SEGMENTS - 1)) * (n - 1)))
        ]!;
      const nx = Math.cos(src.yaw);
      const nz = Math.sin(src.yaw);
      const taper = i / (SEGMENTS - 1);
      const w = halfW * (0.25 + taper * 0.75);
      pos.setXYZ(i * 2, src.x - nx * w, src.y, src.z - nz * w);
      pos.setXYZ(i * 2 + 1, src.x + nx * w, src.y, src.z + nz * w);
    }
    pos.needsUpdate = true;
    const mat = mesh.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.18 + fade.current * 0.42;
    mat.color.set("#5ee7f7");
  });

  return (
    <mesh ref={mesh} geometry={geo} frustumCulled={false} visible={false}>
      <meshBasicMaterial
        color="#5ee7f7"
        transparent
        opacity={0.35}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
