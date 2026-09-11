/**
 * Avalanche — eventos de perigo ao longo da descida Glacier.
 * Visual + colisão; não altera heightmap.
 */

import { DESCENT_ONLY, GLACIER_DRESSING, START_SCROLL } from "../constants";

export const AVALANCHE_ACTIVE = GLACIER_DRESSING;

export type AvalancheSide = -1 | 1;

export type AvalancheEventDef = {
  /** Scroll onde a frente da avalanche atravessa a pista */
  triggerScroll: number;
  /** De qual parede desce (−1 esq / +1 dir) */
  side: AvalancheSide;
};

/** Dois eventos espaçados na corrida (~480u). */
export const AVALANCHE_EVENTS: AvalancheEventDef[] = [
  { triggerScroll: START_SCROLL + 155, side: 1 },
  { triggerScroll: START_SCROLL + 320, side: -1 },
];

export const AVALANCHE = {
  /** Antecedência em scroll para aviso */
  warnLead: 32,
  /** Espessura da zona de perigo no eixo da descida */
  bandDepth: 26,
  /** Duração do slide ativo (s) */
  slideSec: 3.4,
  /** Partículas (DESCENT_ONLY = mais leve) */
  particleCount: DESCENT_ONLY ? 72 : 120,
  clumpCount: DESCENT_ONLY ? 6 : 10,
  speedPenalty: 9.5,
  flowPenalty: 0.22,
  timePenalty: 2.5,
  /** Meia-largura lateral da zona de impacto em torno do centro da pista */
  hitHalfWidth: 11,
  /** Escape: sair para o lado oposto à origem reduz hit */
  escapeHalf: 0.62,
  cooldownSec: 0.9,
} as const;
