/**
 * Heightmap montanha aberta — Etapa 1 + otimização Etapa 2.
 * sampleHeightFast: menos octaves (mesh/cor).
 * sampleHeight: qualidade média (física).
 */

import {
  CHUNK_LENGTH,
  DESCENT_ONLY,
  HALFPIPE_CYCLE,
  HALFPIPE_LEN,
  HALFPIPE_START,
  HEIGHT_AMP,
  LINE_OFFSET_X,
  PISTE_HALF_WIDTH,
  RESORT_MAP_GLB,
  START_SCROLL,
  RUN_FINISH_SCROLL,
  TRACK_HALF_WIDTH,
  type SnowboardLineId,
  type SnowType,
} from "../constants";
import { sampleMapGrindRail, sampleMapRampBoost } from "./mapGrindRails";

export type { SnowType };
export type ParkFeatureKind = "box" | "rail" | "kicker";

function runZ(t: number) {
  return START_SCROLL + t * (RUN_FINISH_SCROLL - START_SCROLL);
}

/** Parque (gma-07): box, rail e kickers — vazio em DESCENT_ONLY. */
export const TERRAIN_PARK: {
  kind: ParkFeatureKind;
  z0: number;
  z1: number;
  side: -1 | 1;
  offset: number;
}[] = DESCENT_ONLY
  ? []
  : [
      { kind: "kicker", z0: runZ(0.548), z1: runZ(0.558), side: 1, offset: 5.2 },
      { kind: "box", z0: runZ(0.556), z1: runZ(0.588), side: 1, offset: 5.0 },
      { kind: "kicker", z0: runZ(0.568), z1: runZ(0.577), side: -1, offset: 6.1 },
      { kind: "rail", z0: runZ(0.572), z1: runZ(0.602), side: -1, offset: 6.8 },
      { kind: "box", z0: runZ(0.604), z1: runZ(0.632), side: 1, offset: 4.4 },
      { kind: "kicker", z0: runZ(0.624), z1: runZ(0.634), side: 1, offset: 7.4 },
    ];

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function valueNoise2D(x: number, z: number) {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const fx = x - x0;
  const fz = z - z0;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash(x0 + z0 * 57);
  const b = hash(x0 + 1 + z0 * 57);
  const c = hash(x0 + (z0 + 1) * 57);
  const d = hash(x0 + 1 + (z0 + 1) * 57);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x: number, z: number, octaves: number) {
  let amp = 1;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return sum / norm;
}

/** 0 no cume (largada), 1 no vale (chegada). */
export function mountainProgress(worldZ: number) {
  const span = Math.max(1, RUN_FINISH_SCROLL - START_SCROLL);
  return (worldZ - START_SCROLL) / span;
}

function mountainGrade(worldZ: number) {
  const t = Math.max(-0.12, Math.min(1.12, mountainProgress(worldZ)));
  const u = Math.max(0, Math.min(1, t));
  // Queda total + face inicial (storyboard GMA: cume → vale)
  const steepFace = 1 - Math.pow(1 - u, 1.22);
  const drop = steepFace * -318;
  // Bancadas / morros — legíveis à câmera alta
  const benches =
    Math.sin(u * Math.PI * 2.15) * 14.2 +
    Math.sin(u * Math.PI * 4.4 + 0.55) * 8.4 +
    Math.sin(u * Math.PI * 7.1 + 1.2) * 4.5;
  const midHills =
    u > 0.08 && u < 0.88
      ? Math.sin(u * Math.PI * 5.2 + 0.3) * 6.8 +
        Math.sin(u * Math.PI * 9.1) * 3.6
      : 0;
  // Platô de cume (storyboard §1)
  const summitHold = u < 0.075 ? ((0.075 - u) / 0.075) * 10 : 0;
  // Terraço de meio (bifurcação / resort — §5–6)
  const terrace =
    u > 0.5 && u < 0.66
      ? Math.sin(((u - 0.5) / 0.16) * Math.PI) * 11
      : 0;
  // Queda final para a base (§8)
  const plunge =
    u > 0.7 && u < 0.96
      ? -Math.sin(((u - 0.7) / 0.26) * Math.PI) * 16
      : 0;
  const mid = u > 0.03 && u < 0.94 ? 1 : 0.28;
  return drop + benches * mid + midHills + summitHold + terrace + plunge;
}

