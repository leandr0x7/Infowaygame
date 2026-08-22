/**
 * NPCs / AI — GMA Wonderlands `npc.yaml`
 * (assets/config/_decoded/npc.yaml).
 */

/** ai.speed / npc.speed */
export const AI_SPEED = 10;
export const NPC_SPEED = 10;
/** ai.gravity */
export const AI_GRAVITY = 20;

/** npc.groomer.* */
export const GROOMER_SPEED = 5;
export const GROOMER_ROTATION = 2;

/** Animação de pernas / balanceio */
export const NPC_LEG_SPEED = 3;
export const NPC_SWING_SPEED = 3;
export const NPC_SWING_DEG_ANIMAL = 5;
export const NPC_SWING_DEG_SKIER = 2;

/** Queda / tumble (km/h do original) */
export const NPC_TUMBLE_START_SPEED_KMH = 200;

export const NPC_SINPULSE_TYPE = "a" as const;
export const NPC_SINPULSE_EXP = 4;

/** npc.stop.* — idle / freio visual */
export const NPC_STOP_LEAN_AMP = 0.01;
export const NPC_STOP_LEAN_SPEED = 1.5;
export const NPC_STOP_FWDTHETA_AMP = 0.1;
export const NPC_STOP_FWDTHETA_SPEED = 1.5;

/** Escala dos modelos */
export const NPC_SCALE_NPC = 1.33;
export const NPC_SCALE_HUMAN = 1.33;

export type NpcKind = "skier" | "groomer";

export type NpcRoute = {
  /** Faixa lateral (−1…1) relativa à meia-largura da pista */
  lane: number;
  /** Amplitude do S-carve na rota */
  weaveAmp: number;
  /** Frequência do weave ao longo do scroll */
  weaveFreq: number;
  /** Multiplicador de velocidade (variação entre bots) */
  speedMul: number;
};

/** Pulsação senoide estilo GMA (sinpulse_type a, exp 4). */
export function npcSinPulse(t: number, speed = NPC_SWING_SPEED) {
  const s = Math.sin(t * speed);
  const a = Math.abs(s);
  return Math.sign(s) * Math.pow(a, NPC_SINPULSE_EXP);
}
