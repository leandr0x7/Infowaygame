/**
 * Descida no referencial da prancha: f = ao longo do nariz, l = lateral.
 * Sem motor: só a gravidade projetada no terreno acelera; atrito da neve
 * (constante) + arrasto do ar (∝ v²) dão velocidade terminal, e no plano a
 * prancha para sozinha. A borda segura a lateral — em carve o movimento é
 * redirecionado para o nariz com pouca perda (nunca ganho); atravessada
 * (hockey stop) a velocidade se perde.
 */

export const SLOPE_GRAVITY = 14;
export const SNOW_MU = 0.07;
export const AIR_DRAG_K = 0.009;
export const TUCK_DRAG_MUL = 0.6;
export const EDGE_GRIP = 8;
export const EDGE_GRIP_BRAKE = 2.5;
/** Fração do que a borda segura que continua como velocidade (resto é perda da curva). */
export const CARVE_KEEP = 0.9;
export const BRAKE_DECEL = 9;
export const HOCKEY_DECEL = 6;
/** Giro da prancha (rad/s) — 180° em ~1.1 s. */
export const TURN_RATE = 2.8;
export const TURN_RESPONSE = 7;

export type BoardVel = { f: number; l: number };

export function stepGround(
  v: BoardVel,
  /** Gravidade no plano do terreno, já no referencial da prancha. */
  gF: number,
  gL: number,
  o: {
    edgeGrip: number;
    /** Desaceleração constante (atrito da neve + freios). */
    decel: number;
    /** Coef. do arrasto ∝ v². */
    drag: number;
    /** Empurrão no nariz (rebolada). */
    push: number;
  },
  dt: number
) {
  v.f += gF * dt;
  v.l += gL * dt;

  const sp0 = Math.hypot(v.f, v.l);
  const sideslip = sp0 > 0.3 ? Math.abs(v.l) / sp0 : 0;
  const l2 = v.l * Math.exp(-o.edgeGrip * dt);
  const shed = Math.abs(v.l) - Math.abs(l2);
  // Redireciona sem criar energia: |v| só perde (a fração não mantida do que a borda segurou)
  const keep = sp0 - shed * (1 - CARVE_KEEP * (1 - sideslip));
  v.f = Math.sign(v.f || 1) * Math.sqrt(Math.max(0, keep * keep - l2 * l2));
  v.l = l2;

  const sp = Math.hypot(v.f, v.l);
  if (sp > 1e-4) {
    const k = Math.max(0, sp - (o.decel + o.drag * sp * sp) * dt) / sp;
    v.f *= k;
    v.l *= k;
  }
  v.f += o.push * dt;
  return sideslip;
}
