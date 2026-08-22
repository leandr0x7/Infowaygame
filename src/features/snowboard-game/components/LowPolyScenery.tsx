"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PISTE_HALF_WIDTH, RUN_FINISH_SCROLL, SCENERY_LIGHT, START_SCROLL } from "../constants";
import {
  sampleBiome,
  sampleCanyonEnvelope,
  sampleCanyonSide,
  sampleDecorHeight,
  sampleGroomerEnvelope,
  sampleLakeCenterX,
  sampleLakeEnvelope,
  sampleLakeSide,
  sampleOpenFaceEnvelope,
  samplePisteCenterX,
  samplePisteHalfAt,
  sampleRollingHillsEnvelope,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { useCastShadows } from "../useShadowQuality";
import { GlbModel } from "./GlbModel";
import {
  KENNEY_BUILDINGS,
  KENNEY_CARS,
  KENNEY_PROPS,
  KENNEY_TREES,
} from "../config/kenney";

const NEEDLE = "#2f7a45";
const NEEDLE_DARK = "#245c36";
const SNOW = "#f7fbff";
const TRUNK = "#5a3d2b";
const ROCK = "#4a453f";
const ROCK_DARK = "#2c2926";
const ROCK_SNOW = "#eef3f8";
const STEEL = "#4b5563";
const ORANGE = "#d97706";
const ORANGE_DK = "#9a3412";
const CABLE = "#374151";
const CABIN = "#7ec8c3";
const STATION_BLUE = "#3a7fc4";
const STATION_YELLOW = "#eab308";
const CHALET = "#2a2118";
const CHALET_DK = "#1a1512";
const WATER = "#152033";

/** Pinheiro das refs: cones verdes empilhados + capô de neve. */
export function LowPolyPine({
  scale = 1,
  seed = 0,
  castShadow = false,
}: {
  scale?: number;
  seed?: number;
  castShadow?: boolean;
}) {
  const layers = 3 + (seed % 2);
  const dark = seed % 3 === 0;

  return (
    <group scale={scale}>
      <mesh position={[0, 0.38, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.11, 0.16, 0.76, 5]} />
        <meshStandardMaterial color={TRUNK} roughness={0.95} flatShading />
      </mesh>
      {Array.from({ length: layers }, (_, i) => {
        const y = 0.72 + i * 0.58;
        const r = 1.15 - i * 0.24;
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh castShadow={castShadow}>
              <coneGeometry args={[r, 0.92, 6]} />
              <meshStandardMaterial
                color={dark ? NEEDLE_DARK : NEEDLE}
                roughness={0.82}
                flatShading
              />
            </mesh>
            <mesh position={[0, 0.38, 0]} castShadow={castShadow}>
              <coneGeometry args={[r * 0.88, 0.42, 6]} />
              <meshStandardMaterial color={SNOW} roughness={0.92} flatShading />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function JaggedCliff({
  scale = 1,
  seed = 0,
  castShadow = false,
}: {
  scale?: number;
  seed?: number;
  castShadow?: boolean;
}) {
  const tilt = ((seed % 5) - 2) * 0.08;
  return (
    <group scale={scale} rotation={[tilt, seed * 0.4, -tilt]}>
      <mesh position={[0, 2.1, 0]} castShadow={castShadow}>
        <dodecahedronGeometry args={[1.35, 0]} />
        <meshStandardMaterial color={ROCK_DARK} roughness={0.96} flatShading />
      </mesh>
      <mesh position={[0.55, 3.4, -0.2]} scale={[1.1, 1.8, 0.85]} castShadow={castShadow}>
        <octahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color={ROCK} roughness={0.94} flatShading />
      </mesh>
      <mesh position={[-0.4, 4.1, 0.15]} scale={[0.7, 1.2, 0.55]} castShadow={castShadow}>
        <dodecahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color={ROCK_DARK} roughness={0.97} flatShading />
      </mesh>
    </group>
  );
}

function OrangeBridge({ span = 26, castShadow = false }: { span?: number; castShadow?: boolean }) {
  const y = 6.8;
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * span * 0.46, y * 0.52, 0]}
          castShadow={castShadow}
        >
          <boxGeometry args={[0.42, y * 1.05, 0.42]} />
          <meshStandardMaterial
            color={ORANGE}
            roughness={0.5}
            metalness={0.35}
            flatShading
          />
        </mesh>
      ))}
      <mesh position={[0, y, 0]} castShadow={castShadow}>
        <boxGeometry args={[span, 0.14, 1.15]} />
        <meshStandardMaterial
          color={ORANGE_DK}
          roughness={0.55}
          metalness={0.28}
          flatShading
        />
      </mesh>
      <mesh position={[0, y + 2.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, span * 0.98, 6]} />
        <meshStandardMaterial color="#1c1917" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, y + 1.15, 0.42]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, span * 0.92, 5]} />
        <meshStandardMaterial color="#292524" roughness={0.5} />
      </mesh>
    </group>
  );
}

function RidgeShrub({ seed = 0 }: { seed?: number }) {
  const lean = ((seed % 5) - 2) * 0.12;
  return (
    <group rotation={[0, 0, lean]}>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.03, 0.05, 1.7, 4]} />
        <meshStandardMaterial color="#3f2e22" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0.12, 1.35, 0]} rotation={[0, 0, 0.6]}>
        <cylinderGeometry args={[0.02, 0.03, 0.7, 3]} />
        <meshStandardMaterial color="#4a3728" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[-0.1, 1.15, 0.05]} rotation={[0.2, 0, -0.5]}>
        <cylinderGeometry args={[0.018, 0.028, 0.55, 3]} />
        <meshStandardMaterial color="#3f2e22" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function FaceFlag({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 2.4, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0.28, 2.05, 0]} rotation={[0, 0, -0.55]}>
        <planeGeometry args={[0.72, 0.48]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
    </group>
  );
}

function RidgeFlag() {
  return (
    <group>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 2.3, 5]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0.22, 1.95, 0]} rotation={[0, 0, -Math.PI / 2.4]}>
        <coneGeometry args={[0.34, 0.62, 3]} />
        <meshStandardMaterial color="#22c55e" roughness={0.55} flatShading />
      </mesh>
    </group>
  );
}

function LowPolyRock({
  scale = 1,
  castShadow = false,
}: {
  scale?: number;
  castShadow?: boolean;
}) {
  return (
    <group scale={scale}>
      <mesh castShadow={castShadow}>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={ROCK} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, 0.28, 0.08]} scale={[0.7, 0.22, 0.7]} castShadow={castShadow}>
        <dodecahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial color={ROCK_SNOW} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function TPylon({ x, castShadow }: { x: number; castShadow: boolean }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 6.2, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.22, 0.34, 12.4, 5]} />
        <meshStandardMaterial color={STEEL} roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 12.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow={castShadow}>
        <boxGeometry args={[4.4, 0.2, 0.2]} />
        <meshStandardMaterial color={STEEL} roughness={0.65} flatShading />
      </mesh>
    </group>
  );
}

