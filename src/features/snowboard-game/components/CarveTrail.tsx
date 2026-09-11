"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SNOW_TRAIL_WIDTH_MUL, VFX_TRAIL_SEGMENTS } from "../constants";
import type { PhysicsRef } from "../useSnowboardPhysics";

const SEGMENTS = VFX_TRAIL_SEGMENTS;
/** Histerese: sulco quase contínuo em movimento; some quando para/ar. */
const CARVE_ON = 0.18;
const CARVE_OFF = 0.1;

/**
 * Sulco da prancha no Explorar (Etapa 16/20): ribbon contínuo atrás da board,
 * some com o tempo; largura por snowType (powder fundo, ice fino).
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

  const history = useRef<
    { x: number; y: number; z: number; yaw: number; w: number; age: number }[]
  >([]);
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
      p.brake * 0.35 +
      Math.min(1, Math.abs(p.speed) / 18) * 0.25;

    const want =
      !p.airborne &&
      !p.grinding &&
      Math.abs(p.speed) > 2.4 &&
      carveAmt > (carving.current ? CARVE_OFF : CARVE_ON);
    carving.current = want;

    const powder =
      p.snowType === "powder" || p.snowType === "off" || p.snowType === "slush";
    const widthMul = SNOW_TRAIL_WIDTH_MUL[p.snowType] ?? 1;

    const fadeTarget = want ? Math.min(1, 0.4 + carveAmt * 0.65) : 0;
    fade.current += (fadeTarget - fade.current) * Math.min(1, 8 * delta);

    // Envelhece pontos (some com tempo)
    for (const h of history.current) h.age += delta;
    history.current = history.current.filter((h) => h.age < 4.2);

    if (want) {
      const halfW = (0.12 + carveAmt * 0.28) * widthMul;
      history.current.push({
        x: p.playerX,
        y: p.playerY + 0.04,
        z: -p.worldScroll,
        yaw: p.yaw,
        w: halfW,
        age: 0,
      });
      if (history.current.length > SEGMENTS) history.current.shift();
    } else if (fade.current < 0.03 && history.current.length === 0) {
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
    const n = history.current.length;
    for (let i = 0; i < SEGMENTS; i++) {
      const src =
        history.current[
          Math.min(n - 1, Math.floor((i / (SEGMENTS - 1)) * (n - 1)))
        ]!;
      // Lateral do sulco ⊥ ao yaw da board (eixo “across”)
      const acrossX = Math.cos(src.yaw);
      const acrossZ = -Math.sin(src.yaw);
      const life = Math.max(0.15, 1 - src.age / 4.2);
      const taper = 0.2 + (i / (SEGMENTS - 1)) * 0.8;
      const w = src.w * taper * life;
      pos.setXYZ(i * 2, src.x - acrossX * w, src.y, src.z - acrossZ * w);
      pos.setXYZ(i * 2 + 1, src.x + acrossX * w, src.y, src.z + acrossZ * w);
    }
    pos.needsUpdate = true;
    // LOD: bounding sphere a cada 4 frames basta p/ culling
    if ((history.current.length & 3) === 0) {
      mesh.current.geometry.computeBoundingSphere();
    }

    const mat = mesh.current.material as THREE.MeshBasicMaterial;
    const ageFade =
      history.current.reduce((a, h) => a + Math.max(0, 1 - h.age / 4.2), 0) /
      history.current.length;
    mat.opacity = (0.12 + fade.current * 0.38) * ageFade;
    // Sulco neve escurecida (não gel cyan arcade)
    mat.color.set(powder ? "#6a7f94" : "#5a7088");
  });

  return (
    <mesh ref={mesh} geometry={geo} frustumCulled={false} visible={false} renderOrder={2}>
      <meshBasicMaterial
        color="#5a7088"
        transparent
        opacity={0.32}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
