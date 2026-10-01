/**
 * Avalanche que desce atrás do rider. A frente é só um scroll (vale na largura
 * toda da pista): quem para, gira no lugar ou sobe é alcançado.
 */

export const AVALANCHE = {
  /** Solta depois que o rider desce isso a partir da largada. */
  releaseAfter: 60,
  /** Distância inicial atrás do rider. */
  startGap: 90,
  /** Velocidade da frente: base + ganho × progresso da descida (u/s). */
  baseSpeed: 11,
  speedGain: 5,
  /** Longe demais: acelera até voltar a esse gap (fica sempre na jogada). */
  maxGap: 140,
  catchUpSpeed: 24,
  warnGap: 45,
  /** Depois de engolir o rider, a frente recua isso (a partida continua). */
  pushBack: 70,
  xpPenalty: 100,
} as const;

export type AvalancheState = { active: boolean; front: number };

export type AvalancheEvent = "hit" | "warn" | null;

export function stepAvalanche(
  s: AvalancheState,
  riderScroll: number,
  /** 0 = largada, 1 = fim da descida */
  runT: number,
  dt: number
): AvalancheEvent {
  if (!s.active) return null;
  const gap = riderScroll - s.front;
  const speed =
    gap > AVALANCHE.maxGap
      ? AVALANCHE.catchUpSpeed
      : AVALANCHE.baseSpeed + AVALANCHE.speedGain * Math.min(1, Math.max(0, runT));
  s.front += speed * dt;
  const after = riderScroll - s.front;
  if (after <= 0) {
    s.front = riderScroll - AVALANCHE.pushBack;
    return "hit";
  }
  return after < AVALANCHE.warnGap ? "warn" : null;
}