function ChairliftCabin({ x, color = CABIN }: { x: number; color?: string }) {
  return (
    <group position={[x, 14.15, 0]}>
      <mesh>
        <boxGeometry args={[0.78, 0.58, 0.9]} />
        <meshStandardMaterial color={color} roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0.08, 0.42]}>
        <boxGeometry args={[0.62, 0.28, 0.04]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.3} transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.08, 0.55, 0.08]} />
        <meshStandardMaterial color={STEEL} flatShading />
      </mesh>
    </group>
  );
}

function LiftStation({ side, castShadow }: { side: -1 | 1; castShadow: boolean }) {
  return (
    <group position={[side * (PISTE_HALF_WIDTH + 11), 0, 2]}>
      <mesh position={[0, 1.65, 0]} castShadow={castShadow}>
        <boxGeometry args={[5.4, 3.3, 4.6]} />
        <meshStandardMaterial color={STATION_BLUE} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 0.45, 2.38]} castShadow={castShadow}>
        <boxGeometry args={[5.6, 0.55, 0.2]} />
        <meshStandardMaterial color={STATION_YELLOW} roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, 3.45, 0]} rotation={[0, 0, side * 0.08]} castShadow={castShadow}>
        <boxGeometry args={[5.9, 0.32, 5.1]} />
        <meshStandardMaterial color={SNOW} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[side * -1.6, 7.4, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.16, 0.2, 8.2, 5]} />
        <meshStandardMaterial color={STEEL} roughness={0.7} flatShading />
      </mesh>
    </group>
  );
}

function AlpineChalet({
  scale = 1,
  yaw = 0,
  castShadow = false,
}: {
  scale?: number;
  yaw?: number;
  castShadow?: boolean;
}) {
  return (
    <group scale={scale} rotation={[0, yaw, 0]}>
      <mesh position={[0, 1.55, 0]} castShadow={castShadow}>
        <boxGeometry args={[4.4, 3.1, 3.6]} />
        <meshStandardMaterial color={CHALET} roughness={0.92} flatShading />
      </mesh>
      <mesh position={[0, 3.55, 0]} rotation={[0, 0, 0]} castShadow={castShadow}>
        <coneGeometry args={[3.35, 2.2, 4]} />
        <meshStandardMaterial color={CHALET_DK} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 4.15, 0]}>
        <coneGeometry args={[3.05, 1.15, 4]} />
        <meshStandardMaterial color={SNOW} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[1.15, 1.35, 1.82]}>
        <boxGeometry args={[0.7, 0.9, 0.08]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
    </group>
  );
}

function ShoreHut({
  color,
  scale = 1,
  yaw = 0,
}: {
  color: string;
  scale?: number;
  yaw?: number;
}) {
  return (
    <group scale={scale} rotation={[0, yaw, 0]}>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[3.2, 2.3, 2.6]} />
        <meshStandardMaterial color={color} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <coneGeometry args={[2.45, 1.55, 4]} />
        <meshStandardMaterial color={CHALET_DK} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 2.95, 0]}>
        <coneGeometry args={[2.2, 0.85, 4]} />
        <meshStandardMaterial color={SNOW} roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function WakeFloat({ length = 5.2 }: { length?: number }) {
  return (
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[1.7, 0.22, length]} />
      <meshStandardMaterial color="#6ee7b7" roughness={0.42} flatShading />
    </mesh>
  );
}

function ZipTower({ height = 8.4 }: { height?: number }) {
  return (
    <group>
      <mesh position={[0, height * 0.5, 0]}>
        <cylinderGeometry args={[0.16, 0.22, height, 5]} />
        <meshStandardMaterial color="#4b5563" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, height + 0.15, 0.35]}>
        <boxGeometry args={[0.12, 0.12, 1.4]} />
        <meshStandardMaterial color="#1f2937" roughness={0.55} />
      </mesh>
    </group>
  );
}

function ZipRiderDummy() {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.28, 0.12, 0.35]} />
        <meshStandardMaterial color="#111827" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.85, 0]}>
        <capsuleGeometry args={[0.16, 0.48, 3, 6]} />
        <meshStandardMaterial color="#2563eb" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, -0.42, 0]}>
        <sphereGeometry args={[0.14, 6, 5]} />
        <meshStandardMaterial color="#f1d4c0" roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0, -1.22, 0]}>
        <boxGeometry args={[0.32, 0.38, 0.22]} />
        <meshStandardMaterial color="#ea580c" roughness={0.7} flatShading />
      </mesh>
    </group>
  );
}

function LakeParking() {
  const cars = [
    { x: -4.2, z: -3.2, i: 4, yaw: 0.08 },
    { x: -1.4, z: -3.4, i: 0, yaw: 0.04 },
    { x: 1.4, z: -3.1, i: 1, yaw: -0.06 },
    { x: 4.1, z: -3.5, i: 2, yaw: 0.1 },
    { x: 6.6, z: -3.0, i: 5, yaw: -0.05 },
  ] as const;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.04, -1.2]}>
        <planeGeometry args={[16, 9.5]} />
        <meshStandardMaterial color="#3f3c38" roughness={0.92} />
      </mesh>
      {[-7.2, 9.4].map((x) => (
        <mesh key={x} position={[x, 0.55, -1]} >
          <boxGeometry args={[0.12, 1.05, 8.8]} />
          <meshStandardMaterial color="#6b4423" roughness={0.9} flatShading />
        </mesh>
      ))}
      {cars.map((c) => (
        <group key={c.i} position={[c.x, 0.08, c.z]} rotation={[0, c.yaw, 0]}>
          <GlbModel
            path={KENNEY_CARS[c.i]!.path}
            transform={{ scale: KENNEY_CARS[c.i]!.scale }}
            castShadow={false}
          />
        </group>
      ))}
    </group>
  );
}

