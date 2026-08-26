"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CHUNK_COUNT,
  CHUNK_LENGTH,
  CHUNK_WIDTH,
  DESCENT_ONLY,
  PISTE_HALF_WIDTH,
  RUN_FINISH_SCROLL,
  SCENERY_LIGHT,
  START_SCROLL,
  TRACK_HALF_WIDTH,
} from "../constants";
import {
  sampleCrossingGroove,
  sampleDecorHeight,
  sampleHeightFast,
  sampleHalfpipeEnvelope,
  sampleGroomerEnvelope,
  sampleLakeCenterX,
  sampleLakeEnvelope,
  sampleOpenFaceEnvelope,
  samplePisteCenterX,
  samplePisteHalfAt,
  sampleSnowType,
  sampleSteepnessFast,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { LowPolyScenery } from "./LowPolyScenery";

interface ProceduralSlopeProps {
  physicsRef: PhysicsRef;
  playing: boolean;
}

/** Cores de face de montanha: neve, vale, flanco, pedra. */
function fillChunkGeometry(geo: THREE.BufferGeometry, worldCenterZ: number) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  let colors = geo.attributes.color as THREE.BufferAttribute | undefined;
  if (!colors) {
    geo.setAttribute(
      "color",
      new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3)
    );
    colors = geo.attributes.color as THREE.BufferAttribute;
  }

  const snow = new THREE.Color("#f3f6fb");
  const ice = new THREE.Color("#c5d4e8");
  const iceLane = new THREE.Color("#b8cbe0");
  const powder = new THREE.Color("#f8f9fd");
  const slush = new THREE.Color("#d0d8e8");
  const packed = new THREE.Color("#e8eef6");
  const pisteFast = new THREE.Color("#f2f6fc");
  const asphalt = new THREE.Color("#5a5e66");
  const asphaltHi = new THREE.Color("#6e737c");
  const grassDirt = new THREE.Color("#6b7a5c");
  const flank = new THREE.Color("#d2dcec");
  const rock = new THREE.Color("#5c564f");
  const cliff = new THREE.Color("#2e2b28");
  const cliffHi = new THREE.Color("#4a453f");
  const lavender = new THREE.Color("#b8bfe0");
  const valleyBlue = new THREE.Color("#9eb0d4");
  const valleyViolet = new THREE.Color("#a89bc8");
  const grooveGhost = new THREE.Color("#9aabc0");
  const water = new THREE.Color("#14304a");
  const waterHi = new THREE.Color("#1e4a68");
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const threeZ = worldCenterZ + z;
    const hmZ = -threeZ;
    const y = sampleHeightFast(x, hmZ);
    pos.setY(i, y);

    const center = samplePisteCenterX(hmZ);
    const absX = Math.abs(x - center);
    const steep = sampleSteepnessFast(x, hmZ);
    const st = sampleSnowType(x, hmZ);
    const pipe = sampleHalfpipeEnvelope(hmZ);
    const half = samplePisteHalfAt(hmZ);
    const cliffFace = steep > 30 && absX > half * 1.08;
    const lakeEnv = sampleLakeEnvelope(hmZ);
    const lakeDx = Math.abs(x - sampleLakeCenterX(hmZ));
    const inLake = lakeEnv > 0.22 && lakeDx < 26;

    if (inLake) {
      tmp.copy(water).lerp(waterHi, Math.min(1, lakeDx / 26));
    } else if (cliffFace) {
      tmp.copy(cliff).lerp(cliffHi, Math.min(1, (steep - 30) / 28));
      if (steep < 38) tmp.lerp(flank, 0.22);
      } else if (pipe > 0.2 && absX < PISTE_HALF_WIDTH * 1.3) {
      tmp.copy(iceLane).lerp(snow, 0.22 * (1 - pipe));
    } else if (st === "off") {
      const mottled = (Math.sin(x * 0.31 + hmZ * 0.17) + 1) * 0.5;
      tmp.copy(asphalt).lerp(grassDirt, 0.28 + mottled * 0.35);
      tmp.lerp(asphaltHi, Math.min(0.4, absX / (TRACK_HALF_WIDTH + 8)));
    } else if (st === "piste_fast") {
      tmp.copy(pisteFast).lerp(ice, 0.12);
    } else if (st === "powder") {
      tmp.copy(powder);
    } else if (st === "ice") {
      tmp.copy(ice);
    } else if (st === "slush") {
      tmp.copy(slush).lerp(snow, 0.4);
    } else if (st === "packed" || absX < half * 1.55) {
      tmp.copy(packed).lerp(ice, Math.min(0.35, steep / 80));
    } else if (absX < TRACK_HALF_WIDTH * 0.75) {
      tmp.copy(snow).lerp(flank, 0.12);
    } else {
      const u = Math.min(1, (absX - TRACK_HALF_WIDTH * 0.75) / 28);
      tmp.copy(flank).lerp(rock, u * 0.78);
    }
    if (!cliffFace && !inLake) {
      // Sombra azulada/violeta nos vales (neve GMA)
      const valleyShade = Math.exp(-(absX * absX) / (half * 3.4) ** 2);
      tmp.lerp(valleyBlue, valleyShade * 0.28);
      tmp.lerp(valleyViolet, valleyShade * 0.16 * (1 - Math.min(1, steep / 40)));
      tmp.lerp(lavender, Math.min(0.42, steep / 55));
      const groom = sampleGroomerEnvelope(hmZ);
      const cord =
        0.5 +
        0.5 * Math.sin(x * (2.35 + groom * 2.1) + hmZ * 0.12);
      tmp.lerp(lavender, cord * (0.07 + groom * 0.16));
      if (groom > 0.15 && absX < half * 1.5) {
        const ribs = 0.5 + 0.5 * Math.sin(x * 5.4);
        tmp.lerp(grooveGhost, ribs * groom * 0.28);
        tmp.lerp(snow, (1 - ribs) * groom * 0.12);
      }
      const ghost =
        Math.sin(x * 0.55 + hmZ * 0.31) * Math.sin(x * 1.1 - hmZ * 0.08);
      if (ghost > 0.72 && absX < TRACK_HALF_WIDTH * 0.9) {
        tmp.lerp(grooveGhost, (ghost - 0.72) * 1.4);
      }
      const cross = sampleCrossingGroove(x, hmZ);
      if (cross > 0.12) {
        tmp.lerp(grooveGhost, Math.min(0.72, cross * 0.95));
      }
    }
    const alt = Math.max(0, Math.min(1, (y + 8) / 20));
    tmp.lerp(snow, alt * 0.1);

    colors.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  pos.needsUpdate = true;
  colors.needsUpdate = true;
  geo.computeVertexNormals();
  // Obrigatório após deslocar Y: senão o frustum culling usa o bounds
  // do plano flat e os chunks somem (buracos / “através do gelo”).
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

