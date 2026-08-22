"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  PISTE_HALF_WIDTH,
  RUN_FINISH_SCROLL,
  SCENERY_LIGHT,
  SPEED_TO_KMH,
  START_SCROLL,
} from "../constants";
import {
  AI_GRAVITY,
  AI_SPEED,
  GROOMER_ROTATION,
  GROOMER_SPEED,
  NPC_LEG_SPEED,
  NPC_SCALE_HUMAN,
  NPC_SPEED,
  NPC_STOP_FWDTHETA_AMP,
  NPC_STOP_FWDTHETA_SPEED,
  NPC_STOP_LEAN_AMP,
  NPC_STOP_LEAN_SPEED,
  NPC_SWING_DEG_SKIER,
  NPC_SWING_SPEED,
  NPC_TUMBLE_START_SPEED_KMH,
  npcSinPulse,
  type NpcKind,
  type NpcRoute,
} from "../lib/npc";
import {
  sampleHeightFast,
  sampleNormal,
  samplePisteCenterX,
  samplePisteHalfAt,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { useCastShadows } from "../useShadowQuality";

const BOT_COUNT = SCENERY_LIGHT ? 2 : 5;
const GROOMER_COUNT = SCENERY_LIGHT ? 0 : 1;
/** Distância (hmZ) à frente/atrás do player para reciclar */
const AHEAD = 95;
const BEHIND = 28;

type BotState = {
  kind: NpcKind;
  scroll: number;
  x: number;
  y: number;
  yaw: number;
  lean: number;
  pitch: number;
  speed: number;
  airY: number;
  vy: number;
  phase: number;
  route: NpcRoute;
  color: string;
  board: string;
};

const SKIER_COLORS = ["#e85d4c", "#3d8bfd", "#f0c14a", "#6bcb77", "#c77dff"];
const BOARD_COLORS = ["#1a1a2e", "#e8f1f8", "#ff6b35", "#2d6a4f"];

function makeRoute(i: number): NpcRoute {
  const lane = ((i % 5) - 2) * 0.28;
  return {
    lane,
    weaveAmp: 2.2 + (i % 3) * 0.9,
    weaveFreq: 0.018 + (i % 4) * 0.004,
    speedMul: 0.82 + (i % 5) * 0.08,
  };
}

function blankBot(i: number, kind: NpcKind, scroll0: number): BotState {
  const route = makeRoute(i);
  return {
    kind,
    scroll: scroll0,
    x: 0,
    y: 0,
    yaw: 0,
    lean: 0,
    pitch: 0,
    speed: kind === "groomer" ? GROOMER_SPEED : NPC_SPEED * route.speedMul,
    airY: 0,
    vy: 0,
    phase: i * 1.7,
    route,
    color: SKIER_COLORS[i % SKIER_COLORS.length]!,
    board: BOARD_COLORS[i % BOARD_COLORS.length]!,
  };
}

function targetX(scroll: number, route: NpcRoute, kind: NpcKind) {
  const center = samplePisteCenterX(scroll);
  const half = samplePisteHalfAt(scroll);
  const weave = Math.sin(scroll * route.weaveFreq + route.lane * 4) * route.weaveAmp;
  const laneX = route.lane * half * (kind === "groomer" ? 0.92 : 0.55);
  return center + laneX + weave;
}

/** Skier low-poly barato (sem GLB extra). */
function SkierMesh({
  color,
  board,
  scale,
}: {
  color: string;
  board: string;
  scale: number;
}) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.55, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial color="#f2d0b0" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.28, 0.07, 1.15]} />
        <meshStandardMaterial color={board} roughness={0.55} flatShading />
      </mesh>
    </group>
  );
}

function GroomerMesh({ scale }: { scale: number }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[1.4, 0.7, 2.2]} />
        <meshStandardMaterial color="#c45c26" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 1.05, -0.2]} castShadow>
        <boxGeometry args={[1.1, 0.55, 1.2]} />
        <meshStandardMaterial color="#f0c14a" roughness={0.65} flatShading />
      </mesh>
    </group>
  );
}

/**
 * Bots que descem a montanha em rotas simples (npc.yaml).
 * Velocidade / gravidade / swing / escala do original.
 */