function ValleyVillage({ castShadow }: { castShadow: boolean }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.55, 0]}>
        <circleGeometry args={[23, 20]} />
        <meshStandardMaterial
          color={WATER}
          roughness={0.18}
          metalness={0.45}
          transparent
          opacity={0.94}
        />
      </mesh>
      <mesh
        scale={[1.4, 1, 0.68]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.48, 0]}
      >
        <circleGeometry args={[18, 18]} />
        <meshStandardMaterial
          color="#1a3d5c"
          roughness={0.16}
          metalness={0.5}
          transparent
          opacity={0.9}
        />
      </mesh>
      {[8, 13, 17].map((r) => (
        <mesh
          key={r}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -2.42, 0]}
        >
          <ringGeometry args={[r, r + 0.35, 24]} />
          <meshStandardMaterial
            color="#2a5574"
            roughness={0.3}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      <group position={[0, 0.15, 0]}>
        <mesh>
          <coneGeometry args={[2.4, 1.6, 6]} />
          <meshStandardMaterial color={SNOW} roughness={0.94} flatShading />
        </mesh>
      </group>
      <group position={[0, -2.38, -9]}>
        <WakeFloat length={5.6} />
      </group>
      <group position={[1.4, -2.38, 2]}>
        <WakeFloat length={4.8} />
      </group>
      <group position={[-1.1, -2.38, 11]}>
        <WakeFloat length={5.2} />
      </group>
      <group position={[0, 1.2, 0]}>
        <TPylon x={-4} castShadow={castShadow} />
        <group position={[0, 0, 16]}>
          <TPylon x={-4} castShadow={castShadow} />
        </group>
        <mesh position={[-4, 12.4, 8]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 32, 6]} />
          <meshStandardMaterial color="#1f2937" metalness={0.45} roughness={0.35} />
        </mesh>
      </group>
      <group position={[18.5, 3.35, -7.5]}>
        <AlpineChalet scale={1.05} yaw={-0.35} castShadow={castShadow} />
      </group>
      <group position={[22.2, 3.5, 1.2]}>
        <ShoreHut color="#2563eb" scale={1.15} yaw={0.55} />
      </group>
      <group position={[16.4, 3.2, 8.8]}>
        <ShoreHut color="#15803d" scale={0.95} yaw={-0.8} />
      </group>
      <group position={[20.6, 3.4, 5.4]}>
        <AlpineChalet scale={1.1} yaw={0.15} castShadow={castShadow} />
      </group>
      <group position={[24.4, 3.45, -2.8]}>
        <ShoreHut color="#7c2d12" scale={1.05} yaw={0.4} />
      </group>
      <group position={[26.2, 3.2, -12.5]} rotation={[0.38, 0.2, 0]}>
        <mesh>
          <boxGeometry args={[6.2, 1.4, 5.4]} />
          <meshStandardMaterial color={SNOW} roughness={0.95} flatShading />
        </mesh>
      </group>
      <group position={[28.5, 3.22, 10.5]}>
        <LakeParking />
      </group>
      <group position={[22.4, 3.35, 12.2]}>
        <PisteNpc jacket="#e11d48" yaw={-0.8} />
      </group>
      <group position={[24.8, 3.35, 9.1]}>
        <PisteNpc jacket="#f59e0b" yaw={0.4} />
      </group>
      <group position={[18.6, 7.6, 14.2]}>
        <ZipTower height={7.6} />
      </group>
      <group position={[-17.5, 5.4, -16.8]}>
        <ZipTower height={9.2} />
      </group>
      <mesh
        position={[0.6, 11.8, -1.4]}
        rotation={[0.18, 0.52, Math.PI / 2.05]}
      >
        <cylinderGeometry args={[0.035, 0.035, 42, 6]} />
        <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.35} />
      </mesh>
      <group position={[4.2, 10.35, 3.6]} rotation={[0, 0.5, 0]}>
        <ZipRiderDummy />
      </group>
      <group position={[17.2, 3.38, -2.2]}>
        <GlbModel
          path={KENNEY_CARS[0]!.path}
          transform={{ scale: 2.5, rotation: [0, 0.35, 0] }}
          castShadow={false}
        />
      </group>
      <group position={[19.4, 3.38, 3.1]}>
        <GlbModel
          path={KENNEY_CARS[2]!.path}
          transform={{ scale: 2.45, rotation: [0, 0.9, 0] }}
          castShadow={false}
        />
      </group>
      <group position={[21.2, 3.38, -5.2]}>
        <GlbModel
          path={KENNEY_PROPS.sled.path}
          transform={{ scale: 1.9, rotation: [0, 1.1, 0] }}
          castShadow={false}
        />
      </group>
      <group position={[0, 2.4, 0]}>
        <TPylon x={-18} castShadow={castShadow} />
        <TPylon x={24} castShadow={castShadow} />
        <mesh position={[3, 14.4, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 46, 6]} />
          <meshStandardMaterial color={CABLE} metalness={0.4} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function ValleyRoad() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <planeGeometry args={[7.2, 24]} />
        <meshStandardMaterial color="#3d3934" roughness={0.92} />
      </mesh>
      {[-8, -2.5, 3.2, 8.5].map((z, i) => (
        <group key={z} position={[i % 2 === 0 ? 1.1 : -1.2, 0.08, z]}>
          <GlbModel
            path={KENNEY_CARS[i % KENNEY_CARS.length]!.path}
            transform={{
              scale: KENNEY_CARS[i % KENNEY_CARS.length]!.scale,
              rotation: [0, i % 2 === 0 ? 0 : Math.PI, 0],
            }}
            castShadow={false}
          />
        </group>
      ))}
    </group>
  );
}

function Snowcat({ color = "#2563eb" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[2.1, 0.55, 3.4]} />
        <meshStandardMaterial color={color} roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, 1.05, -0.35]}>
        <boxGeometry args={[1.55, 0.85, 1.7]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0.95, 0.15]}>
        <boxGeometry args={[1.35, 0.55, 0.08]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.25} transparent opacity={0.55} />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * 1.05, 0.28, 0]}>
          <boxGeometry args={[0.38, 0.42, 3.2]} />
          <meshStandardMaterial color="#111827" roughness={0.9} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 1.95]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[2.35, 0.12, 0.85]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} flatShading />
      </mesh>
    </group>
  );
}

function PisteNpc({ jacket, yaw = 0 }: { jacket: string; yaw?: number }) {
  return (
    <group rotation={[0, yaw, 0]}>
      <mesh position={[0, 0.95, 0]}>
        <capsuleGeometry args={[0.18, 0.55, 3, 6]} />
        <meshStandardMaterial color={jacket} roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <sphereGeometry args={[0.16, 6, 5]} />
        <meshStandardMaterial color="#f1d4c0" roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0.15, 0, 0.35]}>
        <boxGeometry args={[0.22, 0.06, 1.05]} />
        <meshStandardMaterial color="#334155" roughness={0.5} flatShading />
      </mesh>
    </group>
  );
}

function SkyBalloon() {
  return (
    <group>
      <mesh position={[0, 6.2, 0]}>
        <sphereGeometry args={[1.35, 8, 6]} />
        <meshStandardMaterial color="#dc2626" roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, 5.1, 0]}>
        <coneGeometry args={[1.05, 0.9, 6]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.6} flatShading />
      </mesh>
      <mesh position={[0, 3.35, 0]}>
        <boxGeometry args={[0.55, 0.4, 0.55]} />
        <meshStandardMaterial color="#7c4a28" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

