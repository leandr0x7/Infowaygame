"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { ACTIVE_LIGHTING } from "../lib/postprocess";

/**
 * Cúpula de céu Glacier — azul vivo no zênite, haze claro no horizonte
 * (mood Pure Nature / refs). Só visual; fog continua em DynamicFog.
 */
export function GlacierSky() {
  const L = ACTIVE_LIGHTING;
  const material = useMemo(() => {
    const top = new THREE.Color(L.hemiSky);
    const mid = new THREE.Color(L.clearHex);
    const horizon = new THREE.Color(L.fogRgb.r, L.fogRgb.g, L.fogRgb.b);
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: top },
        uMid: { value: mid },
        uHorizon: { value: horizon },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y * 0.5 + 0.5;
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.45, h));
          col = mix(col, uTop, smoothstep(0.4, 1.0, h));
          // Nuvens finas estilizadas
          float bands = sin(dir.x * 8.0 + dir.z * 3.0) * 0.5 + 0.5;
          bands *= smoothstep(0.35, 0.7, h) * smoothstep(0.95, 0.55, h);
          col = mix(col, vec3(1.0), bands * 0.12);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [L.clearHex, L.fogRgb.b, L.fogRgb.g, L.fogRgb.r, L.hemiSky]);

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[900, 32, 16]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
