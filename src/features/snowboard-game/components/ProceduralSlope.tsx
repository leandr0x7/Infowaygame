"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CHUNK_COUNT,
  CHUNK_LENGTH,
  CHUNK_WIDTH,
  PISTE_HALF_WIDTH,
  TRACK_HALF_WIDTH,
} from "../constants";
import {
  sampleDecorHeight,
  sampleHeightFast,
  sampleHalfpipeEnvelope,
  samplePisteCenterX,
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

  const snow = new THREE.Color("#f8fcff");
  const ice = new THREE.Color("#c4e0f4");
  const iceLane = new THREE.Color("#b6d6f0");
  const powder = new THREE.Color("#ffffff");
  const slush = new THREE.Color("#d8e4ee");
  const packed = new THREE.Color("#eef7fd");
  const flank = new THREE.Color("#dceaf4");
  const farFlank = new THREE.Color("#c8d8e8");
  const rock = new THREE.Color("#b8c4d0");
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // threeZ no mundo; heightmap usa distância downhill = −threeZ
    const threeZ = worldCenterZ + z;
    const hmZ = -threeZ;
    const y = sampleHeightFast(x, hmZ);
    pos.setY(i, y);

    const center = samplePisteCenterX(hmZ);
    const absX = Math.abs(x - center);
    const steep = sampleSteepnessFast(x, hmZ);
    const st = sampleSnowType(x, hmZ);
    const pipe = sampleHalfpipeEnvelope(hmZ);

    if (pipe > 0.2 && absX < PISTE_HALF_WIDTH * 1.3) {
      tmp.copy(iceLane).lerp(snow, 0.22 * (1 - pipe));
    } else if (steep > 48) {
      tmp.copy(rock).lerp(flank, 0.5);
    } else if (st === "powder") {
      tmp.copy(powder);
    } else if (st === "ice") {
      tmp.copy(ice);
    } else if (st === "slush") {
      tmp.copy(slush).lerp(snow, 0.4);
    } else if (absX < PISTE_HALF_WIDTH * 1.2) {
      tmp.copy(packed).lerp(ice, Math.min(0.5, steep / 70));
    } else if (absX < TRACK_HALF_WIDTH * 0.7) {
      tmp.copy(snow).lerp(flank, 0.1);
    } else {
      const u = Math.min(1, (absX - TRACK_HALF_WIDTH * 0.7) / 24);
      tmp.copy(flank).lerp(farFlank, u);
    }
    const alt = Math.max(0, Math.min(1, (y + 8) / 20));
    tmp.lerp(snow, alt * 0.22);

    colors.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  pos.needsUpdate = true;
  colors.needsUpdate = true;
  geo.computeVertexNormals();
}

function makeChunkGeometry(worldCenterZ: number): THREE.BufferGeometry {
  const segX = 40;
  const segZ = 20;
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
        while (threeZ > playerZ + 22) threeZ -= cycle;
        while (threeZ < playerZ - cycle + 22) threeZ += cycle;
        const hmZ = -threeZ;
        const center = samplePisteCenterX(hmZ);
        const x = center + side * (PISTE_HALF_WIDTH + 0.4);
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

    for (let i = 0; i < CHUNK_COUNT; i++) {
      const mesh = meshes.current[i];
      const geo = geos.current[i];
      if (!mesh || !geo) continue;

      // Segmentos à frente + um sob os pés (descida −Z)
      const seg = base + i;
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
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -14, -60]}
        receiveShadow
      >
        <planeGeometry args={[160, 400]} />
        <meshStandardMaterial color="#d8e8f4" roughness={1} metalness={0} />
      </mesh>
      {geos.current.map((geo, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          geometry={geo}
          position={[0, 0, worldCenters.current[i]!]}
        >
          <meshStandardMaterial
            vertexColors
            roughness={0.92}
            metalness={0}
            flatShading
          />
        </mesh>
      ))}
    </>
  );
}

export function ProceduralSlope({ physicsRef, playing }: ProceduralSlopeProps) {
  return (
    <group>
      <SlopeChunks physicsRef={physicsRef} playing={playing} />
      <ValleyMarkers physicsRef={physicsRef} playing={playing} />
      <LowPolyScenery physicsRef={physicsRef} playing={playing} />
    </group>
  );
}