function SpeedWingGlider({ color = "#ea580c" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 1.08, 0.04]} rotation={[0.28, 0, 0]}>
        <planeGeometry args={[4.2, 1.2]} />
        <meshStandardMaterial
          color={color}
          side={THREE.DoubleSide}
          roughness={0.48}
        />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <mesh
          key={s}
          position={[s * 1.55, 0.92, 0.08]}
          rotation={[0.28, s * 0.38, s * 0.22]}
        >
          <planeGeometry args={[1.55, 0.9]} />
          <meshStandardMaterial
            color={color}
            side={THREE.DoubleSide}
            roughness={0.5}
          />
        </mesh>
      ))}
      {([-0.55, 0.55] as const).map((x) => (
        <mesh key={x} position={[x * 0.4, 0.35, 0]} rotation={[0.4, 0, x * 0.15]}>
          <cylinderGeometry args={[0.012, 0.012, 1.15, 4]} />
          <meshStandardMaterial color="#1f2937" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, -0.22, 0.05]}>
        <capsuleGeometry args={[0.14, 0.42, 3, 6]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 0.18, 0.05]}>
        <sphereGeometry args={[0.13, 6, 5]} />
        <meshStandardMaterial color="#f1d4c0" roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0, -0.58, 0.12]} rotation={[0.2, 0, 0.4]}>
        <boxGeometry args={[0.2, 0.05, 0.95]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} flatShading />
      </mesh>
    </group>
  );
}

/** Asas no céu — só visual, o jogador não voa. */
function SkySpeedWings({ playing }: { playing: boolean }) {
  const wings = useRef<(THREE.Group | null)[]>([null, null, null]);
  const path = useRef([
    { t: 0.11, xOff: 9, alt: 12, rate: 0.017 },
    { t: 0.31, xOff: -11, alt: 15, rate: 0.013 },
    { t: 0.52, xOff: 7, alt: 10, rate: 0.015 },
  ]);

  useFrame((_, dt) => {
    const span = RUN_FINISH_SCROLL - START_SCROLL;
    for (let i = 0; i < path.current.length; i++) {
      const g = wings.current[i];
      const s = path.current[i]!;
      if (!g) continue;
      if (!playing) {
        g.visible = false;
        continue;
      }
      g.visible = true;
      s.t += s.rate * dt;
      if (s.t > 0.9) s.t = 0.08;
      const worldZ = START_SCROLL + s.t * span;
      const center = samplePisteCenterX(worldZ);
      const x = center + s.xOff;
      g.position.set(x, sampleDecorHeight(x, worldZ) + s.alt, -worldZ);
      g.rotation.z = Math.sin(s.t * 18 + i) * 0.18;
      g.rotation.x = 0.12;
    }
  });

  const colors = ["#ea580c", "#fbbf24", "#fb7185"];
  return (
    <group>
      {colors.map((c, i) => (
        <group
          key={c}
          ref={(el) => {
            wings.current[i] = el;
          }}
        >
          <SpeedWingGlider color={c} />
        </group>
      ))}
    </group>
  );
}

function HillGate() {
  const span = 7.4;
  return (
    <group>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} position={[s * (span * 0.5), 2.15, 0]}>
          <cylinderGeometry args={[0.07, 0.1, 4.3, 6]} />
          <meshStandardMaterial color="#dc2626" roughness={0.45} flatShading />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => {
        const x = (i / 7 - 0.5) * (span - 0.4);
        const dark = i % 2 === 0;
        return (
          <mesh key={i} position={[x, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[span / 8, 1.35]} />
            <meshStandardMaterial
              color={dark ? "#1c1917" : "#f8fafc"}
              roughness={1}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function WoodFence({ castShadow = false }: { castShadow?: boolean }) {
  const posts = 5;
  const length = 6.4;
  return (
    <group>
      {Array.from({ length: posts }, (_, i) => {
        const z = (i / (posts - 1) - 0.5) * length;
        return (
          <mesh key={i} position={[0, 0.52, z]} castShadow={castShadow}>
            <boxGeometry args={[0.08, 1.05, 0.08]} />
            <meshStandardMaterial color="#6b4423" roughness={0.92} flatShading />
          </mesh>
        );
      })}
      <mesh position={[0, 0.86, 0]}>
        <boxGeometry args={[0.06, 0.08, length]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.06, 0.08, length]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function SlalomFlag({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.035, 0.045, 2.1, 5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0.32, 1.78, 0]}>
        <planeGeometry args={[0.62, 0.42]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.55} />
      </mesh>
    </group>
  );
}

/** Rua de chalés + cerca + flags — descer no meio, como a ref 04. */
function SlalomStreet({ seed = 0 }: { seed?: number }) {
  const w = PISTE_HALF_WIDTH;
  const flip = seed % 2 === 0 ? 1 : -1;
  return (
    <group>
      <group position={[flip * -(w + 4.6), 0, -2.2]}>
        <ShoreHut
          color={["#2563eb", "#dc2626", "#15803d", "#ca8a04"][seed % 4]!}
          scale={0.92 + (seed % 3) * 0.08}
          yaw={0.4 * flip}
        />
      </group>
      <group position={[flip * (w + 4.8), 0, 2.6]}>
        <AlpineChalet scale={1.02} yaw={-0.35 * flip} />
      </group>
      <group position={[-(w + 1.15), 0, 0]}>
        <WoodFence />
      </group>
      <group position={[w + 1.15, 0, 0]}>
        <WoodFence />
      </group>
      <group position={[-(w + 0.45), 0, -3.1]}>
        <SlalomFlag color="#2563eb" />
      </group>
      <group position={[w + 0.45, 0, 3.1]}>
        <SlalomFlag color="#dc2626" />
      </group>
    </group>
  );
}

function ChairliftSpan({ castShadow }: { castShadow: boolean }) {
  const cabinColors = ["#7ec8c3", "#f59e0b", "#60a5fa", "#f87171", "#a3e635", "#c4b5fd"];
  return (
    <group>
      <TPylon x={-16} castShadow={castShadow} />
      <TPylon x={16} castShadow={castShadow} />
      <mesh position={[0, 14.55, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 36, 6]} />
        <meshStandardMaterial color={CABLE} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 13.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 36, 6]} />
        <meshStandardMaterial color={CABLE} metalness={0.4} roughness={0.4} />
      </mesh>
      {[-14, -8.5, -3, 2.5, 8, 13.5].map((x, i) => (
        <ChairliftCabin key={x} x={x} color={cabinColors[i]!} />
      ))}
      <LiftStation side={1} castShadow={castShadow} />
    </group>
  );
}

function TBarRider({ jacket }: { jacket: string }) {
  return (
    <group>
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 3.1, 5]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.85, 5]} />
        <meshStandardMaterial color="#6b7280" roughness={0.5} />
      </mesh>
      <PisteNpc jacket={jacket} yaw={Math.PI} />
    </group>
  );
}