function startShelfBias(worldZ: number) {
  const d = worldZ - START_SCROLL;
  // Platô de cume mais largo (storyboard §1)
  const env = Math.exp(-(d * d) / (20 * 20));
  if (env < 0.02) return 0;
  const actual = mountainGrade(worldZ);
  const shelf = mountainGrade(START_SCROLL) + (d < 0 ? d * -0.02 : d * -0.06);
  return (shelf - actual) * env * 0.78;
}

function valleyFloorBias(worldZ: number) {
  const d = worldZ - RUN_FINISH_SCROLL;
  const env = Math.exp(-(d * d) / (42 * 42));
  if (env < 0.02) return 0;
  const actual = mountainGrade(worldZ);
  return (mountainGrade(RUN_FINISH_SCROLL) - actual) * env * 0.45;
}

export function samplePisteCenterX(worldZ: number) {
  const t = mountainProgress(worldZ);
  return (
    Math.sin(t * Math.PI) * 24 +
    Math.sin(t * Math.PI * 2.05 + 0.35) * 11 +
    Math.sin(worldZ * 0.016) * 2.4
  );
}

function parkKickerDelta(x: number, worldZ: number) {
  let h = 0;
  for (const f of TERRAIN_PARK) {
    if (f.kind !== "kicker") continue;
    if (worldZ < f.z0 || worldZ > f.z1) continue;
    const u = (worldZ - f.z0) / Math.max(0.4, f.z1 - f.z0);
    const cx = samplePisteCenterX(worldZ) + f.side * f.offset;
    const dx = Math.abs(x - cx);
    if (dx > 6.2) continue;
    h = Math.max(h, Math.sin(u * Math.PI) * 1.9 * (1 - dx / 6.2));
  }
  return h;
}

/** Centro da linha jogável (Etapa 7) */
export function sampleLineCenterX(
  worldZ: number,
  line: SnowboardLineId = "vale"
) {
  const base = samplePisteCenterX(worldZ);
  if (line === "esquerda") return base - LINE_OFFSET_X;
  if (line === "direita") return base + LINE_OFFSET_X;
  return base;
}

export function sampleBank(worldZ: number) {
  const t = mountainProgress(worldZ);
  return Math.cos(t * Math.PI) * 0.14 + Math.cos(t * Math.PI * 2.05 + 0.35) * 0.07;
}

/** Face aberta (gma-06): depois do cume, antes do cânion. */
/** Face aberta (gma-06): grande parte da descida é face larga, não gully. */
export function sampleOpenFaceEnvelope(worldZ: number) {
  const t = mountainProgress(worldZ);
  if (t < 0.06 || t > 0.72) return 0;
  const u = (t - 0.06) / 0.66;
  return Math.sin(u * Math.PI) * 0.92;
}

export function samplePisteHalfAt(worldZ: number) {
  return (
    PISTE_HALF_WIDTH *
    (1 +
      sampleOpenFaceEnvelope(worldZ) * 0.95 +
      sampleRollingHillsEnvelope(worldZ) * 0.32)
  );
}

/** Pista groomed (gma-09): corduroy + cats na face. */
export function sampleGroomerEnvelope(worldZ: number) {
  const t = mountainProgress(worldZ);
  if (RESORT_MAP_GLB) {
    // Mid-route longo (cume→hub) — leitura corduroy no Explorar
    if (t < 0.12 || t > 0.62) return 0;
    const u = (t - 0.12) / 0.5;
    return Math.sin(u * Math.PI);
  }
  if (t < 0.12 || t > 0.3) return 0;
  const u = (t - 0.12) / 0.18;
  return Math.sin(u * Math.PI) * (1 - sampleCanyonEnvelope(worldZ));
}

/** Colinas suaves (gma-10): depois do park, antes do lago. */
export function sampleRollingHillsEnvelope(worldZ: number) {
  const t = mountainProgress(worldZ);
  if (t < 0.635 || t > 0.76) return 0;
  const u = (t - 0.635) / 0.125;
  return Math.sin(u * Math.PI) * (1 - sampleLakeEnvelope(worldZ) * 0.55);
}

