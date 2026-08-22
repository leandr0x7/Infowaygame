/**
 * Partículas — GMA Wonderlands `particles.yaml`
 * (foco: player_trail / powderblow atrás da prancha).
 */

/** particles.player_trail.* */
export const TRAIL_EMIT_DIST = 0.3;
export const TRAIL_ORIGINAL_SIZE = 0.3;
export const TRAIL_MAX_SIZE = 2.0;
export const TRAIL_ALPHA = 1.0;
export const TRAIL_ALPHA_COLOR = 0.27;
export const TRAIL_TURBULENCE = 30.0;
export const TRAIL_EMIT_VEL = 10.0;
export const TRAIL_TURN_POWER = 5.0;
export const TRAIL_ANIMATION_SPEED = 10.0;
/** emit_size: in0 in1 out0 out1 → tamanho por velocidade normalizada */
export const TRAIL_EMIT_SIZE = {
  in0: 0.1,
  in1: 1.0,
  out0: 0.2,
  out1: 0.5,
} as const;
/** vel_power: in0 in1 out0 out1 → potência de emissão por velocidade */
export const TRAIL_VEL_POWER = {
  in0: 0.1,
  in1: 0.7,
  out0: 0.0,
  out1: 1.0,
} as const;
export const TRAIL_BRAKE_MIN_VEL_RATE = 0.3;
export const TRAIL_BRAKE_VEL_SCALE_A = 10;
export const TRAIL_BRAKE_VEL_SCALE_B = 15;
export const TRAIL_LAND_VEL_SCALE_A = 0.8;
export const TRAIL_LAND_VEL_SCALE_B = 0.9;
export const TRAIL_ENABLED_BREAKING = true;
export const TRAIL_ENABLED_LANDED = true;

/** particles.powderblow.* */
export const POWDERBLOW_SPEED = 50.0;
export const POWDERBLOW_ALPHA = 0.6;
export const POWDERBLOW_SCALE_START = 1.0;
export const POWDERBLOW_SCALE_STOP = 1.5;

/** Escala mundo GMA → nosso (velocidade/tamanho locais). */
export const PARTICLE_WORLD_SCALE = 0.22;

export function remapClamp(
  x: number,
  in0: number,
  in1: number,
  out0: number,
  out1: number
) {
  if (in1 <= in0) return out0;
  const t = Math.max(0, Math.min(1, (x - in0) / (in1 - in0)));
  return out0 + (out1 - out0) * t;
}