function ResortBillboard() {
  return (
    <group>
      <mesh position={[-1.1, 1.35, 0]}>
        <boxGeometry args={[0.12, 2.7, 0.12]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[1.1, 1.35, 0]}>
        <boxGeometry args={[0.12, 2.7, 0.12]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <boxGeometry args={[2.6, 1.55, 0.08]} />
        <meshStandardMaterial color="#dc2626" roughness={0.55} flatShading />
      </mesh>
    </group>
  );
}

/** T-bar visual na borda — cheio, não é o teleférico do jogador. */
function BusyTBarSpan() {
  const pack = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    if (!pack.current) return;
    pack.current.position.z += dt * 1.55;
    if (pack.current.position.z > 13) pack.current.position.z = -13;
  });
  const jackets = ["#2563eb", "#16a34a", "#e11d48", "#f59e0b", "#7c3aed", "#0891b2"];
  return (
    <group>
      {[-12, 0, 12].map((z) => (
        <mesh key={z} position={[0, 2.4, z]}>
          <cylinderGeometry args={[0.12, 0.16, 4.8, 5]} />
          <meshStandardMaterial color={STEEL} roughness={0.7} flatShading />
        </mesh>
      ))}
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 4.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 28, 6]} />
          <meshStandardMaterial color="#111827" metalness={0.4} roughness={0.4} />
        </mesh>
      ))}
      <group ref={pack}>
        {[-10, -6, -2, 2, 6, 10].map((z, i) => (
          <group key={z} position={[(i % 2 === 0 ? -1.15 : 1.15), 0, z]}>
            <TBarRider jacket={jackets[i]!} />
          </group>
        ))}
      </group>
      <group position={[-3.6, 0, 10]}>
        <WoodFence />
      </group>
      <group position={[3.6, 0, 10]}>
        <WoodFence />
      </group>
      <group position={[-5.2, 0, 8]}>
        <ResortBillboard />
      </group>
    </group>
  );
}

interface WrapSlot {
  side: -1 | 1;
  worldZ0: number;
  edge: number;
  yaw: number;
  scale?: number;
  seed?: number;
  group: THREE.Group | null;
}

function alongMountain(t01: number) {
  const t = Math.max(0, Math.min(1, t01));
  return -(START_SCROLL + t * (RUN_FINISH_SCROLL - START_SCROLL));
}

const PINE_COUNT = SCENERY_LIGHT ? 14 : 36;
const PINE_SPACING = 10;
const ROCK_COUNT = SCENERY_LIGHT ? 5 : 12;
const CLIFF_COUNT = SCENERY_LIGHT ? 3 : 8;
const BRIDGE_COUNT = SCENERY_LIGHT ? 0 : 1;
const FLAG_COUNT = SCENERY_LIGHT ? 1 : 3;
const FACE_FLAG_COUNT = SCENERY_LIGHT ? 4 : 12;
const SHRUB_COUNT = SCENERY_LIGHT ? 4 : 10;
const LIFT_SPACING = 92;
const LAKE_COUNT = SCENERY_LIGHT ? 1 : 2;
const LAKE_SPACING = 168;
const ROAD_COUNT = SCENERY_LIGHT ? 1 : 2;
const ROAD_SPACING = 96;
const KENNEY_TREE_COUNT = SCENERY_LIGHT ? 3 : 8;
const STREET_COUNT = SCENERY_LIGHT ? 2 : 6;
const TBAR_COUNT = SCENERY_LIGHT ? 1 : 3;
const COLOR_HUT_COUNT = SCENERY_LIGHT ? 2 : 5;
const HOUSE_COUNT = SCENERY_LIGHT ? 2 : 4;
const NPC_COUNT = SCENERY_LIGHT ? 1 : 4;
const FENCE_COUNT = SCENERY_LIGHT ? 3 : 8;
const SNOWCAT_COUNT = SCENERY_LIGHT ? 1 : 4;
const GROOM_NPC_COUNT = SCENERY_LIGHT ? 2 : 8;
const GROOM_FENCE_COUNT = SCENERY_LIGHT ? 3 : 8;
const HILL_GATE_COUNT = SCENERY_LIGHT ? 2 : 5;
const HILL_SHRUB_COUNT = SCENERY_LIGHT ? 3 : 8;

const HOUSES: { path: string; scale: number }[] = [
  { path: KENNEY_BUILDINGS[0]!.path, scale: KENNEY_BUILDINGS[0]!.scale },
  { path: KENNEY_BUILDINGS[1]!.path, scale: KENNEY_BUILDINGS[1]!.scale },
  { path: "/models/environment/props/igloo.glb", scale: 4.4 },
  { path: KENNEY_BUILDINGS[2]!.path, scale: KENNEY_BUILDINGS[2]!.scale },
  { path: KENNEY_BUILDINGS[3]!.path, scale: KENNEY_BUILDINGS[3]!.scale },
  { path: KENNEY_BUILDINGS[4]!.path, scale: KENNEY_BUILDINGS[4]!.scale },
];

const NPCS: { path: string; scale: number }[] = [
  { path: "/models/characters/carl.glb", scale: 0.28 },
  { path: "/models/characters/penguin.glb", scale: 0.32 },
  { path: "/models/characters/gnome.glb", scale: 0.28 },
  { path: "/models/characters/santa.glb", scale: 0.26 },
  { path: "/models/characters/business-man.glb", scale: 0.32 },
  { path: "/models/characters/carl.glb", scale: 0.26 },
];

/**
 * Cenário endless: pinheiros, pedras, casas, NPCs, cerca e teleférico visual.
 * Não usa o mapa 3D do lobby — só décor na pista procedural.
 */
