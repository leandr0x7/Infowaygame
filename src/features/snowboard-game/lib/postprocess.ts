import { GLACIER_DRESSING } from "../constants";

/**
 * Pós-processamento + skybox — GMA Wonderlands
 *
 * Fontes exatas:
 * - `postprocess.yaml` — skybox_idx, clear_color.*, background_sphere
 * - `scene_skyboxes.yaml` — mapeamento de cenas → skybox
 * - `render.yaml` — filmgrain, chromatic, depthblur, fog, snowbling highlight
 * - `lightenv_color_adjustment.yaml` — grade ambient/sky/sun / t.*
 */

/** DEFINE_STRING_VIEW order */
export const SKYBOX_IDS = [
  "above_clouds0",
  "above_clouds1",
  "hills",
  "mountains",
  "sea_1",
] as const;

export type SkyboxId = (typeof SKYBOX_IDS)[number];

/** postprocess.skybox_idx: 3 → mountains */
export const POSTPROCESS_SKYBOX_IDX = 3;
export const ACTIVE_SKYBOX: SkyboxId = SKYBOX_IDS[POSTPROCESS_SKYBOX_IDX]!;

export const SCENE_SKYBOXES: Record<string, SkyboxId> = {
  hirschalm: "mountains",
  waldtal: "hills",
  elnakka: "mountains",
  rotkamm: "sea_1",
  dalarna: "sea_1",
  saint_luvette: "mountains",
  passo_grolla: "above_clouds0",
  ben_ailig: "hills",
  mount_fairview: "hills",
  pinecone_peaks: "mountains",
  gaupefjord: "sea_1",
  charyn_canyon: "sea_1",
};

/** clear_color.* — postprocess.yaml */
export const CLEAR_COLOR_T01 = {
  sun: 0.0,
  sky: 0.0,
  amb: 0.0,
  fog: 1.0,
} as const;

/** background_sphere.enabled: false */
export const BACKGROUND_SPHERE_ENABLED = false;
/** background_sphere.fov: 90 */
export const BACKGROUND_SPHERE_FOV = 90;

/** lightenv_color_adjustement.* */
export const LIGHTENV_GRADE_T = {
  ambient: 0.1,
  sky: 0.2,
  sun: 0.3,
  default: 0.35,
  light: 0.2,
  medium: 0.35,
  hard: 0.5,
} as const;

/**
 * Paletas de iluminação por skybox (cinematográfico neve).
 * clear/fog com fog_t01=1 → fog = clear.
 */
export type SkyboxLighting = {
  /** Cor de clear / background */
  clearHex: string;
  clearRgb: { r: number; g: number; b: number };
  fogRgb: { r: number; g: number; b: number };
  ambientHex: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sunHex: string;
  sunIntensity: number;
  /** Horizonte / distant peaks */
  peakRock: string;
  peakSnow: string;
};

export const SKYBOX_LIGHTING: Record<SkyboxId, SkyboxLighting> = {
  above_clouds0: {
    clearHex: "#c8d8ec",
    clearRgb: { r: 0.78, g: 0.85, b: 0.93 },
    fogRgb: { r: 0.82, g: 0.88, b: 0.94 },
    ambientHex: "#a8bdd4",
    ambientIntensity: 0.52 + LIGHTENV_GRADE_T.ambient,
    hemiSky: "#e8f0fa",
    hemiGround: "#5a6570",
    hemiIntensity: 0.55 + LIGHTENV_GRADE_T.sky,
    sunHex: "#fff2dd",
    sunIntensity: 1.35 + LIGHTENV_GRADE_T.sun,
    peakRock: "#d0dae6",
    peakSnow: "#ffffff",
  },
  above_clouds1: {
    clearHex: "#b9cce4",
    clearRgb: { r: 0.72, g: 0.8, b: 0.89 },
    fogRgb: { r: 0.76, g: 0.84, b: 0.92 },
    ambientHex: "#9eb4cc",
    ambientIntensity: 0.5 + LIGHTENV_GRADE_T.ambient,
    hemiSky: "#dce8f6",
    hemiGround: "#556070",
    hemiIntensity: 0.52 + LIGHTENV_GRADE_T.sky,
    sunHex: "#ffe8c8",
    sunIntensity: 1.4 + LIGHTENV_GRADE_T.sun,
    peakRock: "#c5d0de",
    peakSnow: "#f7fbff",
  },
  hills: {
    clearHex: "#d4e0ec",
    clearRgb: { r: 0.83, g: 0.88, b: 0.93 },
    fogRgb: { r: 0.86, g: 0.9, b: 0.94 },
    ambientHex: "#b0c0d0",
    ambientIntensity: 0.55 + LIGHTENV_GRADE_T.ambient,
    hemiSky: "#e6eef6",
    hemiGround: "#6a5a4a",
    hemiIntensity: 0.58 + LIGHTENV_GRADE_T.sky,
    sunHex: "#ffd4a8",
    sunIntensity: 1.45 + LIGHTENV_GRADE_T.sun,
    peakRock: "#d8c8b8",
    peakSnow: "#f4f8fc",
  },
  /** Ativo — postprocess.skybox_idx 3 / pinecone_peaks / hirschalm */
  mountains: {
    clearHex: "#c9daf0",
    clearRgb: { r: 0.788, g: 0.855, b: 0.941 },
    fogRgb: { r: 0.82, g: 0.875, b: 0.94 },
    ambientHex: "#9eb6d0",
    ambientIntensity: 0.48 + LIGHTENV_GRADE_T.ambient,
    hemiSky: "#e2eefc",
    hemiGround: "#5c5348",
    hemiIntensity: 0.62 + LIGHTENV_GRADE_T.sky,
    sunHex: "#ffc89a",
    sunIntensity: 1.55 + LIGHTENV_GRADE_T.sun,
    peakRock: "#b8c6d6",
    peakSnow: "#f8fcff",
  },
  sea_1: {
    clearHex: "#a8c4dc",
    clearRgb: { r: 0.66, g: 0.77, b: 0.86 },
    fogRgb: { r: 0.72, g: 0.82, b: 0.9 },
    ambientHex: "#8aa8c0",
    ambientIntensity: 0.5 + LIGHTENV_GRADE_T.ambient,
    hemiSky: "#d0e4f4",
    hemiGround: "#4a5560",
    hemiIntensity: 0.6 + LIGHTENV_GRADE_T.sky,
    sunHex: "#ffe0b8",
    sunIntensity: 1.5 + LIGHTENV_GRADE_T.sun,
    peakRock: "#9eb0c0",
    peakSnow: "#eef6fc",
  },
};

