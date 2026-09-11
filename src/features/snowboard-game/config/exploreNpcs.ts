import {
  RIDE_END_SCROLL,
  RIDE_SPAWN_SCROLL,
  RUN_FINISH_SCROLL,
  START_SCROLL,
} from "../constants";

/** Lanes laterais (metros) — fora do eixo central limpo. */
export const EXPLORE_NPC_LANES = [-5.2, -3.1, 2.8, 4.6, -4.0, 3.4] as const;

export const EXPLORE_NPC_MOVING = 6;
export const EXPLORE_NPC_SPEED_BASE = 11;
export const EXPLORE_NPC_SPEED_SPREAD = 3.5;

/** Recicla quando fica atrás do player. */
export const EXPLORE_NPC_BEHIND = 35;
export const EXPLORE_NPC_AHEAD = 110;

export type StaticNpcSpot = {
  x: number;
  scroll: number;
  yaw: number;
  color: string;
};

/** Parados na vila / fila do lift (scroll alto = base). */
export const EXPLORE_NPC_STATIC: StaticNpcSpot[] = [
  { x: 12, scroll: RUN_FINISH_SCROLL - 55, yaw: -0.4, color: "#e85d4c" },
  { x: 14.5, scroll: RUN_FINISH_SCROLL - 48, yaw: 0.2, color: "#3d8bfd" },
  { x: 11, scroll: RUN_FINISH_SCROLL - 62, yaw: 2.8, color: "#f0c14a" },
  { x: 8, scroll: RUN_FINISH_SCROLL - 70, yaw: 0.1, color: "#6bcb77" },
  { x: -7, scroll: RUN_FINISH_SCROLL - 58, yaw: 1.2, color: "#c77dff" },
  { x: 16, scroll: RUN_FINISH_SCROLL - 42, yaw: -1.1, color: "#ff6b35" },
];

export function exploreNpcSpawnScroll(i: number): number {
  return (
    RIDE_SPAWN_SCROLL +
    25 +
    i * ((RUN_FINISH_SCROLL - RIDE_SPAWN_SCROLL - 80) / EXPLORE_NPC_MOVING) +
    (i % 2) * 18
  );
}

export function exploreNpcRespawnScroll(playerScroll: number, i: number): number {
  const ahead =
    playerScroll +
    EXPLORE_NPC_AHEAD * 0.45 +
    (i % 4) * 22 +
    Math.random() * 12;
  return Math.min(ahead, RIDE_END_SCROLL - 30);
}

export { START_SCROLL };
