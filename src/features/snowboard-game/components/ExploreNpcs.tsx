"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  EXPLORE_NPC_AHEAD,
  EXPLORE_NPC_BEHIND,
  EXPLORE_NPC_LANES,
  EXPLORE_NPC_MOVING,
  EXPLORE_NPC_SPEED_BASE,
  EXPLORE_NPC_SPEED_SPREAD,
  EXPLORE_NPC_STATIC,
  exploreNpcRespawnScroll,
  exploreNpcSpawnScroll,
} from "../config/exploreNpcs";
import {
  RIDE_END_SCROLL,
  RIDE_SPAWN_SCROLL,
  START_SCROLL,
} from "../constants";
import { NPC_SCALE_HUMAN, NPC_SWING_DEG_SKIER, npcSinPulse } from "../lib/npc";
import { setNpcColliders } from "../lib/npcColliders";
import { sampleGroundSurfaceY } from "../lib/terrainRaycast";
import type { PhysicsRef } from "../useSnowboardPhysics";

const SKIER_COLORS = ["#e85d4c", "#3d8bfd", "#f0c14a", "#6bcb77", "#c77dff", "#ff6b35"];
const BOARD_COLORS = ["#1a1a2e", "#e8f1f8", "#ff6b35", "#2d6a4f", "#4a5568"];

type Bot = {
  scroll: number;
  x: number;
  y: number;
  yaw: number;
  lean: number;
  speed: number;
  phase: number;
  lane: number;
  weaveAmp: number;
  weaveFreq: number;
  color: string;
  board: string;
};

function SkierMesh({ color, board }: { color: string; board: string }) {
  const s = 0.9 * NPC_SCALE_HUMAN;
  return (
    <group scale={s}>
      <mesh position={[0, 0.95, 0]} castShadow={false}>
        <capsuleGeometry args={[0.22, 0.55, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow={false}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial color="#f2d0b0" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0.08, 0, 0]} castShadow={false}>
        <boxGeometry args={[0.28, 0.07, 1.15]} />
        <meshStandardMaterial color={board} roughness={0.55} flatShading />
      </mesh>
    </group>
  );
}

/**
 * NPCs no modo Explorar: descem em lanes laterais + estáticos na vila/lift.
 */
export function ExploreNpcs({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const movingRef = useRef<Bot[]>(
    Array.from({ length: EXPLORE_NPC_MOVING }, (_, i) => ({
      scroll: exploreNpcSpawnScroll(i),
      x: EXPLORE_NPC_LANES[i % EXPLORE_NPC_LANES.length]!,
      y: 0,
      yaw: 0,
      lean: 0,
      speed: EXPLORE_NPC_SPEED_BASE + (i % 4) * (EXPLORE_NPC_SPEED_SPREAD / 3),
      phase: i * 1.7,
      lane: EXPLORE_NPC_LANES[i % EXPLORE_NPC_LANES.length]!,
      weaveAmp: 1.4 + (i % 3) * 0.5,
      weaveFreq: 0.014 + (i % 4) * 0.003,
      color: SKIER_COLORS[i % SKIER_COLORS.length]!,
      board: BOARD_COLORS[i % BOARD_COLORS.length]!,
    }))
  );
  const meshRefs = useRef<(THREE.Group | null)[]>([]);
  const staticRefs = useRef<(THREE.Group | null)[]>([]);
  const colliders = useRef<{ x: number; scroll: number; radius: number }[]>([]);
  const swing = (NPC_SWING_DEG_SKIER * Math.PI) / 180;

  useFrame((_, delta) => {
    if (!playing) {
      setNpcColliders([]);
      return;
    }
    const dt = Math.min(delta, 0.05);
    const playerScroll = physicsRef.current.worldScroll;
    colliders.current.length = 0;

    for (let i = 0; i < movingRef.current.length; i++) {
      const bot = movingRef.current[i]!;
      const mesh = meshRefs.current[i];
      if (!mesh) continue;

      if (bot.scroll < playerScroll - EXPLORE_NPC_BEHIND) {
        bot.scroll = exploreNpcRespawnScroll(playerScroll, i);
        bot.phase = Math.random() * 8;
      }
      if (bot.scroll > RIDE_END_SCROLL - 20) {
        bot.scroll = RIDE_SPAWN_SCROLL + 20 + (i % 5) * 15;
      }

      // Mais densidade no mid: um pouco mais rápido no meio do run
      const t =
        (bot.scroll - START_SCROLL) /
        Math.max(1, RIDE_END_SCROLL - START_SCROLL);
      const midBoost = t > 0.25 && t < 0.7 ? 1.15 : t < 0.15 ? 0.85 : 1;
      bot.scroll += bot.speed * midBoost * dt;
      bot.phase += dt;

      const weave =
        Math.sin(bot.scroll * bot.weaveFreq + bot.lane) * bot.weaveAmp;
      const wantX = bot.lane + weave;
      bot.x += (wantX - bot.x) * Math.min(1, 3.2 * dt);
      bot.y = sampleGroundSurfaceY(bot.x, bot.scroll);

      const dx = wantX - bot.x;
      const yawTarget = Math.atan2(dx, 7) * 0.85;
      bot.yaw += (yawTarget - bot.yaw) * Math.min(1, 4 * dt);
      const pulse = npcSinPulse(bot.phase);
      bot.lean +=
        (-bot.yaw * 0.65 + pulse * swing - bot.lean) * Math.min(1, 6 * dt);

      const near =
        bot.scroll > playerScroll - EXPLORE_NPC_BEHIND - 5 &&
        bot.scroll < playerScroll + EXPLORE_NPC_AHEAD;
      mesh.visible = near;
      if (!near) continue;

      mesh.position.set(bot.x, bot.y, -bot.scroll);
      mesh.rotation.set(0.05, bot.yaw, bot.lean);
      colliders.current.push({ x: bot.x, scroll: bot.scroll, radius: 0.85 });
    }

    // Estáticos: só mostrar perto; sem colisão hard (fila visual)
    for (let i = 0; i < EXPLORE_NPC_STATIC.length; i++) {
      const spot = EXPLORE_NPC_STATIC[i]!;
      const mesh = staticRefs.current[i];
      if (!mesh) continue;
      const near = Math.abs(spot.scroll - playerScroll) < 90;
      mesh.visible = near;
      if (!near) continue;
      const y = sampleGroundSurfaceY(spot.x, spot.scroll);
      mesh.position.set(spot.x, y, -spot.scroll);
      mesh.rotation.set(0, spot.yaw, 0);
    }

    setNpcColliders(colliders.current);
  });

  return (
    <group>
      {movingRef.current.map((bot, i) => (
        <group
          key={`mv-${i}`}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          visible={false}
        >
          <SkierMesh color={bot.color} board={bot.board} />
        </group>
      ))}
      {EXPLORE_NPC_STATIC.map((spot, i) => (
        <group
          key={`st-${i}`}
          ref={(el) => {
            staticRefs.current[i] = el;
          }}
          visible={false}
        >
          <SkierMesh color={spot.color} board="#1a1a2e" />
        </group>
      ))}
    </group>
  );
}
