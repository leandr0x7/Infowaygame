/**
 * Heightmap montanha aberta — Etapa 1 + otimização Etapa 2.
 * sampleHeightFast: menos octaves (mesh/cor).
 * sampleHeight: qualidade média (física).
 */

import {
  CHUNK_LENGTH,
  HALFPIPE_CYCLE,
  HALFPIPE_LEN,
  HALFPIPE_START,
  HEIGHT_AMP,
  LINE_OFFSET_X,
  PISTE_HALF_WIDTH,
  START_SCROLL,
  TRACK_HALF_WIDTH,
  type SnowboardLineId,
  type SnowType,
} from "../constants";

export type { SnowType };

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

function ridgeProfile(worldZ: number) {
  return (
    Math.sin(worldZ * 0.012) * 3.2 +
    Math.sin(worldZ * 0.027 + 1.3) * 1.6 +
    Math.sin(worldZ * 0.055 + 0.4) * 0.7
  );
}

/**
 * Prateleira plana na largada: cancela o pico/ridge e deixa só um declive suave.
 */
function startShelfBias(worldZ: number) {
  const d = worldZ - START_SCROLL;
  const env = Math.exp(-(d * d) / (28 * 28));
  if (env < 0.015) return 0;
  const actual = worldZ * -0.028 + ridgeProfile(worldZ);
  const shelf0 = START_SCROLL * -0.028 + ridgeProfile(START_SCROLL);
  // À frente: rampa leve; atrás: quase plano
  const gentle =
    shelf0 +
    (d < 0 ? d * -0.004 : d * -0.012);
  return (gentle - actual) * env;
}

export function samplePisteCenterX(worldZ: number) {
  return (
    Math.sin(worldZ * 0.008) * 10 +
    Math.sin(worldZ * 0.019 + 0.7) * 5 +
    Math.sin(worldZ * 0.041) * 2
  );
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
  return (
    Math.cos(worldZ * 0.008) * 0.08 + Math.cos(worldZ * 0.019 + 0.7) * 0.04
  );
}

function heightCore(x: number, worldZ: number, octaves: number, detail: boolean) {
  const center = samplePisteCenterX(worldZ);
  const localX = x - center;
  const absX = Math.abs(localX);

  const grade =
    worldZ * -0.028 + ridgeProfile(worldZ) + startShelfBias(worldZ);
  const n1 = fbm(x * 0.035, worldZ * 0.028, octaves) * HEIGHT_AMP * 4.5;
  const n2 =
    octaves >= 3
      ? fbm(x * 0.09 + 20, worldZ * 0.07 + 10, Math.min(2, octaves - 1)) *
        HEIGHT_AMP *
        1.2
      : 0;
  const valley =
    -2.4 * Math.exp(-(localX * localX) / (PISTE_HALF_WIDTH * 3.2) ** 2);
  const flank = Math.pow(Math.min(1, absX / TRACK_HALF_WIDTH), 1.6) * 5.5;

  let powder = 0;
  let kicker = 0;
  if (detail) {
    powder =
      (hash(Math.floor(x * 2) + Math.floor(worldZ * 0.5) * 91) - 0.5) * 0.08;
    const rp = (((worldZ * 0.37 + x * 0.11) % 95) + 95) % 95;
    if (rp > 78 && rp < 86 && absX < TRACK_HALF_WIDTH * 0.85) {
      kicker = Math.sin(((rp - 78) / 8) * Math.PI) * 1.1;
    }
  }

  const pipe = halfpipeDelta(x, worldZ);

  return grade + n1 + n2 + valley + flank + powder + kicker + pipe;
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

/** Tipo de neve sob a prancha */
export function sampleSnowType(x: number, worldZ: number): SnowType {
  const center = samplePisteCenterX(worldZ);
  const absX = Math.abs(x - center);
  const pipe = sampleHalfpipeEnvelope(worldZ);
  if (pipe > 0.25 && absX < PISTE_HALF_WIDTH * 1.25) return "ice";

  const n = fbm(x * 0.022 + 3, worldZ * 0.016, 2);
  if (absX > TRACK_HALF_WIDTH * 0.48) {
    return n > 0.5 ? "powder" : "packed";
  }
  if (n > 0.7) return "ice";
  if (n < 0.3) return "slush";
  return "packed";
}

export interface GrindRailSample {
  x: number;
  y: number;
  /** 0…1 progresso no trilho */
  t: number;
}

/**
 * Trilho de grind periódico ao lado do vale.
 * Retorna null se não há rail neste Z.
 */
export function sampleGrindRail(worldZ: number): GrindRailSample | null {
  const period = 88;
  const seg = Math.floor(worldZ / period);
  const local = ((worldZ % period) + period) % period;
  // Rail ativo entre 14–34 no período
  if (local < 14 || local > 34) return null;
  const t = (local - 14) / 20;
  const side = seg % 2 === 0 ? 1 : -1;
  const center = samplePisteCenterX(worldZ);
  const x = center + side * (PISTE_HALF_WIDTH + 1.35);
  const y = heightCore(x, worldZ, 2, false) + 0.55;
  return { x, y, t };
}

/** Física / player — 3 octaves. */
export function sampleHeight(x: number, worldZ: number): number {
  return heightCore(x, worldZ, 3, true);
}

/** Mesh / cor — 2 octaves, sem micro-detalhe (bem mais barato). */
export function sampleHeightFast(x: number, worldZ: number): number {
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
  let nx = -dhdx;
  let ny = 1;
  let nz = -dhdz;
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
  if (Math.abs(x) > TRACK_HALF_WIDTH) return 0;
  const rp = (((worldZ * 0.37 + x * 0.11) % 95) + 95) % 95;
  if (rp > 81 && rp < 84) return 0.8;
  return 0;
}

export function isOnPiste(x: number, worldZ: number): boolean {
  return Math.abs(x - samplePisteCenterX(worldZ)) <= PISTE_HALF_WIDTH * 1.35;
}

export function chunkBaseZ(index: number, scroll: number): number {
  const cycle = CHUNK_LENGTH * 5;
  let z = -index * CHUNK_LENGTH + (scroll % CHUNK_LENGTH);
  while (z > CHUNK_LENGTH) z -= cycle;
  while (z < -cycle) z += cycle;
  return z;
}