function makeChunkGeometry(worldCenterZ: number): THREE.BufferGeometry {
  // Malha densa o bastante pra face íngreme (sem buracos entre triângulos)
  const segX = DESCENT_ONLY ? 80 : 112;
  const segZ = DESCENT_ONLY ? 40 : 56;
  const geo = new THREE.PlaneGeometry(CHUNK_WIDTH, CHUNK_LENGTH, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  fillChunkGeometry(geo, worldCenterZ);
  return geo;
}

/** Estacas discretas de gelo — sem vermelho/azul das refs de pista FIS. */
function ValleyMarkers({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const left = useRef<THREE.Group>(null!);
  const right = useRef<THREE.Group>(null!);
  const poles = useMemo(
    () => Array.from({ length: 10 }, (_, i) => -i * 32 - 10),
    []
  );

  useFrame(() => {
    if (!playing) return;
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;
    const cycle = 10 * 32;
    const place = (group: THREE.Group | null, side: -1 | 1) => {
      if (!group) return;
      group.children.forEach((child, i) => {
        let threeZ = poles[i]!;
        while (threeZ > playerZ + 50) threeZ -= cycle;
        while (threeZ < playerZ - cycle + 50) threeZ += cycle;
        const hmZ = -threeZ;
        if (sampleOpenFaceEnvelope(hmZ) > 0.28) {
          child.visible = false;
          return;
        }
        child.visible = true;
        const center = samplePisteCenterX(hmZ);
        const x = center + side * (samplePisteHalfAt(hmZ) + 0.4);
        const y = sampleDecorHeight(x, hmZ) + 0.55;
        child.position.set(x, y, threeZ);
      });
    };
    place(left.current, -1);
    place(right.current, 1);
  });

  return (
    <>
      <group ref={left}>
        {poles.map((_, i) => (
          <mesh key={`L${i}`}>
            <cylinderGeometry args={[0.06, 0.08, 1.0, 6]} />
            <meshStandardMaterial color="#e8f1f8" roughness={0.85} flatShading />
          </mesh>
        ))}
      </group>
      <group ref={right}>
        {poles.map((_, i) => (
          <mesh key={`R${i}`}>
            <cylinderGeometry args={[0.06, 0.08, 1.0, 6]} />
            <meshStandardMaterial color="#d2e4f2" roughness={0.85} flatShading />
          </mesh>
        ))}
      </group>
    </>
  );
}

function SlopeChunks({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  // Centros em −Z (à frente do jogador)
  const worldCenters = useRef<number[]>(
    Array.from({ length: CHUNK_COUNT }, (_, i) => -i * CHUNK_LENGTH)
  );
  const geos = useRef(
    worldCenters.current.map((cz) => makeChunkGeometry(cz))
  );
  const wasPlaying = useRef(false);

  useFrame(() => {
    // Terreno sempre sob a largada / rider (idle incluído)
    const scroll = physicsRef.current.worldScroll;
    const base = Math.floor(scroll / CHUNK_LENGTH);

    if (playing && !wasPlaying.current) {
      for (let i = 0; i < CHUNK_COUNT; i++) {
        worldCenters.current[i] = Number.NaN;
      }
    }
    wasPlaying.current = playing;

    // Também um chunk atrás (i=0 relativo a base-1) pra câmera atrás não ver buraco
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const mesh = meshes.current[i];
      const geo = geos.current[i];
      if (!mesh || !geo) continue;

      const seg = base - 1 + i;
      const threeCenter = -seg * CHUNK_LENGTH;
      if (worldCenters.current[i] !== threeCenter) {
        worldCenters.current[i] = threeCenter;
        fillChunkGeometry(geo, threeCenter);
      }
      mesh.position.z = threeCenter;
    }
  });

  return (
    <>
      {/* Fundo bem abaixo da montanha — não atravessa a neve */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -420, -200]}
        receiveShadow
      >
        <planeGeometry args={[420, 900]} />
        <meshStandardMaterial
          color="#9eb0c8"
          roughness={1}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {geos.current.map((geo, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          geometry={geo}
          position={[0, 0, worldCenters.current[i]!]}
          frustumCulled
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            vertexColors
            roughness={0.92}
            metalness={0}
            envMapIntensity={0.28}
            side={THREE.DoubleSide}
            depthWrite
            transparent={false}
          />
        </mesh>
      ))}
    </>
  );
}

/** Fitas de sulco na face aberta — cruzam a pista (só visual). */
function FaceGrooves() {
  const geos = useMemo(() => {
    const span = RUN_FINISH_SCROLL - START_SCROLL;
    return Array.from({ length: 5 }, (_, k) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 36; i++) {
        const t = 0.09 + (0.22 * i) / 36;
        const worldZ = START_SCROLL + t * span;
        const center = samplePisteCenterX(worldZ);
        const path =
          Math.sin(worldZ * 0.078 + k * 1.61) * (6.5 + k * 2.8) +
          Math.sin(worldZ * 0.033 + k * 0.9) * 3.4;
        const x = center + path;
        pts.push(new THREE.Vector3(x, sampleDecorHeight(x, worldZ) + 0.04, -worldZ));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 48, 0.11, 4, false);
    });
  }, []);

  return (
    <group>
      {geos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            color={i % 2 === 0 ? "#7d90a6" : "#9eafc0"}
            roughness={1}
            transparent
            opacity={0.55}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function ProceduralSlope({ physicsRef, playing }: ProceduralSlopeProps) {
  return (
    <group>
      <SlopeChunks physicsRef={physicsRef} playing={playing} />
      {!DESCENT_ONLY && !SCENERY_LIGHT && <FaceGrooves />}
      {!DESCENT_ONLY && (
        <ValleyMarkers physicsRef={physicsRef} playing={playing} />
      )}
      {!DESCENT_ONLY && (
        <LowPolyScenery physicsRef={physicsRef} playing={playing} />
      )}
    </group>
  );
}
