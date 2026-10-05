"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";

/**
 * Céu procedural (substitui o HDRI de 5 MB):
 * - gradiente zênite → horizonte, com o horizonte na cor da névoa (sem "costura")
 * - halo e disco do sol na MESMA direção da luz direcional
 * - nuvens fbm em camada plana, andando devagar
 * Um shader num domo que segue a câmera; a iluminação ambiente (IBL) é
 * gerada uma única vez a partir do mesmo céu → luz coerente e barata.
 */

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // sempre no fundo
}
`;

const FRAG = /* glsl */ `
uniform vec3 uSun;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGround;
uniform float uTime;
uniform float uClouds;
varying vec3 vDir;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.42));
  col = mix(col, uGround, smoothstep(0.0, -0.2, h));

  float mu = max(dot(d, uSun), 0.0);
  col += vec3(1.0, 0.85, 0.6) * (pow(mu, 6.0) * 0.18 + pow(mu, 80.0) * 0.6);
  col += vec3(1.0, 0.96, 0.88) * smoothstep(0.9993, 0.9997, mu) * 8.0;

  if (h > 0.0 && uClouds > 0.0) {
    vec2 uv = d.xz / (h + 0.09) * 0.5 + vec2(uTime * 0.006, uTime * 0.0025);
    float n = fbm(uv);
    float cov = smoothstep(0.5, 0.8, n) * uClouds * smoothstep(0.0, 0.16, h);
    float lit = fbm(uv * 1.6 + uSun.xz * 0.25 + 3.1);
    vec3 cloud = mix(vec3(0.72, 0.77, 0.86), vec3(1.05), clamp(0.6 + (n - lit) * 1.5 + mu * 0.5, 0.0, 1.0));
    col = mix(col, cloud, cov * 0.9);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const ZENITH = new THREE.Color(0.11, 0.3, 0.72);
const HORIZON = new THREE.Color(0.7, 0.8, 0.92);

function skyMaterial(sunDir: THREE.Vector3) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uSun: { value: sunDir.clone().normalize() },
      uZenith: { value: ZENITH.clone() },
      uHorizon: { value: HORIZON.clone() },
      uGround: { value: HORIZON.clone().multiplyScalar(0.85) },
      uTime: { value: 0 },
      uClouds: { value: 1 },
    },
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
}

/** Domo que acompanha a câmera; horizonte copia a cor da névoa. */
function SkyDome({ sunDir, follow }: { sunDir: THREE.Vector3; follow: boolean }) {
  const mat = useMemo(() => skyMaterial(sunDir), [sunDir]);
  const dome = useRef<THREE.Mesh>(null);
  useFrame(({ camera, scene, clock }) => {
    if (!follow) return;
    dome.current?.position.copy(camera.position);
    mat.uniforms.uTime!.value = clock.elapsedTime;
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      (mat.uniforms.uHorizon!.value as THREE.Color).copy(fog.color);
      (mat.uniforms.uGround!.value as THREE.Color).copy(fog.color).multiplyScalar(0.88);
    }
  });
  return (
    <mesh ref={dome} material={mat} renderOrder={-1000} frustumCulled={false}>
      <sphereGeometry args={[900, 32, 16]} />
    </mesh>
  );
}

export function RealSky({ sunDir }: { sunDir: THREE.Vector3 }) {
  return (
    <>
      <SkyDome sunDir={sunDir} follow />
      <Environment frames={1} resolution={64} environmentIntensity={0.5}>
        <SkyDome sunDir={sunDir} follow={false} />
      </Environment>
    </>
  );
}
