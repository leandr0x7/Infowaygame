/**
 * Voo da prancha: decolagem natural em cristas, lançamento de rampa,
 * giro no ar e nota do pouso. Funções puras (testadas).
 */

/** Gravidade no ar (u/s²) — um pouco menor que a da encosta: salto flutua. */
export const AIR_G = 14;
/** tan do lábio da rampa: vy = velocidade × isso. */
export const KICK_SLOPE = 0.3;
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

/**
 * misalign em rad; impacto = velocidade vertical relativa ao chão (u/s);
 * flipMis = quanto o corpo ficou fora de "em pé" (mortal incompleto).
 */
export function landingGrade(misalign: number, impact: number, flipMis = 0): LandingGrade {
  if (misalign > 1.15 || impact > 24 || flipMis > 0.9) return "slam";
  if (misalign > 0.6 || impact > 16 || flipMis > 0.4) return "shaky";
  return "clean";
}

/** Giro arredondado para 180° (o que conta como manobra). */
export function spinDegrees(totalRad: number) {
  return Math.round(Math.abs(totalRad) / Math.PI) * 180;
}

/**
 * Pulinho (ollie): só empurra para CIMA — não cria velocidade para a frente.
 * 4.6 u/s com AIR_G 14 ≈ 0.65 s no ar e ~0.75 de altura.
 */
export const HOP_VY = 4.6;
/** Devagar, a tremida também empurra (pé de trás) para sair do plano. */
export const PUSH_BELOW_SPEED = 5;
export const PUSH_SPEED = 2.5;
/** Tremida = toque curto num lado (≤ 0.3 s) e logo o outro (≤ 0.25 s depois). */
export const FLICK_TAP_MAX = 0.3;
export const FLICK_GAP_MAX = 0.25;

/**
 * Tremida: arrastar rápido para um lado e para o outro faz a prancha dar um
 * pulinho. Curva normal (segurar ~0.6–1 s) nunca conta. gap < 0 = sobreposto.
 */
export function isFlick(tapSec: number, gapSec: number) {
  return tapSec > 0 && tapSec <= FLICK_TAP_MAX && gapSec <= FLICK_GAP_MAX;
}

/** Mortal (rad/s) — uma volta em ~0.9 s. */
export const FLIP_SPEED = 7;
/** Grab conta como manobra a partir deste tempo segurando (s). */
export const GRAB_MIN_SEC = 0.3;

const TAU = Math.PI * 2;

/** Mortais completos (arredonda para a volta mais próxima). */
export function flipTurns(totalRad: number) {
  return Math.round(Math.abs(totalRad) / TAU);
}

/** Quanto o corpo está fora de "em pé" (rad, 0…π). */
export function flipMisalign(totalRad: number) {
  const r = Math.abs(totalRad) % TAU;
  return Math.min(r, TAU - r);
}

/** Próxima volta completa a partir de x, no sentido dir. */
export function nextTurn(x: number, dir: 1 | -1) {
  return dir > 0
    ? (Math.floor(x / TAU + 1e-6) + 1) * TAU
    : (Math.ceil(x / TAU - 1e-6) - 1) * TAU;
}

/** Giro que falta para a prancha ficar de frente ou de costas para o movimento. */
export function spinToAlign(yaw: number, velHeading: number) {
  let d = (velHeading - yaw) % Math.PI;
  if (d > Math.PI / 2) d -= Math.PI;
  if (d < -Math.PI / 2) d += Math.PI;
  return d;
}

const VEZES: Record<number, string> = { 2: "Duplo", 3: "Triplo", 4: "Quádruplo" };

/** Nome da manobra: "Backflip + 360 + Grab". flipRad > 0 = para a frente. */
export function trickName(spinDeg: number, flipRad: number, grabSec: number) {
  const parts: string[] = [];
  const flips = flipTurns(flipRad);
  if (flips > 0) {
    const tipo = flipRad > 0 ? "Frontflip" : "Backflip";
    parts.push(flips > 1 ? `${VEZES[flips] ?? `${flips}x`} ${tipo}` : tipo);
  }
  if (spinDeg >= 180) parts.push(String(spinDeg));
  if (grabSec >= GRAB_MIN_SEC) parts.push("Grab");
  return parts.join(" + ");
}

/**
 * Bônus de manobra: tempo no ar + giro + mortais + grab. Misturar manobras
 * diferentes no mesmo salto multiplica. 0 se não valeu nada.
 */
export function trickBonus(
  airTime: number,
  spinDeg: number,
  grade: LandingGrade,
  flips = 0,
  grabSec = 0
) {
  if (grade === "slam") return 0;
  const air = airTime >= 0.6 ? Math.round(airTime * 20) : 0;
  const spin = spinDeg >= 180 ? Math.round(spinDeg / 8) : 0;
  const flip = flips * 60;
  const grab = grabSec >= GRAB_MIN_SEC ? Math.round(grabSec * 30) : 0;
  const tipos = [spin, flip, grab].filter((n) => n > 0).length;
  const mistura = tipos > 1 ? 1 + 0.25 * (tipos - 1) : 1;
  return Math.round((air + spin + flip + grab) * mistura * (grade === "clean" ? 1 : 0.5));
}
