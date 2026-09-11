"use client";

import { useMemo, useRef, Suspense } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CHUNK_COUNT,
  CHUNK_LENGTH,
  CHUNK_WIDTH,
  DESCENT_ONLY,
  PISTE_HALF_WIDTH,
  RESORT_MAP_GLB,
  RUN_FINISH_SCROLL,
  SCENERY_LIGHT,
  START_SCROLL,
  TRACK_HALF_WIDTH,
  GLACIER_DRESSING,
} from "../constants";
import {
  sampleCrossingGroove,
  sampleDecorHeight,
  sampleHeightMesh,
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
import {
  registerTerrainMesh,
  unregisterTerrainMesh,
} from "../lib/terrainRaycast";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { GlacierDressing } from "./GlacierDressing";
import { LowPolyScenery } from "./LowPolyScenery";
import { ResortMapRoot } from "./ResortMapRoot";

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

  const snow = new THREE.Color("#f5f8fc");
  const ice = new THREE.Color("#b9d0ea");
  const powder = new THREE.Color("#f8fafd");
  const packed = new THREE.Color("#e6eef8");
  const route = new THREE.Color("#d4e4f7");
  const flank = new THREE.Color("#e8eef6");
  const rock = new THREE.Color("#5c564f");
  const cliff = new THREE.Color("#2e2b28");
  const valleyBlue = new THREE.Color("#8eabcf");
  const grooveGhostLite = new THREE.Color("#9aabc0");
  const lavenderLite = new THREE.Color("#c4cce8");
  const tmp = new THREE.Color();

  // Caminho leve (DESCENT_ONLY): 1 height sample + cor barata — sem steep×3 / snowType
  const lite = DESCENT_ONLY;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const threeZ = worldCenterZ + z;
    const hmZ = -threeZ;
    const y = sampleHeightMesh(x, hmZ);
    pos.setY(i, y);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;

    const center = samplePisteCenterX(hmZ);
    const absX = Math.abs(x - center);
    const half = samplePisteHalfAt(hmZ);

    if (lite) {
      // Rota central bem legível + neve nas laterais (menos “vazio cinza”)
      if (absX < half * 0.72) {
        tmp.copy(route).lerp(packed, absX / (half * 0.72 + 0.01));
        tmp.lerp(valleyBlue, 0.18);
        const groom = Math.max(0.4, sampleGroomerEnvelope(hmZ) + 0.55);
        const ribs = 0.5 + 0.5 * Math.sin(x * 5.6 + hmZ * 0.08);
        tmp.lerp(lavenderLite, ribs * 0.07 * groom);
        tmp.lerp(grooveGhostLite, (1 - ribs) * 0.08 * groom);
      } else if (absX < half * 1.15) {
        tmp.copy(packed).lerp(snow, 0.45).lerp(ice, 0.12);
      } else if (absX < TRACK_HALF_WIDTH * 0.95) {
        // Campos de neve entre montanhas (antes parecia flat/vazio)
        tmp.copy(snow).lerp(powder, 0.4).lerp(flank, 0.08);
      } else if (absX < TRACK_HALF_WIDTH * 1.25) {
        tmp.copy(snow).lerp(flank, 0.25).lerp(cliff, 0.12);
      } else {
        const u = Math.min(1, (absX - TRACK_HALF_WIDTH * 1.25) / 40);
        tmp.copy(flank).lerp(rock, 0.35 + u * 0.45);
        tmp.lerp(snow, 0.2 * (1 - u));
      }
      tmp.lerp(snow, Math.max(0, Math.min(0.16, (y + 40) / 260)));
      colors.setXYZ(i, tmp.r, tmp.g, tmp.b);
      continue;
    }

    const steep = sampleSteepnessFast(x, hmZ);
    const st = sampleSnowType(x, hmZ);
    const pipe = sampleHalfpipeEnvelope(hmZ);
    const cliffFace = steep > 30 && absX > half * 1.08;
    const lakeEnv = sampleLakeEnvelope(hmZ);
    const lakeDx = Math.abs(x - sampleLakeCenterX(hmZ));
    const inLake = lakeEnv > 0.22 && lakeDx < 26;
    const iceLane = ice;
    const slush = new THREE.Color("#d0d8e8");
    const pisteFast = new THREE.Color("#f2f6fc");
    const asphalt = new THREE.Color("#5a5e66");
    const asphaltHi = new THREE.Color("#6e737c");
    const grassDirt = new THREE.Color("#6b7a5c");
    const cliffHi = new THREE.Color("#4a453f");
    const lavender = new THREE.Color("#b8bfe0");
    const valleyViolet = new THREE.Color("#a89bc8");
    const grooveGhost = new THREE.Color("#9aabc0");
    const water = new THREE.Color("#14304a");
    const waterHi = new THREE.Color("#1e4a68");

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
      const valleyShade = Math.exp(-(absX * absX) / (half * 3.4) ** 2);
      tmp.lerp(valleyBlue, valleyShade * 0.28);
      tmp.lerp(valleyViolet, valleyShade * 0.16 * (1 - Math.min(1, steep / 40)));
      tmp.lerp(lavender, Math.min(0.42, steep / 55));
      const groom = sampleGroomerEnvelope(hmZ);
      const cord =
        0.5 + 0.5 * Math.sin(x * (2.35 + groom * 2.1) + hmZ * 0.12);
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
    tmp.lerp(snow, Math.max(0, Math.min(1, (y + 8) / 20)) * 0.1);
    colors.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }

  pos.needsUpdate = true;
  colors.needsUpdate = true;
  geo.computeVertexNormals();
  // Bounds manuais (barato) — evita culling com montanha alta
  if (!Number.isFinite(minY)) minY = 0;
  if (!Number.isFinite(maxY)) maxY = 0;
  const midY = (minY + maxY) * 0.5;
  const halfDiag = Math.hypot(CHUNK_WIDTH * 0.5, CHUNK_LENGTH * 0.5);
  const halfH = Math.max(8, (maxY - minY) * 0.5 + 4);
  if (!geo.boundingSphere) geo.boundingSphere = new THREE.Sphere();
  geo.boundingSphere.center.set(0, midY, 0);
  geo.boundingSphere.radius = Math.hypot(halfDiag, halfH) * 1.08;
  geo.boundingBox = null;
}