/**
 * Atmosfera Glacier Mountains (refs Pure Nature) — céu azul vivo,
 * sol frio (menos laranja), sombra azulada, haze no horizonte.
 */
export const GLACIER_LIGHTING: SkyboxLighting = {
  clearHex: "#6eb0eb",
  clearRgb: { r: 0.43, g: 0.69, b: 0.92 },
  fogRgb: { r: 0.72, g: 0.86, b: 0.96 },
  ambientHex: "#a8c8e8",
  ambientIntensity: 0.58 + LIGHTENV_GRADE_T.ambient,
  hemiSky: "#d6ecff",
  hemiGround: "#6a7a8c",
  hemiIntensity: 0.72 + LIGHTENV_GRADE_T.sky,
  sunHex: "#fff8f0",
  sunIntensity: 1.75 + LIGHTENV_GRADE_T.sun,
  peakRock: "#9aabbc",
  peakSnow: "#f5fbff",
};

export const ACTIVE_LIGHTING = GLACIER_DRESSING
  ? GLACIER_LIGHTING
  : SKYBOX_LIGHTING[ACTIVE_SKYBOX];

/** Alias legado — fog clear com fog_t01 */
export const CLEAR_FOG_RGB = ACTIVE_LIGHTING.fogRgb;

/** renderer.various.fog.* */
export const FOG_POST = {
  speed: 0.65,
  alpha: 0.42,
  rev: true,
} as const;

/** Densidades — haze distante, perto mais limpo (ver cenário Glacier) */
export const FOG_DENSITY_BASE = FOG_POST.alpha * 0.014;
export const FOG_DENSITY_IDLE = FOG_DENSITY_BASE * 0.68;
export const FOG_DENSITY_MIN = FOG_DENSITY_BASE * 0.48;
export const FOG_DENSITY_SPEED = FOG_DENSITY_BASE * 0.28;
export const FOG_DENSITY_DROP = FOG_DENSITY_BASE * 0.72;
export const FOG_DENSITY_HIGH = FOG_DENSITY_BASE * 0.55;
export const FOG_DENSITY_AIR = FOG_DENSITY_BASE * 0.16;

/** postprocess.filmgrain_: 0.03125 0.0625 — valores exatos */
export const FILMGRAIN = {
  min: 0.03125,
  max: 0.0625,
  opacity: (0.03125 + 0.0625) / 2,
} as const;

/** postprocess.chromatic_abbreviation_: 0 0.15 */
export const CHROMATIC = {
  min: 0,
  max: 0.15,
  /** Escala UV (~max * 0.008) */
  offsetX: 0.15 * 0.001,
  offsetY: 0.15 * 0.0075,
} as const;

/** postprocess.depthblur.* */
export const DEPTH_BLUR = {
  size: 2,
  rangeNear: 10,
  rangeFar: 40,
} as const;

/** postprocess.moving_clouds.* */
export const MOVING_CLOUDS = {
  enabled: true,
  dir: [1, 1] as const,
  speed: 0.04,
  scale: 0.003,
  color: [0.3, 0.4, 0.5, 0.3] as const,
  minOcclusion: 0.5,
} as const;

/**
 * Bloom — snowbling.dothighlight_th 0.95 + power_range 0.2–0.7
 * (render.yaml). Só highlights de neve brilham.
 */
export const BLOOM = {
  intensity: (0.2 + 0.7) / 2, // 0.45 — mid power_range
  luminanceThreshold: 0.95, // snowbling.dothighlight_th
  luminanceSmoothing: 0.35,
  mipmapBlur: true,
  radius: 0.72,
} as const;

/**
 * Vinheta cinematográfica (frame neve / filme).
 * Escurecimento nas bordas; offset baixo = vinheta mais fechada.
 */
export const VIGNETTE = {
  offset: 0.28,
  darkness: 0.42 + LIGHTENV_GRADE_T.default * 0.35, // ≈ 0.54
} as const;

/**
 * Saturação — HueSaturation ∈ [-1,1].
 * lightenv t.default 0.35 → pop frio/quente da neve.
 */
export const SATURATION = {
  hue: -0.02, // leve cool shift (neve)
  saturation: LIGHTENV_GRADE_T.default, // 0.35 exato
} as const;

/**
 * BrightnessContrast — grade lightenv sun/ambient.
 */
export const COLOR_GRADE = {
  brightness: LIGHTENV_GRADE_T.sun * 0.08, // 0.024
  contrast: LIGHTENV_GRADE_T.default * 0.12, // 0.042
} as const;
