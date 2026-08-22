/**
 * Elementos in-game — GMA Wonderlands `ingame_elements.yaml`
 * (textos de HUD + botões de partida; obstáculos de pista são PathHazards).
 */

export function rgb01(r: number, g: number, b: number, a = 1) {
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
}

export const INGAME_TEXT = {
  upperLeftNeg: rgb01(1, 0.4, 0.4),
  upperLeftPos: { x: 0.05, y: 0.036 },
  upperLeftH: 0.045,
  unlockColor: rgb01(1, 1, 0.9, 0.7),
  unlockSpeed: 0.5,
  infoHeaderLineHeight: 2.0,
  infoTextLineHeight: 1.2,
  infoBkg: rgb01(1, 1, 1, 0.4),
  infoText: rgb01(1, 1, 0.95),
  infoBkgScale: { x: 1.6, y: 4 },
} as const;

/** playbuttons.* — posições normalizadas (phone). */
export const PLAY_BUTTONS = {
  skipoles: { x: 0.1, y: 0.72, height: 0.14 },
  weapons: { x: 0.1, y: 0.4, height: 0.11 },
  rewind: { x: 0.03, y: 0.055, size: 0.15 },
  menu: { x: 0.96, y: 0.06, size: 0.1 },
  settings: { x: 0.86, y: 0.06, size: 0.12 },
  menuAlpha: 0.7,
  playScale: 0.9,
  settingsScale: 0.75,
  rewindScale: 1.1,
  minimapScale: 0.8,
} as const;

/** Densidade / raio de obstáculos de pista (PathHazards). */
export const PATH_HAZARDS = {
  /** espaçamento médio ao longo do scroll */
  spacing: 38,
  hitRadius: 1.65,
  speedPenalty: 4.2,
  flowPenalty: 0.08,
  types: ["rock", "fence", "banner", "snowbank"] as const,
} as const;

export type PathHazardKind = (typeof PATH_HAZARDS.types)[number];