export function LowPolyScenery({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const cast = useCastShadows();
  const pines = useMemo(() => {
    const list: WrapSlot[] = [];
    for (let i = 0; i < PINE_COUNT; i++) {
      const clump = Math.floor(i / 2);
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const t = clump / Math.max(1, PINE_COUNT / 2 - 1);
      list.push({
        side,
        worldZ0: alongMountain(t) - (i % 2) * 1.4,
        edge: PISTE_HALF_WIDTH + 3.4 + (i % 5) * 3.2 + (clump % 3) * 1.4,
        yaw: 0,
        scale: 1.35 + (i % 5) * 0.38 + (i % 7 === 0 ? 0.9 : 0),
        seed: i,
        group: null,
      });
    }
    return list;
  }, []);

  const rocks = useMemo(() => {
    return Array.from({ length: ROCK_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.08 + (i / ROCK_COUNT) * 0.85),
      edge: PISTE_HALF_WIDTH + 6 + (i % 4) * 3.2,
      yaw: 0,
      scale: 0.9 + (i % 3) * 0.55,
      group: null as THREE.Group | null,
    }));
  }, []);

  const cliffs = useMemo(() => {
    return Array.from({ length: CLIFF_COUNT }, (_, i) => ({
      side: 1 as -1 | 1,
      worldZ0: alongMountain(0.32 + (i / Math.max(1, CLIFF_COUNT - 1)) * 0.22),
      edge: PISTE_HALF_WIDTH + 8 + (i % 3) * 2.4,
      yaw: i * 0.3,
      scale: 1.6 + (i % 4) * 0.55,
      seed: i,
      group: null as THREE.Group | null,
    }));
  }, []);

  const bridges = useMemo(
    () =>
      Array.from({ length: BRIDGE_COUNT }, (_, i) => ({
        worldZ0: alongMountain(0.42 + i * 0.04),
        group: null as THREE.Group | null,
      })),
    []
  );

  const flags = useMemo(() => {
    return Array.from({ length: FLAG_COUNT }, (_, i) => ({
      side: -1 as -1 | 1,
      worldZ0: alongMountain(0.34 + i * 0.07),
      edge: PISTE_HALF_WIDTH * 0.9,
      yaw: 0,
      group: null as THREE.Group | null,
    }));
  }, []);

  const faceFlags = useMemo(() => {
    return Array.from({ length: FACE_FLAG_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.1 + i * 0.017),
      group: null as THREE.Group | null,
    }));
  }, []);

  const shrubs = useMemo(() => {
    return Array.from({ length: SHRUB_COUNT }, (_, i) => ({
      side: -1 as -1 | 1,
      worldZ0: alongMountain(0.14 + i * 0.028),
      group: null as THREE.Group | null,
    }));
  }, []);

  const lifts = useMemo(
    () =>
      [0.12, 0.59, 0.84].map((t) => ({
        worldZ0: alongMountain(t),
        group: null as THREE.Group | null,
      })),
    []
  );

  const tbars = useMemo(() => {
    return Array.from({ length: TBAR_COUNT }, (_, i) => ({
      worldZ0: alongMountain(0.15 + i * 0.045),
      group: null as THREE.Group | null,
    }));
  }, []);

  const colorHuts = useMemo(() => {
    return Array.from({ length: COLOR_HUT_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? 1 : -1) as -1 | 1,
      worldZ0: alongMountain(0.58 + i * 0.035),
      group: null as THREE.Group | null,
    }));
  }, []);

  const streets = useMemo(
    () =>
      Array.from({ length: STREET_COUNT }, (_, i) => ({
        worldZ0: alongMountain(0.56 + i * 0.042),
        seed: i,
        group: null as THREE.Group | null,
      })),
    []
  );

  const lakes = useMemo(
    () =>
      Array.from({ length: LAKE_COUNT }, (_, i) => ({
        worldZ0: alongMountain(0.8 + i * 0.06),
        group: null as THREE.Group | null,
      })),
    []
  );

  const roads = useMemo(
    () =>
      Array.from({ length: ROAD_COUNT }, (_, i) => ({
        worldZ0: alongMountain(0.84 + i * 0.05),
        group: null as THREE.Group | null,
      })),
    []
  );

  const kenneyTrees = useMemo(() => {
    return Array.from({ length: KENNEY_TREE_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.05 + (i / KENNEY_TREE_COUNT) * 0.7),
      edge: PISTE_HALF_WIDTH + 5.5 + (i % 4) * 2.6,
      yaw: (i % 5) * 0.4,
      seed: i,
      group: null as THREE.Group | null,
    }));
  }, []);

  const houses = useMemo(() => {
    return Array.from({ length: HOUSE_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? 1 : -1) as -1 | 1,
      worldZ0: alongMountain(0.56 + (i / HOUSE_COUNT) * 0.28),
      edge: PISTE_HALF_WIDTH + 8.2 + (i % 3) * 1.8,
      yaw: (i % 2 === 0 ? -1 : 1) * 0.42,
      group: null as THREE.Group | null,
    }));
  }, []);

  const npcs = useMemo(() => {
    return Array.from({ length: NPC_COUNT }, (_, i) => ({
      side: (i < 3 ? 1 : -1) as -1 | 1,
      worldZ0: alongMountain(0.57 + i * 0.04),
      edge: PISTE_HALF_WIDTH + 5.4 + (i % 3) * 0.8,
      yaw: (i % 2 === 0 ? 0.9 : -0.7) + i * 0.15,
      group: null as THREE.Group | null,
    }));
  }, []);

  const fences = useMemo(() => {
    return Array.from({ length: FENCE_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.55 + i * 0.038),
      edge: PISTE_HALF_WIDTH + 1.15,
      yaw: 0,
      group: null as THREE.Group | null,
    }));
  }, []);

  const snowcats = useMemo(() => {
    return Array.from({ length: SNOWCAT_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? 1 : -1) as -1 | 1,
      worldZ0: alongMountain(0.145 + i * 0.038),
      group: null as THREE.Group | null,
    }));
  }, []);

  const groomNpcs = useMemo(() => {
    return Array.from({ length: GROOM_NPC_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.15 + i * 0.016),
      group: null as THREE.Group | null,
    }));
  }, []);

  const groomFences = useMemo(() => {
    return Array.from({ length: GROOM_FENCE_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.14 + i * 0.018),
      yaw: ((i % 3) - 1) * 0.35,
      group: null as THREE.Group | null,
    }));
  }, []);

  const balloon = useMemo(
    () => ({
      worldZ0: alongMountain(0.2),
      group: null as THREE.Group | null,
    }),
    []
  );

  const hillGates = useMemo(() => {
    return Array.from({ length: HILL_GATE_COUNT }, (_, i) => ({
      worldZ0: alongMountain(0.642 + i * 0.022),
      group: null as THREE.Group | null,
    }));
  }, []);

  const hillShrubs = useMemo(() => {
    return Array.from({ length: HILL_SHRUB_COUNT }, (_, i) => ({
      side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
      worldZ0: alongMountain(0.64 + i * 0.014),
      group: null as THREE.Group | null,
    }));
  }, []);

  const signs = useMemo(
    () => [
      {
        side: 1 as const,
        worldZ0: alongMountain(0.04),
        edge: PISTE_HALF_WIDTH + 3.4,
        yaw: -0.4,
        group: null as THREE.Group | null,
      },
      {
        side: -1 as const,
        worldZ0: alongMountain(0.9),
        edge: PISTE_HALF_WIDTH + 3.6,
        yaw: 0.5,
        group: null as THREE.Group | null,
      },
    ],
    []
  );

  useFrame(() => {
    if (!playing) return;
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;

    const wrap = (
      g: THREE.Group | null,
      worldZ0: number,
      _cycle: number,
      ahead: number,
      behind: number
    ) => {
      if (!g) return Number.NaN;
      const threeZ = worldZ0;
      const hmZ = -threeZ;
      const onMountain =
        hmZ >= START_SCROLL - 24 && hmZ <= RUN_FINISH_SCROLL + 40;
      g.visible =
        onMountain &&
        threeZ < playerZ + ahead &&
        threeZ > playerZ - behind;
      return threeZ;
    };

    const place = (
      slot: {
        group: THREE.Group | null;
        side: -1 | 1;
        edge: number;
        yaw: number;
        seed?: number;
      },
      threeZ: number,
      flipLeft = false,
      kind: "pine" | "rock" | "house" | "npc" | "fence" | "sign" = "pine"
    ) => {
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) return;
      const hmZ = -threeZ;
      const biome = sampleBiome(hmZ);
      if (kind === "pine") {
        if (biome === "bowl" && (slot.seed ?? 0) % 3 !== 0) {
          slot.group.visible = false;
          return;
        }
        if (biome === "village" && (slot.seed ?? 0) % 2 === 1) {
          slot.group.visible = false;
          return;
        }
        if (
          sampleLakeEnvelope(hmZ) > 0.32 &&
          slot.side === sampleLakeSide(hmZ)
        ) {
          slot.group.visible = false;
          return;
        }
      }
      if (kind === "house" && biome === "bowl") {
        slot.group.visible = false;
        return;
      }
      if (
        (kind === "house" || kind === "npc") &&
        sampleCanyonEnvelope(hmZ) > 0.45 &&
        slot.side === sampleCanyonSide(hmZ)
      ) {
        slot.group.visible = false;
        return;
      }
      if (
        (kind === "house" || kind === "npc" || kind === "rock") &&
        sampleLakeEnvelope(hmZ) > 0.4 &&
        slot.side === sampleLakeSide(hmZ)
      ) {
        slot.group.visible = false;
        return;
      }
      const extra =
        kind === "pine" && biome === "ridge"
          ? 6
          : kind === "pine"
            ? 8 * sampleOpenFaceEnvelope(hmZ) +
              7 * sampleRollingHillsEnvelope(hmZ)
            : kind === "house"
              ? 2.5
              : 0;
      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * (slot.edge + extra);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
      slot.group.rotation.y = slot.yaw + (flipLeft && slot.side < 0 ? Math.PI : 0);
    };

    const pineCycle = Math.ceil(PINE_COUNT / 2) * PINE_SPACING;
    for (const slot of pines) {
      const threeZ = wrap(slot.group, slot.worldZ0, pineCycle, 70, 140);
      place(slot, threeZ, false, "pine");
    }

    for (const slot of rocks) {
      const threeZ = wrap(slot.group, slot.worldZ0, ROCK_COUNT * 32, 60, 130);
      place(slot, threeZ, false, "rock");
    }

    for (const slot of cliffs) {
      const threeZ = wrap(slot.group, slot.worldZ0, CLIFF_COUNT * 22, 70, 140);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const env = sampleCanyonEnvelope(hmZ);
      if (env < 0.18) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const side = sampleCanyonSide(hmZ);
      const x = center + side * slot.edge;
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
      slot.group.rotation.y = side < 0 ? Math.PI : 0;
    }

    for (const slot of bridges) {
      const threeZ = wrap(
        slot.group,
        slot.worldZ0,
        0,
        80,
        150
      );
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const env = sampleCanyonEnvelope(hmZ);
      if (env < 0.4) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const side = sampleCanyonSide(hmZ);
      const x = center + side * (PISTE_HALF_WIDTH + 12);
      const y = sampleDecorHeight(center, hmZ) + 5.4;
      slot.group.position.set(x, y, threeZ);
      slot.group.rotation.y = side < 0 ? Math.PI : 0;
    }

    for (const slot of flags) {
      const threeZ = wrap(slot.group, slot.worldZ0, FLAG_COUNT * 48, 55, 120);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const env = sampleCanyonEnvelope(hmZ);
      if (env < 0.25) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const side = -sampleCanyonSide(hmZ);
      const x = center + side * slot.edge;
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of faceFlags) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 70, 130);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleOpenFaceEnvelope(hmZ) < 0.12) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * (samplePisteHalfAt(hmZ) + 0.55);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of shrubs) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 80, 140);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const biome = sampleBiome(hmZ);
      const onDrop = sampleCanyonEnvelope(hmZ) > 0.08;
      if (biome !== "ridge" && !onDrop) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const side = -sampleCanyonSide(hmZ);
      const x = center + side * (PISTE_HALF_WIDTH + 2.2 + (slot.worldZ0 % 3));
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of lifts) {
      const threeZ = wrap(slot.group, slot.worldZ0, 2 * LIFT_SPACING, 80, 160);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const center = samplePisteCenterX(hmZ);
      slot.group.position.set(center, sampleDecorHeight(center, hmZ), threeZ);
    }

    for (const slot of tbars) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 85, 150);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleCanyonEnvelope(hmZ) > 0.2 || sampleGroomerEnvelope(hmZ) < 0.12) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const half = samplePisteHalfAt(hmZ);
      const x = center + half + 4.2;
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of colorHuts) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 90, 180);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleCanyonEnvelope(hmZ) > 0.3) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * (PISTE_HALF_WIDTH + 7.2);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of lakes) {
      const threeZ = wrap(
        slot.group,
        slot.worldZ0,
        LAKE_COUNT * LAKE_SPACING,
        140,
        240
      );
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      const env = sampleLakeEnvelope(hmZ);
      if (env < 0.28) {
        slot.group.visible = false;
        continue;
      }
      const side = sampleLakeSide(hmZ);
      const x = sampleLakeCenterX(hmZ);
      const y = sampleDecorHeight(x, hmZ);
      slot.group.position.set(x, y, threeZ);
      slot.group.rotation.y = side < 0 ? Math.PI : 0;
    }

    for (const slot of streets) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 100, 220);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleCanyonEnvelope(hmZ) > 0.25 || sampleLakeEnvelope(hmZ) > 0.45) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      slot.group.position.set(center, sampleDecorHeight(center, hmZ), threeZ);
    }

    for (const slot of roads) {
      const threeZ = wrap(
        slot.group,
        slot.worldZ0,
        ROAD_COUNT * ROAD_SPACING,
        85,
        160
      );
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleCanyonEnvelope(hmZ) > 0.28) {
        slot.group.visible = false;
        continue;
      }
      const lakeOn = sampleLakeEnvelope(hmZ) > 0.25;
      const side: -1 | 1 = lakeOn ? sampleLakeSide(hmZ) : 1;
      if (lakeOn && sampleLakeEnvelope(hmZ) > 0.55) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const x = center + side * (PISTE_HALF_WIDTH + 19);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
      slot.group.rotation.y = side < 0 ? Math.PI : 0;
    }

    for (const slot of kenneyTrees) {
      const threeZ = wrap(
        slot.group,
        slot.worldZ0,
        KENNEY_TREE_COUNT * 12,
        70,
        140
      );
      place(slot, threeZ, false, "pine");
    }

    for (const slot of houses) {
      const threeZ = wrap(slot.group, slot.worldZ0, HOUSE_COUNT * 52, 90, 220);
      place(slot, threeZ, true, "house");
    }

    for (const slot of npcs) {
      const threeZ = wrap(slot.group, slot.worldZ0, 3 * 68, 65, 140);
      place(slot, threeZ, true, "npc");
    }

    const fenceCycle = FENCE_COUNT * 14;
    for (const slot of fences) {
      const threeZ = wrap(slot.group, slot.worldZ0, fenceCycle, 60, 130);
      place(slot, threeZ, true, "fence");
    }

    for (const slot of snowcats) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 80, 150);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleGroomerEnvelope(hmZ) < 0.18) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const half = samplePisteHalfAt(hmZ);
      const x = center + slot.side * (half * 0.82);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
      slot.group.rotation.y = slot.side > 0 ? 0.15 : -0.15;
    }

    for (const slot of groomNpcs) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 75, 140);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleGroomerEnvelope(hmZ) < 0.12) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const half = samplePisteHalfAt(hmZ);
      const lane = 0.55 + ((Math.abs(slot.worldZ0 * 10) % 7) / 7) * 0.4;
      const x = center + slot.side * (half * lane);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of groomFences) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 70, 130);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleGroomerEnvelope(hmZ) < 0.15) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const half = samplePisteHalfAt(hmZ);
      const x = center + slot.side * (half + 1.05);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
      slot.group.rotation.y = slot.yaw;
    }

    {
      const threeZ = wrap(balloon.group, balloon.worldZ0, 0, 120, 180);
      if (balloon.group && !Number.isNaN(threeZ) && balloon.group.visible) {
        const hmZ = -threeZ;
        const center = samplePisteCenterX(hmZ);
        balloon.group.position.set(
          center - 28,
          sampleDecorHeight(center, hmZ) + 18,
          threeZ
        );
      }
    }

    for (const slot of hillGates) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 90, 160);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (
        sampleRollingHillsEnvelope(hmZ) < 0.12 ||
        sampleLakeEnvelope(hmZ) > 0.42
      ) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      slot.group.position.set(center, sampleDecorHeight(center, hmZ), threeZ);
    }

    for (const slot of hillShrubs) {
      const threeZ = wrap(slot.group, slot.worldZ0, 0, 80, 140);
      if (!slot.group || Number.isNaN(threeZ) || !slot.group.visible) continue;
      const hmZ = -threeZ;
      if (sampleRollingHillsEnvelope(hmZ) < 0.1) {
        slot.group.visible = false;
        continue;
      }
      const center = samplePisteCenterX(hmZ);
      const half = samplePisteHalfAt(hmZ);
      const x = center + slot.side * (half + 2.4);
      slot.group.position.set(x, sampleDecorHeight(x, hmZ), threeZ);
    }

    for (const slot of signs) {
      const threeZ = wrap(slot.group, slot.worldZ0, 180, 60, 130);
      place(slot, threeZ, true, "sign");
    }
  });

  return (
    <group>
      <SkySpeedWings playing={playing} />
      {pines.map((slot, i) => (
        <group
          key={`p${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <LowPolyPine scale={slot.scale} seed={slot.seed} castShadow={cast} />
        </group>
      ))}
      {rocks.map((slot, i) => (
        <group
          key={`r${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <LowPolyRock scale={slot.scale} castShadow={cast} />
        </group>
      ))}
      {cliffs.map((slot, i) => (
        <group
          key={`c${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <JaggedCliff scale={slot.scale} seed={slot.seed} castShadow={cast} />
        </group>
      ))}
      {bridges.map((slot, i) => (
        <group
          key={`b${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <OrangeBridge castShadow={cast} />
        </group>
      ))}
      {flags.map((slot, i) => (
        <group
          key={`g${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <RidgeFlag />
        </group>
      ))}
      {faceFlags.map((slot, i) => (
        <group
          key={`ff${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <FaceFlag color={i % 2 === 0 ? "#dc2626" : "#2563eb"} />
        </group>
      ))}
      {shrubs.map((slot, i) => (
        <group
          key={`sh${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <RidgeShrub seed={i} />
        </group>
      ))}
      {lifts.map((slot, i) => (
        <group
          key={`l${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <ChairliftSpan castShadow={cast} />
        </group>
      ))}
      {tbars.map((slot, i) => (
        <group
          key={`tb${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <BusyTBarSpan />
        </group>
      ))}
      {colorHuts.map((slot, i) => (
        <group
          key={`ch${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <ShoreHut
            color={["#2563eb", "#dc2626", "#ca8a04", "#15803d", "#7c3aed"][i]!}
            scale={0.95 + (i % 3) * 0.08}
            yaw={slot.side * 0.35}
          />
        </group>
      ))}
      {lakes.map((slot, i) => (
        <group
          key={`k${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <ValleyVillage castShadow={cast} />
        </group>
      ))}
      {streets.map((slot, i) => (
        <group
          key={`st${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <SlalomStreet seed={slot.seed} />
        </group>
      ))}
      {roads.map((slot, i) => (
        <group
          key={`rd${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <ValleyRoad />
        </group>
      ))}
      {kenneyTrees.map((slot, i) => (
        <group
          key={`kt${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <GlbModel
            path={KENNEY_TREES[i % KENNEY_TREES.length]!.path}
            transform={{
              scale: KENNEY_TREES[i % KENNEY_TREES.length]!.scale,
            }}
            castShadow={false}
          />
        </group>
      ))}
      {houses.map((slot, i) => (
        <group
          key={`h${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <GlbModel
            path={HOUSES[i]!.path}
            transform={{ scale: HOUSES[i]!.scale }}
            castShadow={false}
          />
        </group>
      ))}
      {npcs.map((slot, i) => (
        <group
          key={`n${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <GlbModel
            path={NPCS[i]!.path}
            transform={{ scale: NPCS[i]!.scale, rotation: [0, 0, 0] }}
            castShadow={cast}
          />
        </group>
      ))}
      {fences.map((slot, i) => (
        <group
          key={`f${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <GlbModel
            path={i % 2 === 0 ? KENNEY_PROPS.fence.path : KENNEY_PROPS.fenceLow.path}
            transform={{
              scale:
                i % 2 === 0
                  ? KENNEY_PROPS.fence.scale
                  : KENNEY_PROPS.fenceLow.scale,
            }}
            castShadow={false}
          />
        </group>
      ))}
      {snowcats.map((slot, i) => (
        <group
          key={`cat${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <Snowcat color={i === 2 ? "#ea580c" : "#1d4ed8"} />
        </group>
      ))}
      {groomNpcs.map((slot, i) => (
        <group
          key={`gn${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <PisteNpc
            jacket={["#e11d48", "#2563eb", "#16a34a", "#f59e0b"][i % 4]!}
            yaw={i * 0.7}
          />
        </group>
      ))}
      {groomFences.map((slot, i) => (
        <group
          key={`gf${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <WoodFence />
        </group>
      ))}
      <group
        ref={(el) => {
          balloon.group = el;
        }}
      >
        <SkyBalloon />
      </group>
      {hillGates.map((slot, i) => (
        <group
          key={`hg${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <HillGate />
        </group>
      ))}
      {hillShrubs.map((slot, i) => (
        <group
          key={`hs${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <RidgeShrub seed={i + 11} />
        </group>
      ))}
      {signs.map((slot, i) => (
        <group
          key={`s${i}`}
          ref={(el) => {
            slot.group = el;
          }}
        >
          <GlbModel
            path="/models/environment/props/wooden-sign.glb"
            transform={{ scale: 1.8 }}
            castShadow={cast}
          />
        </group>
      ))}
    </group>
  );
}
