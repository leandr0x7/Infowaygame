/**
 * Layout de HUD — GMA Wonderlands
 * `minimap_modern.yaml` · `challenge_hud.yaml` · `gui.yaml`
 *
 * Coordenadas normalizadas 0…1 (origem canto superior esquerdo).
 */

/** Converte fração da viewport → CSS % */
export function hudPct(n: number) {
  return `${(n * 100).toFixed(2)}%`;
}

export function rgb01(r: number, g: number, b: number, a = 1) {
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
}

/* ——— minimap_modern.yaml ——— */
export const MINIMAP = {
  heightMul: 0.6,
  fovDefault: 60,
  zoomOffsetMul: 0.2,
  zoomSpeed: 80,
  iconShadowScale: 1.25,
  iconShadowAlpha: 0.2,
  iconLiftSize: 0.75,
  iconChallengeSize: 1,
  /** painel esquerdo */
  xLeft01: 0.25,
  alphaLeft: 0.7,
  colorLeft: rgb01(0, 0, 0, 0.7),
  colorLeftLine: rgb01(0, 0, 0, 0.2),
  leftStartCursor: { x: 0.04, y: 0.03 },
  leftHeightMul: 0.7,
  leftBkgAlpha: 0.25,
  leftBkgRgbMul: rgb01(0.8, 0.9, 1.0, 1),
  leftBkgScale: { x: 1.0, y: 1.2 },
  /** pista no mapa */
  pisteColor: rgb01(0.1, 0.7, 0.1, 0.3),
  pisteWidth: 4,
  featureSpotEdge: rgb01(0.2, 0.2, 0.9, 0.3),
  featureSpotFill: rgb01(0.2, 0.2, 0.9, 0.15),
  featureSpotFlagSize: 1.9,
  /** tipografia lateral */
  sceneNameHeight01: 0.1,
  sceneNameColor: rgb01(0.95, 0.97, 0.9),
  row0Height01: 0.03,
  row0Color: rgb01(1, 0.5, 0.5),
  row1Height01: 0.07,
  row1Color: rgb01(0.95, 0.97, 0.9),
  listHeight01: 0.05,
  listColor: rgb01(0.6, 0.7, 0.8),
  /** barra inferior do mapa aberto */
  lowerCenter: { x: 0.5, y: 0.92 },
  lowerCenterSize: { w: 0.3, h: 0.1 },
  lowerCenterAlpha: 0.6,
} as const;

/** Tamanho do minimapa HUD (vh × height_mul, limitado) */
export const MINIMAP_HUD = {
  /** ~height_mul * 0.6 da viewport → rem aproximado */
  widthRem: 6.4 * MINIMAP.leftBkgScale.x,
  heightRem: 7.4 * MINIMAP.heightMul * MINIMAP.leftBkgScale.y,
  top: MINIMAP.leftStartCursor.y,
  left: MINIMAP.leftStartCursor.x,
} as const;

/* ——— challenge_hud.yaml ——— */
export const CHALLENGE_HUD = {
  rollingCounterTime: 0.2,
  textHeight: 0.035,
  valHeight: 0.04,
  colorCompleted: rgb01(1, 1, 0),
  colorPositive: rgb01(0.8, 1, 0.6),
  colorNegative: rgb01(1, 0, 0),
  colorNeutral: rgb01(1, 1, 1),
  /** grupos topo-direita (txt / val) — espaçados p/ desktop */
  grp: [
    { txt: { x: 0.78, y: 0.025 }, val: { x: 0.78, y: 0.065 } },
    { txt: { x: 0.89, y: 0.025 }, val: { x: 0.89, y: 0.065 } },
    { txt: { x: 0.78, y: 0.12 }, val: { x: 0.78, y: 0.16 } },
    { txt: { x: 0.89, y: 0.12 }, val: { x: 0.89, y: 0.16 } },
    { txt: { x: 0.78, y: 0.215 }, val: { x: 0.78, y: 0.255 } },
    { txt: { x: 0.89, y: 0.215 }, val: { x: 0.89, y: 0.255 } },
  ] as const,
  /** freeride_grp: target→0, time_left→1, current→2 */
  freerideSlots: { target: 0, timeLeft: 1, current: 2 } as const,
  /** vel_grp */
  velSlots: { currentAvg: 0, target: 1, timeLeft: 2 } as const,
  trickText: {
    start: { x: 0.7, y: 0.25 },
    stop: { x: 0.85, y: 0.15 },
    interpSec: 1.5,
    largeHeight: 0.07,
    smallHeight: 0.05,
  },
  flowTexts: {
    start: { x: 0.01, y: 0.015 },
    stop: { x: 0.01, y: 0.015 },
    textHeightMul: 0.65,
    textOffsetY: 0.035,
    bkgRectScale: { x: 1.05, y: 1.32 },
  },
  distanceTexts: { x: 0.6, y: 0.15 },
} as const;

/* ——— gui.yaml (ingame) ——— */
export const INGAME_GUI = {
  hudPos: { x: 0.985, y: 0 },
  hudPady: 0.035,
  hudFontSz: 0.025,
  hudColor: rgb01(1, 1, 1),
  quickmenuInterpolation: 5,
  quickmenuSpacing: { x: 0.007, y: 0.025 },
  quickmenuOffset: { x: -0.2, y: 0 },
  quickmenuCorrection: { x: -0.007, y: 0 },
  hotkeyTip: { x: 0.985, y: 0.035, pady: 0.035 },
  hotkeyFontSz: 0.025,
  ingameButton: {
    pos: { x: 0.5, y: 0.85 },
    fontSz: 0.04,
    objectSz: 0.035,
    color: rgb01(1, 1, 0.8),
  },
  trickList: {
    maxNum: 8,
    alpha: 0.6,
    cursorStart: { x: 0.92, y: 0.15 },
    nameHeight: 0.02,
    scoreHeight: 0.03,
    lineSpacing: 0.03,
    horSpacing: 0.01,
    colorA: rgb01(1, 1, 1),
    colorB: rgb01(1, 1, 0.8),
    scoreYOffset: -0.006,
  },
} as const;

/** Tamanho tipográfico em rem a partir de height01 (~viewport height) */
export function fontFromHeight01(h01: number, base = 16) {
  // 0.025 → ~0.9rem em tela 800px; escala suave
  return `${Math.max(0.65, h01 * 28).toFixed(2)}rem`;
}