function rollingHillDelta(x: number, worldZ: number, center: number) {
  const env = sampleRollingHillsEnvelope(worldZ);
  // Morros no freeride aberto (refs GMA) — não só no envelope “oficial”
  const t = mountainProgress(worldZ);
  const always =
    t > 0.08 && t < 0.92
      ? 0.42 + 0.58 * Math.sin(t * Math.PI)
      : 0;
  const mix = Math.max(env, always * 0.78);
  if (mix < 0.03) return 0;
  const lx = x - center;
  return (
    mix *
    (Math.sin(worldZ * 0.065 + 0.35) * 6.2 +
      Math.sin(lx * 0.078 + worldZ * 0.038) * 4.4 +
      Math.sin(worldZ * 0.12) * 2.4 +
      Math.sin(lx * 0.14 - worldZ * 0.05) * 1.85)
  );
}

/** Sulcos cruzados na face (0…1) — só visual. */
export function sampleCrossingGroove(x: number, worldZ: number) {
  const face = sampleOpenFaceEnvelope(worldZ);
  if (face < 0.04) return 0;
  const lx = x - samplePisteCenterX(worldZ);
  let g = 0;
  for (let k = 0; k < 6; k++) {
    const path =
      Math.sin(worldZ * 0.078 + k * 1.61) * (6.5 + k * 2.8) +
      Math.sin(worldZ * 0.033 + k * 0.9) * 3.4;
    const d = Math.abs(lx - path);
    if (d < 0.62) g = Math.max(g, (1 - d / 0.62) * face);
  }
  return g;
}

export type SlopeBiome = "forest" | "village" | "bowl" | "ridge";

/** Trechos do storyboard GMA: cume → mata → face/bowl → base. */
export function sampleBiome(worldZ: number): SlopeBiome {
  const t = mountainProgress(worldZ);
  if (t < 0.14) return "ridge";
  if (t < 0.48) return "forest";
  if (t < 0.62) return "bowl";
  return "village";
}

export function sampleCanyonSide(_worldZ: number): -1 | 1 {
  return 1;
}

/** 0…1 cânion a meio da descida (uma vez). */
export function sampleCanyonEnvelope(worldZ: number): number {
  const t = mountainProgress(worldZ);
  if (t < 0.3 || t > 0.56) return 0;
  const u = (t - 0.3) / 0.26;
  return Math.sin(u * Math.PI);
}

function canyonDrop(
  x: number,
  worldZ: number,
  center: number,
  start: number
): number {
  // Chute / cânion (storyboard §3–4): paredes sobem, centro canaliza
  const env = sampleCanyonEnvelope(worldZ) * (1 - start);
  if (env < 0.02) return 0;
  const localX = x - center;
  const inner = PISTE_HALF_WIDTH * 0.95;
  let drop = -1.8 * env * Math.exp(-(localX * localX) / (PISTE_HALF_WIDTH * 2.8) ** 2);
  for (const uSide of [-localX, localX]) {
    if (uSide < inner) continue;
    const tt = Math.min(1, (uSide - inner) / 36);
    drop = Math.min(drop, -28 * Math.pow(tt, 1.08) * env);
  }
  return drop;
}

function knifeRidge(
  x: number,
  worldZ: number,
  center: number,
  start: number
): number {
  const env = sampleCanyonEnvelope(worldZ) * (1 - start);
  if (env < 0.05) return 0;
  const side = -sampleCanyonSide(worldZ);
  const ridgeX = center + side * (PISTE_HALF_WIDTH * 0.82);
  const dx = x - ridgeX;
  return 4.6 * env * Math.exp(-(dx * dx) / 14);
}

export function sampleLakeSide(_worldZ: number): -1 | 1 {
  return -1;
}

/** 0…1 lago no vale, perto da base (uma vez). */
export function sampleLakeEnvelope(worldZ: number): number {
  const t = mountainProgress(worldZ);
  if (t < 0.7 || t > 0.94) return 0;
  const u = (t - 0.7) / 0.24;
  return Math.sin(u * Math.PI);
}

