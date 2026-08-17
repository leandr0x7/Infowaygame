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
import { ENVIRONMENT, ENVIRONMENT_BY_ID } from "../config/assets";
import {
  sampleDecorHeight,
  sampleHeightFast,
  sampleHalfpipeEnvelope,
  samplePisteCenterX,
  sampleSnowType,
  sampleSteepnessFast,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { GlbModel } from "./GlbModel";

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
  const valley = new THREE.Color("#e8eef5");
  const flank = new THREE.Color("#c5d0dc");
  const rock = new THREE.Color("#8b959f");
  const ice = new THREE.Color("#b8d4f0");
  const powder = new THREE.Color("#ffffff");
  const slush = new THREE.Color("#c5cdd6");
  const packed = new THREE.Color("#e8eef5");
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
      tmp.copy(ice).lerp(snow, 0.15 * (1 - pipe));
    } else if (steep > 38) {
      tmp.copy(rock).lerp(flank, 0.35);
    } else if (st === "powder") {
      tmp.copy(powder).lerp(snow, 0.2);
    } else if (st === "ice") {
      tmp.copy(ice);
    } else if (st === "slush") {
      tmp.copy(slush);
    } else if (absX < PISTE_HALF_WIDTH * 1.2) {
      tmp.copy(packed).lerp(ice, Math.min(1, steep / 50));
    } else if (absX < TRACK_HALF_WIDTH * 0.55) {
      tmp.copy(snow).lerp(flank, 0.25);
    } else {
      const u = Math.min(1, (absX - TRACK_HALF_WIDTH * 0.55) / 20);
      tmp.copy(flank).lerp(rock, u * 0.7);
    }
    const alt = Math.max(0, Math.min(1, (y + 8) / 20));
    tmp.lerp(snow, alt * 0.15);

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

interface DecorSlot {
  assetId: string;
  side: -1 | 1;
  worldZ0: number;
  /** Distância do vale (montanha aberta) */
  edge: number;
  rotY: number;
  group: THREE.Group | null;
  lockedY: number;
}

const DECOR_COUNT = 14;
const DECOR_SPACING = 24;
const TREE_IDS = ENVIRONMENT.filter(
  (e) =>
    e.path.includes("/trees/") ||
    e.id.includes("rock") ||
    e.id.includes("bush")
).map((e) => e.id);

function MountainDecor({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const slots = useMemo(() => {
    const list: DecorSlot[] = [];
    const ids = TREE_IDS.length ? TREE_IDS : ["pine-tree-chris"];
    for (let i = 0; i < DECOR_COUNT; i++) {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      // Espalha nos flancos — longe do vale para sensação de montanha aberta
      const edge =
        PISTE_HALF_WIDTH + 8 + (i % 7) * 3.8 + (i % 3) * 1.2;
      list.push({
        assetId: ids[i % ids.length]!,
        side,
        worldZ0: -i * DECOR_SPACING - 12,
        edge,
        rotY: (i * 0.9) % (Math.PI * 2),
        group: null,
        lockedY: 0,
      });
    }
    return list;
  }, []);

  useFrame(() => {
    if (!playing) return;
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;
    const cycle = DECOR_COUNT * DECOR_SPACING;

    for (const slot of slots) {
      const g = slot.group;
      if (!g) continue;

      let threeZ = slot.worldZ0;
      let wrapped = false;
      while (threeZ > playerZ + 28) {
        threeZ -= cycle;
        wrapped = true;
      }
      while (threeZ < playerZ - cycle + 28) {
        threeZ += cycle;
        wrapped = true;
      }

      const hmZ = -threeZ;
      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * slot.edge;
      const yTarget = sampleDecorHeight(x, hmZ);

      if (wrapped || slot.lockedY === 0) slot.lockedY = yTarget;
      else slot.lockedY += (yTarget - slot.lockedY) * 0.12;

      g.position.set(x, slot.lockedY, threeZ);
      g.visible = threeZ < playerZ + 30 && threeZ > playerZ - 110;
    }
  });

  return (
    <group>
      {slots.map((slot, i) => {
        const asset = ENVIRONMENT_BY_ID[slot.assetId];
        if (!asset) return null;
        return (
          <group
            key={i}
            ref={(el) => {
              slot.group = el;
            }}
            rotation={[0, slot.rotY, 0]}
          >
            <GlbModel
              path={asset.path}
              transform={asset.transform}
              castShadow={false}
              receiveShadow={false}
            />
          </group>
        );
      })}
    </group>
  );
}

/** Postes só marcam a linha sugerida (opcional) — montanha continua aberta. */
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
            <meshStandardMaterial
              color="#ef4444"
              emissive="#7f1d1d"
              emissiveIntensity={0.2}
            />
          </mesh>
        ))}
      </group>
      <group ref={right}>
        {poles.map((_, i) => (
          <mesh key={`R${i}`}>
            <cylinderGeometry args={[0.06, 0.08, 1.0, 6]} />
            <meshStandardMaterial
              color="#3b82f6"
              emissive="#1e3a8a"
              emissiveIntensity={0.2}
            />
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
        <meshStandardMaterial color="#dce4ec" roughness={1} metalness={0} />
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
            roughness={0.9}
            metalness={0}
            flatShading={false}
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
      <MountainDecor physicsRef={physicsRef} playing={playing} />
    </group>
  );
}
