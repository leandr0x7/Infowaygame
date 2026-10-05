"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { drainBursts } from "../lib/fxBus";
import { softDot } from "../lib/softDot";

const SPARKS = 128;
const SMOKE = 24;
const SPARK_LIFE = 0.7;
const SMOKE_LIFE = 1.1;

/**
 * Faíscas (acerto verde / erro vermelho), fumaça no erro e anel de choque.
 * Tudo pré-alocado; consome a fila de `emitBurst`.
 */
export function PickupFx() {
  const fx = useMemo(() => {
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(SPARKS * 3);
    for (let i = 0; i < SPARKS; i++) sparkPos[i * 3 + 1] = -1e5; // escondida até emitir
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    sparkGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    const smokeGeo = new THREE.BufferGeometry();
    const smokePos = new Float32Array(SMOKE * 3);
    for (let i = 0; i < SMOKE; i++) smokePos[i * 3 + 1] = -1e5;
    smokeGeo.setAttribute("position", new THREE.BufferAttribute(smokePos, 3));
    return {
      sparkGeo,
      smokeGeo,
      sparkVel: new Float32Array(SPARKS * 3),
      sparkLife: new Float32Array(SPARKS),
      smokeVel: new Float32Array(SMOKE * 3),
      smokeLife: new Float32Array(SMOKE),
      sparkNext: 0,
      smokeNext: 0,
      sparkMat: new THREE.PointsMaterial({ size: 0.55, vertexColors: true, map: softDot(), transparent: true, depthWrite: false }),
      smokeMat: new THREE.PointsMaterial({
        size: 1.6,
        map: softDot(),
        color: "#64748b",
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
      ringMat: new THREE.MeshBasicMaterial({
        color: "#ef4444",
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      ringT: 1,
      ringMax: 3,
      green: new THREE.Color("#4ade80"),
      red: new THREE.Color("#f87171"),
    };
  }, []);
  const ring = useRef<THREE.Mesh>(null);

  useEffect(
    () => () => {
      fx.sparkGeo.dispose();
      fx.smokeGeo.dispose();
      fx.sparkMat.dispose();
      fx.smokeMat.dispose();
      fx.ringMat.dispose();
    },
    [fx]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pos = fx.sparkGeo.attributes.position!.array as Float32Array;
    const col = fx.sparkGeo.attributes.color!.array as Float32Array;
    let newColors = false;

    drainBursts(({ x, y, z, good, big }) => {
      const c = good ? fx.green : fx.red;
      const n = big ? 48 : 24;
      for (let k = 0; k < n; k++) {
        const i = fx.sparkNext;
        fx.sparkNext = (fx.sparkNext + 1) % SPARKS;
        const a = Math.random() * Math.PI * 2;
        const r = (good ? 2 + Math.random() * 2.5 : 4 + Math.random() * 3) * (big ? 1.6 : 1);
        pos.set([x, y, z], i * 3);
        fx.sparkVel.set(
          [Math.cos(a) * r, good ? 3 + Math.random() * 4 : 1 + Math.random() * 2, Math.sin(a) * r],
          i * 3
        );
        const l = good ? 0.7 + Math.random() * 0.3 : 1;
        col.set([c.r * l, c.g * l, c.b * l], i * 3);
        fx.sparkLife[i] = SPARK_LIFE;
      }
      newColors = true;
      if (!good) {
        const sp = fx.smokeGeo.attributes.position!.array as Float32Array;
        for (let k = 0; k < 10; k++) {
          const i = fx.smokeNext;
          fx.smokeNext = (fx.smokeNext + 1) % SMOKE;
          sp.set([x + (Math.random() - 0.5), y, z + (Math.random() - 0.5)], i * 3);
          fx.smokeVel.set([(Math.random() - 0.5) * 1.2, 1.2 + Math.random(), (Math.random() - 0.5) * 1.2], i * 3);
          fx.smokeLife[i] = SMOKE_LIFE;
        }
      }
      if (ring.current) {
        ring.current.position.set(x, y - 0.6, z);
        fx.ringMat.color.copy(good ? fx.green : fx.red);
        fx.ringT = 0;
        fx.ringMax = big ? 7 : 3;
      }
    });
    if (newColors) fx.sparkGeo.attributes.color!.needsUpdate = true;

    for (let i = 0; i < SPARKS; i++) {
      if (fx.sparkLife[i]! <= 0) continue;
      fx.sparkLife[i]! -= dt;
      fx.sparkVel[i * 3 + 1]! -= 9 * dt;
      for (let k = 0; k < 3; k++) pos[i * 3 + k]! += fx.sparkVel[i * 3 + k]! * dt;
      if (fx.sparkLife[i]! <= 0) pos[i * 3 + 1] = -1e5;
    }
    fx.sparkGeo.attributes.position!.needsUpdate = true;

    const sp = fx.smokeGeo.attributes.position!.array as Float32Array;
    for (let i = 0; i < SMOKE; i++) {
      if (fx.smokeLife[i]! <= 0) continue;
      fx.smokeLife[i]! -= dt;
      for (let k = 0; k < 3; k++) sp[i * 3 + k]! += fx.smokeVel[i * 3 + k]! * dt;
      if (fx.smokeLife[i]! <= 0) sp[i * 3 + 1] = -1e5;
    }
    fx.smokeGeo.attributes.position!.needsUpdate = true;

    if (ring.current) {
      fx.ringT = Math.min(1, fx.ringT + dt / 0.35);
      ring.current.visible = fx.ringT < 1;
      ring.current.scale.setScalar(0.3 + fx.ringT * fx.ringMax);
      fx.ringMat.opacity = 1 - fx.ringT;
    }
  });

  return (
    <>
      <points geometry={fx.sparkGeo} material={fx.sparkMat} frustumCulled={false} />
      <points geometry={fx.smokeGeo} material={fx.smokeMat} frustumCulled={false} />
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false} material={fx.ringMat}>
        <ringGeometry args={[0.8, 1, 24]} />
      </mesh>
    </>
  );
}