function lakeBasin(
  x: number,
  worldZ: number,
  center: number,
  start: number
): number {
  if (sampleCanyonEnvelope(worldZ) > 0.32) return 0;
  const env = sampleLakeEnvelope(worldZ) * (1 - start);
  if (env < 0.02) return 0;
  const side = sampleLakeSide(worldZ);
  const lakeX = center + side * (PISTE_HALF_WIDTH + 30);
  const dx = x - lakeX;
  const bowl = Math.exp(-(dx * dx) / 520);
  const island = 4.1 * Math.exp(-(dx * dx) / 16);
  return (-11.2 * bowl + island) * env;
}

export function sampleLakeCenterX(worldZ: number): number {
  return (
    samplePisteCenterX(worldZ) +
    sampleLakeSide(worldZ) * (PISTE_HALF_WIDTH + 30)
  );
}

/** Ombros / plateaus laterais (GMA) — mais massa perto do cânion. */
function sideMassif(x: number, worldZ: number, center: number, absX: number) {
  const half = samplePisteHalfAt(worldZ);
  const shoulder = Math.max(0, absX - half * 0.78);
  const canyonBoost = 1 + sampleCanyonEnvelope(worldZ) * 0.55;
  const rise = 11.5 * (1 - Math.exp(-shoulder / 20)) * canyonBoost;
  const plateau =
    5.2 * Math.sin(x * 0.042 + worldZ * 0.018) +
    3.6 * Math.sin(x * 0.09 - worldZ * 0.03) +
    2.6 * fbm(x * 0.05 + 3, worldZ * 0.04, 2);
  const farHills =
    9.2 *
    Math.pow(Math.min(1, absX / (TRACK_HALF_WIDTH * 1.05)), 1.02) *
    (0.6 + 0.4 * fbm(x * 0.028, worldZ * 0.022 + 8, 2));
  const snowField =
    4.2 *
    Math.max(0, Math.min(1, (absX - half * 1.05) / 36)) *
    (0.55 + 0.45 * fbm(x * 0.036 + 11, worldZ * 0.03, 2));
  const prog = mountainProgress(worldZ);
  const openL = sideExit(x, center, -1, Math.sin(prog * Math.PI * 2.4 + 0.4));
  const openR = sideExit(x, center, 1, Math.sin(prog * Math.PI * 2.1 - 0.7));
  const openness = Math.max(openL, openR);
  return (rise + plateau * 0.95 + farHills + snowField) * (1 - openness * 0.48);
}

/** Rebaixa um flanco → rampa para sair do gully. */
function sideExit(
  x: number,
  center: number,
  side: -1 | 1,
  gate: number
) {
  if (gate < 0.15) return 0;
  const strength = Math.min(1, (gate - 0.15) / 0.55);
  const u = (x - center) * side;
  if (u < PISTE_HALF_WIDTH * 0.6) return 0;
  return strength * Math.min(1, (u - PISTE_HALF_WIDTH * 0.6) / 36);
}

function startSmooth(worldZ: number) {
  const d = worldZ - START_SCROLL;
  return Math.exp(-(d * d) / (34 * 34));
}

/** Ondulações na face jogável (refs GMA): bowls, lábios, cristas. */
function moundField(x: number, worldZ: number) {
  const n = fbm(x * 0.046 + 4.2, worldZ * 0.04, 2);
  const n2 = fbm(x * 0.1 + 9, worldZ * 0.088 + 3, 2);
  const mounds = (n - 0.36) * 9.8 + (n2 - 0.5) * 3.6;
  const lipN = valueNoise2D(x * 0.068, worldZ * 0.055);
  const lip = lipN > 0.68 ? (lipN - 0.68) * 22 : 0;
  const longWave =
    Math.sin(worldZ * 0.048) * 2.4 +
    Math.sin(worldZ * 0.09 + x * 0.02) * 1.35 +
    Math.sin(worldZ * 0.028 + x * 0.04) * 1.8;
  return mounds + lip + longWave;
}

