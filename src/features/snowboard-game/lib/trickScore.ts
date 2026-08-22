/**
 * Pontuação de manobras — GMA Wonderlands `trick_score.yaml`
 * (assets/config/_decoded/trick_score.yaml).
 *
 * Fórmula de rotação (padrão GMA):
 *   points = (degrees / degreesParam) * base
 *
 * Rail / press:
 *   points = (length / lengthParam) * base
 */

/** perfect_landing_params: min_fly_time, max_impact_01, max_level_deg, max_theta_deg */
export const PERFECT_LANDING = {
  minFlyTime: 1.5,
  maxImpact01: 0.5,
  maxLevelDeg: 20,
  maxThetaDeg: 20,
} as const;

/** good_landing_params */
export const GOOD_LANDING = {
  minFlyTime: 1.5,
  maxImpact01: 0.75,
  maxLevelDeg: 30,
  maxThetaDeg: 30,
} as const;

export const RAIL_BASE = 400;
export const RAIL_LENGTH = 16;
export const PRESS_BASE = 200;
export const PRESS_LENGTH = 8;

export const SPIN_BASE = 100;
export const SPIN_DEGREES = 1.6;
export const FLIP_BASE = 200;
export const FLIP_DEGREES = 2;
export const ROLL_BASE = 150;
export const ROLL_DEGREES = 2;
export const RODEOMISTY_BASE = 150;
export const RODEOMISTY_DEGREES = 2.4;

export const BONK_SCORE = 400;

/** Pontos por segundo no ar */
export const TRICK_DURATION = 50;
/** Pontos por unidade de deslocamento (ar / grind) */
export const TRICK_LENGTH = 1.5;

export type LandingQuality = "perfect" | "good" | "bail";

export type AirTrickInput = {
  /** Rotação yaw acumulada no ar (rad) */
  spinRad: number;
  /** Rotação pitch acumulada no ar (rad) */
  flipRad: number;
  /** Rotação roll/cork acumulada no ar (rad) */
  rollRad: number;
  /** Tempo de voo (s) */
  flyTime: number;
  /** Impacto normalizado 0–1 (0 = suave) */
  impact01: number;
  /** Erro de level da prancha no pouso (graus) */
  levelDeg: number;
  /** Erro de theta / cork no pouso (graus) */
  thetaDeg: number;
  /** Distância percorrida no ar (unidades mundo) */
  travelLength?: number;
};

export type TrickScoreBreakdown = {
  spin: number;
  flip: number;
  roll: number;
  rodeomisty: number;
  duration: number;
  length: number;
  raw: number;
  quality: LandingQuality;
  /** Pontos finais após multiplicador de pouso (antes do combo do store) */
  points: number;
  label: string;
};

function radToDeg(rad: number) {
  return (Math.abs(rad) * 180) / Math.PI;
}

/** points = (degrees / degreesParam) * base */
export function rotationPoints(degrees: number, base: number, degreesParam: number) {
  if (degreesParam <= 0 || degrees <= 0) return 0;
  return (degrees / degreesParam) * base;
}

export function railPoints(length: number) {
  if (length <= 0) return 0;
  return (length / RAIL_LENGTH) * RAIL_BASE;
}

export function pressPoints(length: number) {
  if (length <= 0) return 0;
  return (length / PRESS_LENGTH) * PRESS_BASE;
}

export function judgeLandingQuality(
  flyTime: number,
  impact01: number,
  levelDeg: number,
  thetaDeg: number,
  opts?: { totalRotDeg?: number }
): LandingQuality {
  const impact = Math.max(0, Math.min(1, impact01));
  const level = Math.abs(levelDeg);
  const theta = Math.abs(thetaDeg);
  const bigTrick = (opts?.totalRotDeg ?? 0) >= 90;

  const anglesPerfect =
    impact <= PERFECT_LANDING.maxImpact01 &&
    level <= PERFECT_LANDING.maxLevelDeg &&
    theta <= PERFECT_LANDING.maxThetaDeg;

  if (anglesPerfect) {
    // Hop curto limpo ainda conta; big air precisa do min_fly_time do yaml
    if (!bigTrick || flyTime >= PERFECT_LANDING.minFlyTime) return "perfect";
    return "good";
  }

  const anglesGood =
    impact <= GOOD_LANDING.maxImpact01 &&
    level <= GOOD_LANDING.maxLevelDeg &&
    theta <= GOOD_LANDING.maxThetaDeg;

  if (anglesGood) {
    if (!bigTrick || flyTime >= GOOD_LANDING.minFlyTime) return "good";
    return "bail";
  }

  return "bail";
}

/** Multiplicador de pouso sobre o raw do trick (não está no yaml; perfect = full). */
export const LANDING_SCORE_MUL: Record<LandingQuality, number> = {
  perfect: 1,
  good: 0.7,
  bail: 0,
};

/**
 * Calcula pontos de manobra aérea com os multiplicadores exatos do yaml.
 * Rodeomisty: bônus quando spin e flip passam de ~90° (eixo diagonal).
 */
export function computeAirTrickScore(input: AirTrickInput): TrickScoreBreakdown {
  const spinDeg = radToDeg(input.spinRad);
  const flipDeg = radToDeg(input.flipRad);
  const rollDeg = radToDeg(input.rollRad);

  const spin = rotationPoints(spinDeg, SPIN_BASE, SPIN_DEGREES);
  const flip = rotationPoints(flipDeg, FLIP_BASE, FLIP_DEGREES);
  const roll = rotationPoints(rollDeg, ROLL_BASE, ROLL_DEGREES);

  const mistyAxis = Math.min(spinDeg, flipDeg);
  const rodeomisty =
    spinDeg >= 90 && flipDeg >= 90
      ? rotationPoints(mistyAxis, RODEOMISTY_BASE, RODEOMISTY_DEGREES)
      : 0;

  const duration = Math.max(0, input.flyTime) * TRICK_DURATION;
  const length = Math.max(0, input.travelLength ?? 0) * TRICK_LENGTH;

  const raw = spin + flip + roll + rodeomisty + duration + length;
  const quality = judgeLandingQuality(
    input.flyTime,
    input.impact01,
    input.levelDeg,
    input.thetaDeg,
    { totalRotDeg: spinDeg + flipDeg + rollDeg }
  );
  const points = Math.round(raw * LANDING_SCORE_MUL[quality]);

  const parts: string[] = [];
  if (spinDeg >= 45) parts.push(`${Math.round(spinDeg)}°`);
  if (flipDeg >= 45) parts.push(flipDeg >= 150 ? "Flip" : "Nose/Tail");
  if (rollDeg >= 45) parts.push("Roll");
  if (rodeomisty > 0) parts.push("Misty");

  let label: string;
  if (quality === "bail") label = "Bail!";
  else if (parts.length === 0) label = quality === "perfect" ? "Clean!" : "Shaky";
  else
    label = `${quality === "perfect" ? "Perfect" : "Good"} ${parts.join(" + ")} +${points}`;

  return {
    spin,
    flip,
    roll,
    rodeomisty,
    duration,
    length,
    raw,
    quality,
    points,
    label,
  };
}

/** Ângulo em [−π, π] — erro até a base “flat” */
export function wrapPi(a: number) {
  return ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

/** Impacto de pouso (vel. vertical) → 0–1 no espírito do yaml (max_impact 01). */
export function impactTo01(impactVel: number, softCap = 16) {
  return Math.max(0, Math.min(1, Math.abs(impactVel) / softCap));
}
