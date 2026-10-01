/**
 * Voo da prancha: decolagem natural em cristas, lançamento de rampa,
 * giro no ar e nota do pouso. Funções puras (testadas).
 */

/** Gravidade no ar (u/s²). */
export const AIR_G = 17;
/** tan do lábio da rampa: vy = velocidade × isso. */
export const KICK_SLOPE = 0.42;
/** Abaixo disso o rider só acompanha o chão (sem decolar em lombada). */
export const TAKEOFF_MIN_SPEED = 9;
/** Quanto o chão precisa "fugir" da parábola para virar voo. */
export const TAKEOFF_DROP = 0.18;
/** Giro da prancha no ar com ← → (rad/s) — 360° em ~1 s. */
export const AIR_SPIN_RATE = 6.5;
/** Freio: velocidade com que a prancha atravessa (rad/s). */
export const BRAKE_TURN_RATE = 7;

/**
 * O chão caiu mais rápido que a gravidade consegue seguir? (crista / lábio)
 * prevY/prevVy: posição e velocidade vertical do rider colado no chão.
 */
export function shouldTakeOff(
  prevY: number,
  prevVy: number,
  groundY: number,
  dt: number,
  speed: number
) {
  if (Math.abs(speed) < TAKEOFF_MIN_SPEED) return false;
  const ballistic = prevY + prevVy * dt - 0.5 * AIR_G * dt * dt;
  return groundY < ballistic - TAKEOFF_DROP;
}

/** Velocidade vertical de saída da rampa (nunca menos que a do chão). */
export function kickVy(speed: number, groundVy: number, saltoMul = 1) {
  return Math.max(groundVy, Math.abs(speed) * KICK_SLOPE * saltoMul);
}

/** Ângulo entre a prancha e o movimento, em [0, π/2] (de costas vale). */
export function boardMisalign(yaw: number, velHeading: number) {
  let d = Math.abs(yaw - velHeading) % Math.PI;
  if (d > Math.PI / 2) d = Math.PI - d;
  return d;
}

export type LandingGrade = "clean" | "shaky" | "slam";

/** misalign em rad; impacto = velocidade vertical relativa ao chão (u/s). */
export function landingGrade(misalign: number, impact: number): LandingGrade {
  if (misalign > 1.15 || impact > 20) return "slam";
  if (misalign > 0.6 || impact > 13) return "shaky";
  return "clean";
}

/** Giro arredondado para 180° (o que conta como manobra). */
export function spinDegrees(totalRad: number) {
  return Math.round(Math.abs(totalRad) / Math.PI) * 180;
}

/** Bônus de manobra: tempo no ar + giro. 0 se não valeu nada. */
export function trickBonus(airTime: number, spinDeg: number, grade: LandingGrade) {
  if (grade === "slam") return 0;
  const air = airTime >= 0.6 ? Math.round(airTime * 20) : 0;
  const spin = spinDeg >= 180 ? Math.round(spinDeg / 8) : 0;
  return Math.round((air + spin) * (grade === "clean" ? 1 : 0.5));
}