function heightCore(x: number, worldZ: number, octaves: number, detail: boolean) {
  const center = samplePisteCenterX(worldZ);
  const localX = x - center;
  const absX = Math.abs(localX);

  const grade =
    mountainGrade(worldZ) + startShelfBias(worldZ) + valleyFloorBias(worldZ);
  const n1 = fbm(x * 0.032, worldZ * 0.024, octaves) * HEIGHT_AMP * 5.2;
  const n2 =
    octaves >= 3
      ? fbm(x * 0.09 + 20, worldZ * 0.07 + 10, Math.min(2, octaves - 1)) *
        HEIGHT_AMP *
        1.35
      : 0;
  const face = sampleOpenFaceEnvelope(worldZ);
  const half = samplePisteHalfAt(worldZ);
  // Vale central = rota clara (pista mais marcada, laterais sobem mais)
  const valley =
    -1.85 * Math.exp(-(localX * localX) / (half * 6.2) ** 2) -
    0.85 * Math.exp(-(localX * localX) / (half * 11) ** 2);
  const flank =
    Math.pow(Math.min(1, absX / (TRACK_HALF_WIDTH * 1.05)), 1.05) *
    7.6 *
    (1 - face * 0.35);
  const hills = sideMassif(x, worldZ, center, absX);
  const start = startSmooth(worldZ);
  const rollEnv = sampleRollingHillsEnvelope(worldZ);
  // Face aberta TAMBÉM precisa de mounds (antes face*0.7 apagava o relevo)
  const mounds =
    moundField(x, worldZ) *
    (1 - start * 0.82) *
    (1 - face * 0.18) *
    (1 - rollEnv * 0.28);
  const rolls = rollingHillDelta(x, worldZ, center);
  const canyon = canyonDrop(x, worldZ, center, start);
  const ridge = knifeRidge(x, worldZ, center, start);
  const lake = lakeBasin(x, worldZ, center, start);

  let powder = 0;
  let kicker = 0;
  if (detail && !DESCENT_ONLY) {
    powder =
      (hash(Math.floor(x * 2) + Math.floor(worldZ * 0.5) * 91) - 0.5) * 0.08;
    const rp = (((worldZ * 0.37 + x * 0.11) % 95) + 95) % 95;
    if (rp > 78 && rp < 86 && absX < TRACK_HALF_WIDTH * 0.85) {
      kicker = Math.sin(((rp - 78) / 8) * Math.PI) * 1.1;
    }
  }

  const pipe = DESCENT_ONLY ? 0 : halfpipeDelta(x, worldZ);
  const parkK = DESCENT_ONLY ? 0 : parkKickerDelta(x, worldZ);

  return (
    grade +
    n1 +
    n2 +
    valley +
    flank +
    hills +
    mounds +
    rolls +
    canyon +
    ridge +
    lake +
    powder +
    kicker +
    parkK +
    pipe
  );
}

/** 0…1 se estamos numa seção de halfpipe */
export function sampleHalfpipeEnvelope(worldZ: number): number {
  const cycle = ((worldZ % HALFPIPE_CYCLE) + HALFPIPE_CYCLE) % HALFPIPE_CYCLE;
  if (cycle < HALFPIPE_START || cycle > HALFPIPE_START + HALFPIPE_LEN) return 0;
  const t = (cycle - HALFPIPE_START) / HALFPIPE_LEN;
  return Math.sin(t * Math.PI);
}

/** Depressão em U + paredes (Etapa 9) */
export function halfpipeDelta(x: number, worldZ: number): number {
  const env = sampleHalfpipeEnvelope(worldZ);
  if (env < 0.02) return 0;
  const center = samplePisteCenterX(worldZ);
  const w = PISTE_HALF_WIDTH * 1.2;
  const u = (x - center) / w;
  if (Math.abs(u) > 1.05) return 0;
  const u2 = Math.min(1, u * u);
  // Centro baixo, paredes sobem
  return env * (-2.1 * (1 - u2) + 2.8 * Math.pow(u2, 1.35));
}