function makeChunkGeometry(worldCenterZ: number): THREE.BufferGeometry {
  // Equilíbrio: sem buracos, sem hitch (antes 80×40 travava no rebuild)
  const segX = DESCENT_ONLY ? 80 : 96;
  const segZ = DESCENT_ONLY ? 40 : 48;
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
  const worldCenters = useRef<number[]>(
    Array.from({ length: CHUNK_COUNT }, (_, i) => -i * CHUNK_LENGTH)
  );
  const geos = useRef(
    worldCenters.current.map((cz) => makeChunkGeometry(cz))
  );
  const wasPlaying = useRef(false);
  /** Alvos pendentes — no máx. 1 rebuild/frame pra não hitchar */
  const pending = useRef<{ i: number; cz: number }[]>([]);

  useFrame(() => {
    const scroll = physicsRef.current.worldScroll;
    const base = Math.floor(scroll / CHUNK_LENGTH);

    if (playing && !wasPlaying.current) {
      for (let i = 0; i < CHUNK_COUNT; i++) {
        worldCenters.current[i] = Number.NaN;
      }
      pending.current.length = 0;
    }
    wasPlaying.current = playing;

    for (let i = 0; i < CHUNK_COUNT; i++) {
      const mesh = meshes.current[i];
      if (!mesh) continue;

      const seg = base - 1 + i;
      const threeCenter = -seg * CHUNK_LENGTH;
      mesh.position.z = threeCenter;

      if (worldCenters.current[i] === threeCenter) continue;
      // Já na fila?
      if (!pending.current.some((p) => p.i === i)) {
        pending.current.push({ i, cz: threeCenter });
      }
    }

    // 1 chunk por frame (2 no idle / largada se fila grande)
    const budget = pending.current.length > 4 ? 2 : 1;
    for (let n = 0; n < budget && pending.current.length > 0; n++) {
      const job = pending.current.shift()!;
      const geo = geos.current[job.i];
      if (!geo) continue;
      // Alvo ainda válido?
      const seg = base - 1 + job.i;
      const want = -seg * CHUNK_LENGTH;
      if (want !== job.cz) {
        pending.current.push({ i: job.i, cz: want });
        continue;
      }
      fillChunkGeometry(geo, job.cz);
      worldCenters.current[job.i] = job.cz;
    }
  });

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -420, -200]}
        frustumCulled
      >
        <planeGeometry args={[320, 800]} />
        <meshBasicMaterial color="#9eb0c8" side={THREE.DoubleSide} />
      </mesh>
      {geos.current.map((geo, i) => (
        <mesh
          key={i}
          ref={(el) => {
            const prev = meshes.current[i];
            if (prev && prev !== el) unregisterTerrainMesh(prev);
            meshes.current[i] = el;
            if (el) registerTerrainMesh(el);
          }}
          geometry={geo}
          position={[0, 0, worldCenters.current[i]!]}
          frustumCulled
          castShadow={false}
          receiveShadow={false}
        >
          <meshStandardMaterial
            vertexColors
            roughness={DESCENT_ONLY ? 0.82 : 0.92}
            metalness={DESCENT_ONLY ? 0.04 : 0}
            envMapIntensity={DESCENT_ONLY ? 0.38 : 0.22}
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
  if (RESORT_MAP_GLB) {
    return (
      <group>
        <ResortMapRoot />
      </group>
    );
  }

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
      {GLACIER_DRESSING && (
        <Suspense fallback={null}>
          <GlacierDressing physicsRef={physicsRef} playing={playing} />
        </Suspense>
      )}
    </group>
  );
}