export function MountainNpcs({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const cast = useCastShadows();
  const groupRef = useRef<THREE.Group>(null!);
  const bots = useRef<BotState[]>(
    (() => {
      const list: BotState[] = [];
      for (let i = 0; i < BOT_COUNT; i++) {
        list.push(
          blankBot(i, "skier", START_SCROLL + 40 + i * 36 + (i % 2) * 12)
        );
      }
      for (let i = 0; i < GROOMER_COUNT; i++) {
        list.push(
          blankBot(BOT_COUNT + i, "groomer", START_SCROLL + 70 + i * 80)
        );
      }
      return list;
    })()
  );
  const meshes = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, delta) => {
    if (!playing || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const playerScroll = physicsRef.current.worldScroll;
    const swingRad = (NPC_SWING_DEG_SKIER * Math.PI) / 180;

    for (let i = 0; i < bots.current.length; i++) {
      const bot = bots.current[i]!;
      const mesh = meshes.current[i];
      if (!mesh) continue;

      // Recicla atrás do player → respawn à frente
      if (bot.scroll < playerScroll - BEHIND) {
        bot.scroll = playerScroll + AHEAD * 0.55 + (i % 4) * 18;
        bot.airY = 0;
        bot.vy = 0;
        bot.phase = Math.random() * 10;
      }
      if (bot.scroll > RUN_FINISH_SCROLL - 6) {
        bot.scroll = START_SCROLL + 30 + (i % 5) * 20;
        bot.airY = 0;
        bot.vy = 0;
      }

      const baseSpeed =
        bot.kind === "groomer" ? GROOMER_SPEED : NPC_SPEED * bot.route.speedMul;
      // AI: tende a ai.speed; pequena variação com o desnível
      const n = sampleNormal(bot.x || 0, bot.scroll);
      const slopePull = Math.max(0, -n.z) * 4;
      const targetSpeed =
        bot.kind === "groomer"
          ? GROOMER_SPEED
          : Math.min(AI_SPEED * 1.35, baseSpeed + slopePull);
      bot.speed += (targetSpeed - bot.speed) * Math.min(1, 1.8 * dt);

      // Avanço downhill (hmZ ↑)
      bot.scroll += bot.speed * dt;
      bot.phase += dt;

      const wantX = targetX(bot.scroll, bot.route, bot.kind);
      const follow = bot.kind === "groomer" ? GROOMER_ROTATION * 0.55 : 3.2;
      bot.x += (wantX - bot.x) * Math.min(1, follow * dt);

      const ground = sampleHeightFast(bot.x, bot.scroll);
      const kmh = bot.speed * SPEED_TO_KMH;
      // tumble só em velocidades absurdas (yaml 200 km/h) — quase nunca
      if (kmh >= NPC_TUMBLE_START_SPEED_KMH && bot.airY <= 0) {
        bot.vy = 2.5;
        bot.airY = 0.05;
      }

      if (bot.airY > 0 || bot.vy > 0) {
        bot.vy -= AI_GRAVITY * dt;
        bot.airY += bot.vy * dt;
        if (bot.airY <= 0) {
          bot.airY = 0;
          bot.vy = 0;
        }
      }
      bot.y = ground + bot.airY;

      const dx = wantX - bot.x;
      const yawTarget =
        bot.kind === "groomer"
          ? Math.atan2(dx, 8) * 0.4
          : Math.atan2(dx, 6) * 0.85;
      bot.yaw += (yawTarget - bot.yaw) * Math.min(1, 4 * dt);

      const pulse = npcSinPulse(bot.phase, NPC_SWING_SPEED);
      const leg = npcSinPulse(bot.phase * (NPC_LEG_SPEED / NPC_SWING_SPEED), NPC_LEG_SPEED);
      const moving = bot.speed > 1.2;
      const leanTarget = moving
        ? -bot.yaw * 0.7 + pulse * swingRad
        : Math.sin(bot.phase * NPC_STOP_LEAN_SPEED) * NPC_STOP_LEAN_AMP * 8;
      bot.lean += (leanTarget - bot.lean) * Math.min(1, 6 * dt);

      const pitchTarget = moving
        ? 0.04 + leg * swingRad * 0.35
        : Math.sin(bot.phase * NPC_STOP_FWDTHETA_SPEED) * NPC_STOP_FWDTHETA_AMP;
      bot.pitch += (pitchTarget - bot.pitch) * Math.min(1, 5 * dt);

      // three.js: player em z=0, scroll relativo
      const threeZ = -(bot.scroll - playerScroll);
      const onMountain =
        bot.scroll >= START_SCROLL - 10 && bot.scroll <= RUN_FINISH_SCROLL + 20;
      const near =
        threeZ < AHEAD && threeZ > -BEHIND - 10 && Math.abs(bot.x) < PISTE_HALF_WIDTH * 3;
      mesh.visible = onMountain && near;
      if (!mesh.visible) continue;

      mesh.position.set(bot.x, bot.y, threeZ);
      // Alinha um pouco ao normal da neve
      const nn = sampleNormal(bot.x, bot.scroll);
      mesh.rotation.set(
        bot.pitch + Math.atan2(nn.z, nn.y) * 0.35,
        bot.yaw,
        bot.lean + Math.atan2(-nn.x, nn.y) * 0.4
      );
    }
  });

  const scale = 0.92 * NPC_SCALE_HUMAN;

  return (
    <group ref={groupRef}>
      {bots.current.map((bot, i) => (
        <group
          key={`npc-${i}`}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          visible={false}
        >
          {bot.kind === "groomer" ? (
            <GroomerMesh scale={scale * 0.85} />
          ) : (
            <SkierMesh color={bot.color} board={bot.board} scale={scale} />
          )}
          {cast && bot.kind === "skier" ? (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
              <circleGeometry args={[0.45, 10]} />
              <meshStandardMaterial color="#000000" transparent opacity={0.12} />
            </mesh>
          ) : null}
        </group>
      ))}
    </group>
  );
}