/** Tipo de superfície sob a prancha (materials.yaml → atrito). */
export function sampleSnowType(x: number, worldZ: number): SnowType {
  if (RESORT_MAP_GLB) {
    return sampleSnowTypeResort(x, worldZ);
  }
  return sampleSnowTypeProcedural(x, worldZ);
}

/** Mapa Blender: eixo |x| + rotas laterais (glade / azul / bowl) + fbm. */
function sampleSnowTypeResort(x: number, worldZ: number): SnowType {
  const absX = Math.abs(x);
  const half = PISTE_HALF_WIDTH;
  const span = Math.max(1, RUN_FINISH_SCROLL - START_SCROLL);
  const t = (worldZ - START_SCROLL) / span;
  const steep = sampleSteepnessFast(x, worldZ);
  const n = fbm(x * 0.02 + 2.1, worldZ * 0.014, 2);

  // C2 — pista azul R (groomed)
  if (t > 0.05 && t < 0.46 && x > 28 && x < 64) {
    return "piste_fast";
  }
  // C1 — glade L (powder entre pinheiros)
  if (t > 0.09 && t < 0.46 && x < -26 && x > -60) {
    return steep > 18 ? "ice" : "powder";
  }
  // C3 — bowl de pó R longe
  if (t > 0.48 && t < 0.88 && x > 38 && x < 92) {
    return "powder";
  }

  // Fora da pista / mata → powder (ou ice se muito íngreme)
  if (absX > half * 1.9) {
    return steep > 16 ? "ice" : "powder";
  }
  if (absX > half * 1.2) {
    if (steep > 14) return "ice";
    return absX > half * 1.55 ? "powder" : "slush";
  }

  // Face íngreme no eixo → ice patch
  if (steep > 18) return "ice";

  // Centro groomed
  if (absX < half * 0.4 && n > 0.32) return "piste_fast";
  if (absX < half * 0.95) {
    if (n > 0.8) return "ice";
    if (n < 0.2) return "slush";
    return "packed";
  }
  return n > 0.42 ? "powder" : "slush";
}

function sampleSnowTypeProcedural(x: number, worldZ: number): SnowType {
  const center = samplePisteCenterX(worldZ);
  const absX = Math.abs(x - center);
  const half = samplePisteHalfAt(worldZ);
  const pipe = sampleHalfpipeEnvelope(worldZ);

  // Ombros / paredoes de neve continuam skiaveis (quase nunca “off”)
  if (absX > half * 1.12) {
    const steep = sampleSteepnessFast(x, worldZ);
    if (absX < TRACK_HALF_WIDTH * 1.02 || steep > 4) {
      return steep > 18 ? "ice" : "powder";
    }
    return "powder";
  }

  // Halfpipe groomed ice (friction 0.1)
  if (pipe > 0.25 && absX < half * 1.05) return "ice";

  const n = fbm(x * 0.022 + 3, worldZ * 0.016, 2);
  // Centro da pista → Snow_Any_Pist_Fast (0.1)
  if (absX < half * 0.42 && n > 0.28) return "piste_fast";
  // Faixa principal → Snow_Any_Normal (0.2)
  if (absX < half * 0.92) {
    if (n > 0.78) return "ice";
    if (n < 0.22) return "slush";
    return "packed";
  }
  // Beira da pista → pó / rough (0.3)
  return n > 0.45 ? "powder" : "slush";
}

export interface GrindRailSample {
  x: number;
  y: number;
  /** 0…1 progresso no trilho */
  t: number;
  kind: "box" | "rail";
}

/**
 * Box / rail do parque — mapa Blender (RESORT_MAP_GLB) ou procedural (gma-07).
 */
export function sampleGrindRail(worldZ: number): GrindRailSample | null {
  if (RESORT_MAP_GLB) {
    return sampleMapGrindRail(worldZ);
  }
  if (DESCENT_ONLY) return null;
  for (const f of TERRAIN_PARK) {
    if (f.kind === "kicker") continue;
    if (worldZ < f.z0 || worldZ > f.z1) continue;
    const t = (worldZ - f.z0) / Math.max(0.4, f.z1 - f.z0);
    const center = samplePisteCenterX(worldZ);
    const x = center + f.side * f.offset;
    const lift = f.kind === "box" ? 0.4 : 0.52;
    const y = heightCore(x, worldZ, 2, false) + lift;
    return { x, y, t, kind: f.kind };
  }
  return null;
}

