/**
 * Física do jogador — constantes exatas de GMA Wonderlands `player.yaml`
 * (assets/config/_decoded/player.yaml).
 *
 * Hook leve: expõe os mesmos números para o loop em `useSnowboardPhysics`.
 */

import { useMemo } from "react";

/** player.turn_around_speed */
export const TURN_AROUND_SPEED = 800;
/** player.ground_pull_force */
export const GROUND_PULL_FORCE = 5;
/** player.jump_strenght (grafia do original) */
export const JUMP_STRENGTH = 4.0;
/** player.breaking.power */
export const BREAKING_POWER = 2.5;
/** player.turn.ground_deceleration */
export const GROUND_DECELERATION = 150;
/** player.turn.ground_max_rad */
export const TURN_GROUND_MAX_RAD = 4;
/** player.air_friction */
export const AIR_FRICTION = 0.006;
/** player.ground_friction.base */
export const GROUND_FRICTION_BASE = 1;
/** player.spin.acceleration / deceleration */
export const SPIN_ACCELERATION = 10;
export const SPIN_DECELERATION = 15;
/** player.flip.acceleration / deceleration */
export const FLIP_ACCELERATION = 8;
export const FLIP_DECELERATION = 8;
/** player.roll.* */
export const ROLL_ACCELERATION = 8;
export const ROLL_DECELERATION = 8;
/** player.radius */
export const PLAYER_RADIUS = 0.3;
/** player.frame_interpolation */
export const FRAME_INTERPOLATION = 10;
/** player.deltatime (referência do engine original) */
export const PLAYER_FIXED_DT = 0.003;

/** turn_around_speed (graus/s) → rad/s */
export function turnAroundRadPerSec(speedDeg = TURN_AROUND_SPEED) {
  return (speedDeg * Math.PI) / 180;
}

export type PlayerPhysicsConfig = {
  turnAroundSpeed: number;
  turnAroundRadPerSec: number;
  groundPullForce: number;
  jumpStrength: number;
  breakingPower: number;
  groundDeceleration: number;
  turnGroundMaxRad: number;
  airFriction: number;
  groundFrictionBase: number;
  spinAcceleration: number;
  spinDeceleration: number;
  flipAcceleration: number;
  flipDeceleration: number;
};

const PLAYER_PHYSICS: PlayerPhysicsConfig = {
  turnAroundSpeed: TURN_AROUND_SPEED,
  turnAroundRadPerSec: turnAroundRadPerSec(),
  groundPullForce: GROUND_PULL_FORCE,
  jumpStrength: JUMP_STRENGTH,
  breakingPower: BREAKING_POWER,
  groundDeceleration: GROUND_DECELERATION,
  turnGroundMaxRad: TURN_GROUND_MAX_RAD,
  airFriction: AIR_FRICTION,
  groundFrictionBase: GROUND_FRICTION_BASE,
  spinAcceleration: SPIN_ACCELERATION,
  spinDeceleration: SPIN_DECELERATION,
  flipAcceleration: FLIP_ACCELERATION,
  flipDeceleration: FLIP_DECELERATION,
};

/** Hook de leitura das constantes GMA (estável entre renders). */
export function usePlayerPhysics(): PlayerPhysicsConfig {
  return useMemo(() => PLAYER_PHYSICS, []);
}

export default usePlayerPhysics;