/** Física / player — 3 octaves. */
export function sampleHeight(x: number, worldZ: number): number {
  return heightCore(x, worldZ, 3, true);
}

/** Mesh / cor — 2 octaves, sem micro-detalhe (bem mais barato). */
export function sampleHeightFast(x: number, worldZ: number): number {
  return heightCore(x, worldZ, 2, false);
}

/** Rebuild de chunk — 2 octaves também em DESCENT_ONLY (mounds legíveis). */
export function sampleHeightMesh(x: number, worldZ: number): number {
  return heightCore(x, worldZ, 2, false);
}

export function sampleDecorHeight(x: number, worldZ: number): number {
  return heightCore(x, worldZ, 2, false);
}

export function sampleSlope(x: number, worldZ: number): number {
  const h0 = sampleHeight(x, worldZ);
  const h1 = sampleHeight(x, worldZ + 1.25);
  return (h0 - h1) / 1.25;
}

export interface TerrainNormal {
  x: number;
  y: number;
  z: number;
}

export function sampleNormal(
  x: number,
  worldZ: number,
  eps = 0.55
): TerrainNormal {
  const hL = sampleHeight(x - eps, worldZ);
  const hR = sampleHeight(x + eps, worldZ);
  const hD = sampleHeight(x, worldZ - eps);
  const hU = sampleHeight(x, worldZ + eps);
  const dhdx = (hR - hL) / (2 * eps);
  const dhdz = (hU - hD) / (2 * eps);
  const nx = -dhdx;
  const ny = 1;
  const nz = -dhdz;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}

/** Steepness barata p/ vertex color (sem 4× sampleHeight). */
export function sampleSteepnessFast(x: number, worldZ: number): number {
  const h0 = sampleHeightFast(x, worldZ);
  const h1 = sampleHeightFast(x + 1.2, worldZ);
  const h2 = sampleHeightFast(x, worldZ + 1.2);
  const g = Math.hypot(h1 - h0, h2 - h0);
  return Math.min(60, g * 28);
}

export function sampleSteepness(x: number, worldZ: number): number {
  const n = sampleNormal(x, worldZ);
  return Math.acos(Math.max(-1, Math.min(1, n.y))) * (180 / Math.PI);
}

export function sampleRampBoost(x: number, worldZ: number): number {
  if (RESORT_MAP_GLB) {
    return sampleMapRampBoost(x, worldZ);
  }
  if (Math.abs(x) > TRACK_HALF_WIDTH) return 0;
  for (const f of TERRAIN_PARK) {
    if (f.kind !== "kicker") continue;
    if (worldZ < f.z0 || worldZ > f.z1) continue;
    const u = (worldZ - f.z0) / Math.max(0.4, f.z1 - f.z0);
    const cx = samplePisteCenterX(worldZ) + f.side * f.offset;
    if (Math.abs(x - cx) < 4.2 && u > 0.45 && u < 0.92) return 0.85;
  }
  const rp = (((worldZ * 0.37 + x * 0.11) % 95) + 95) % 95;
  if (rp > 81 && rp < 84) return 0.8;
  return 0;
}

export function isOnPiste(x: number, worldZ: number): boolean {
  return Math.abs(x - samplePisteCenterX(worldZ)) <= samplePisteHalfAt(worldZ) * 1.35;
}

/** Perto da estação no vale — clique para pegar o teleférico. */
export function isNearLiftStation(playerX: number, worldScroll: number): boolean {
  if (worldScroll < RUN_FINISH_SCROLL - 10) return false;
  const cx = samplePisteCenterX(RUN_FINISH_SCROLL);
  return Math.abs(playerX - cx) < 11;
}

export function chunkBaseZ(index: number, scroll: number): number {
  const cycle = CHUNK_LENGTH * 5;
  let z = -index * CHUNK_LENGTH + (scroll % CHUNK_LENGTH);
  while (z > CHUNK_LENGTH) z -= cycle;
  while (z < -cycle) z += cycle;
  return z;
}
