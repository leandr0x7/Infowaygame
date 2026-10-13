import * as THREE from "three";
import { sampleHeightMesh } from "./heightmap";

/**
 * Chão da física.
 *
 * - Deck em grade (tiles `*MountainDeck_T##`): vira um campo de alturas
 *   amostrado com Catmull-Rom bicúbico → altura E inclinação contínuas.
 *   Antes era raycast na face: a normal pulava a cada quad de 4 m e a
 *   descida parecia uma escada (gravidade, prancha e câmera davam tranco).
 * - Estruturas (rampas, halfpipe, chunks procedurais): raycast só nas que
 *   estão sob o ponto (caixa pré-filtrada) — barato e preciso.
 */

const TILE_RE = /MountainDeck_T\d/;

const raycaster = new THREE.Raycaster();
const down = new THREE.Vector3(0, -1, 0);
const origin = new THREE.Vector3();
const hits: THREE.Intersection[] = [];
const _normal = new THREE.Vector3();
const _v = new THREE.Vector3();

const tiles = new Set<THREE.Mesh>();
type Structure = { mesh: THREE.Object3D; box: THREE.Box3 | null };
const structures: Structure[] = [];

type Field = {
  x0: number;
  s0: number;
  dx: number;
  ds: number;
  nx: number;
  ns: number;
  h: Float32Array;
};
let field: Field | null = null;
let fieldDirty = false;

/** Chunks de neve / deck do resort registram-se aqui. */
export function registerTerrainMesh(mesh: THREE.Object3D) {
  if (TILE_RE.test(mesh.name) && (mesh as THREE.Mesh).isMesh) {
    tiles.add(mesh as THREE.Mesh);
    fieldDirty = true;
  } else if (!structures.some((s) => s.mesh === mesh)) {
    structures.push({ mesh, box: null });
  }
}

export function unregisterTerrainMesh(mesh: THREE.Object3D) {
  if (tiles.delete(mesh as THREE.Mesh)) fieldDirty = true;
  const i = structures.findIndex((s) => s.mesh === mesh);
  if (i >= 0) structures.splice(i, 1);
}

/** Diagnóstico — quantas superfícies estão disponíveis. */
export function terrainMeshCount(): number {
  return tiles.size + structures.length;
}

/**
 * Há superfície real. Com o mapa GLB o fallback analítico fica ~100 u abaixo
 * do deck: sem esta checagem o rider despenca antes do GLB registrar.
 */
export function isTerrainReady(): boolean {
  return tiles.size + structures.length > 0;
}

/** Agrupa valores quase iguais (Draco quantiza) e devolve passo e mínimo. */
function gridAxis(values: Float32Array, n: number) {
  const sorted = Array.from(values.subarray(0, n)).sort((a, b) => a - b);
  let count = 1;
  for (let i = 1; i < sorted.length; i++) if (sorted[i]! - sorted[i - 1]! > 0.3) count++;
  const min = sorted[0]!;
  const max = sorted[sorted.length - 1]!;
  return { min, step: count > 1 ? (max - min) / (count - 1) : 1, count };
}

function buildField(): Field | null {
  fieldDirty = false;
  if (tiles.size === 0) return null;
  let total = 0;
  for (const m of tiles) total += m.geometry.attributes.position?.count ?? 0;
  const xs = new Float32Array(total);
  const ss = new Float32Array(total);
  const ys = new Float32Array(total);
  let k = 0;
  for (const m of tiles) {
    m.updateMatrixWorld(true);
    const pos = m.geometry.attributes.position;
    if (!pos) continue;
    for (let i = 0; i < pos.count; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      xs[k] = _v.x;
      ss[k] = -_v.z;
      ys[k] = _v.y;
      k++;
    }
  }
  const ax = gridAxis(xs, k);
  const as = gridAxis(ss, k);
  const nx = ax.count;
  const ns = as.count;
  const h = new Float32Array(nx * ns).fill(Number.NaN);
  for (let i = 0; i < k; i++) {
    const ix = Math.round((xs[i]! - ax.min) / ax.step);
    const is = Math.round((ss[i]! - as.min) / as.step);
    if (ix >= 0 && ix < nx && is >= 0 && is < ns) h[is * nx + ix] = ys[i]!;
  }
  // Buracos (raros): copia o vizinho de cima na mesma coluna
  for (let i = 0; i < h.length; i++) {
    if (Number.isNaN(h[i]!)) h[i] = i >= nx ? h[i - nx]! : i > 0 ? h[i - 1]! : 0;
  }
  return { x0: ax.min, s0: as.min, dx: ax.step, ds: as.step, nx, ns, h };
}

/** Catmull-Rom: valor e derivada em t∈[0,1] entre p1 e p2. */
function cr(p0: number, p1: number, p2: number, p3: number, t: number, out: [number, number]) {
  const a = -p0 + 3 * p1 - 3 * p2 + p3;
  const b = 2 * p0 - 5 * p1 + 4 * p2 - p3;
  const c = -p0 + p2;
  out[0] = 0.5 * (((a * t + b) * t + c) * t + 2 * p1);
  out[1] = 0.5 * ((3 * a * t + 2 * b) * t + c);
}

const _r: [number, number] = [0, 0];
const rowV = [0, 0, 0, 0];
const rowD = [0, 0, 0, 0];

/** Altura + gradiente do campo (null fora dele). */
function sampleField(x: number, s: number, out: GroundHit): boolean {
  if (fieldDirty) field = buildField();
  const f = field;
  if (!f) return false;
  const gx = (x - f.x0) / f.dx;
  const gs = (s - f.s0) / f.ds;
  if (gx < 0 || gs < 0 || gx > f.nx - 1 || gs > f.ns - 1) return false;
  const ix = Math.min(f.nx - 2, Math.floor(gx));
  const is = Math.min(f.ns - 2, Math.floor(gs));
  const tx = gx - ix;
  const ts = gs - is;
  const h = f.h;
  for (let r = 0; r < 4; r++) {
    const row = Math.min(f.ns - 1, Math.max(0, is - 1 + r)) * f.nx;
    const c0 = Math.max(0, ix - 1);
    const c3 = Math.min(f.nx - 1, ix + 2);
    cr(h[row + c0]!, h[row + ix]!, h[row + ix + 1]!, h[row + c3]!, tx, _r);
    rowV[r] = _r[0];
    rowD[r] = _r[1];
  }
  cr(rowV[0]!, rowV[1]!, rowV[2]!, rowV[3]!, ts, _r);
  const y = _r[0];
  const dyds = _r[1] / f.ds;
  cr(rowD[0]!, rowD[1]!, rowD[2]!, rowD[3]!, ts, _r);
  const dydx = _r[0] / f.dx;
  // Three: z = −s → normal = (−dy/dx, 1, dy/ds)
  const len = Math.hypot(dydx, 1, dyds);
  out.y = y;
  out.nx = -dydx / len;
  out.ny = 1 / len;
  out.nz = dyds / len;
  out.fromMesh = true;
  return true;
}

/** Raycast só nas estruturas sob (x, s); atualiza `out` se ficar por cima. */
function sampleStructures(x: number, s: number, out: GroundHit, haveGround: boolean): boolean {
  const z = -s;
  let found = false;
  for (const st of structures) {
    if (!st.box) {
      st.mesh.updateMatrixWorld(true);
      st.box = new THREE.Box3().setFromObject(st.mesh).expandByScalar(0.3);
    }
    const b = st.box;
    if (x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z) continue;
    origin.set(x, b.max.y + 5, z);
    raycaster.set(origin, down);
    raycaster.far = b.max.y - b.min.y + 10;
    hits.length = 0;
    st.mesh.raycast(raycaster, hits);
    if (hits.length === 0) continue;
    let hit = hits[0]!;
    for (const hh of hits) if (hh.point.y > hit.point.y) hit = hh;
    if ((haveGround || found) && hit.point.y <= out.y + 0.01) continue;
    out.y = hit.point.y;
    out.nx = 0;
    out.ny = 1;
    out.nz = 0;
    if (hit.face) {
      _normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
      if (_normal.y < 0) _normal.negate();
      out.nx = _normal.x;
      out.ny = _normal.y;
      out.nz = _normal.z;
    }
    out.fromMesh = true;
    out.kick = /Kick/.test(st.mesh.name);
    found = true;
  }
  return found;
}

export type GroundHit = {
  y: number;
  /** Normal em espaço Three.js (Y up). */
  nx: number;
  ny: number;
  nz: number;
  fromMesh: boolean;
  /** Em cima de uma rampa do mapa (`*_Kick*`) */
  kick?: boolean;
};

/** Hit na neve em (x, worldScroll): campo suave + estruturas por cima. */
export function raycastSnowHit(x: number, worldZ: number): GroundHit | null {
  if (!isTerrainReady()) return null;
  const out: GroundHit = { y: 0, nx: 0, ny: 1, nz: 0, fromMesh: false };
  const ground = sampleField(x, worldZ, out);
  const top = structures.length > 0 && sampleStructures(x, worldZ, out, ground);
  return ground || top ? out : null;
}

/** Altura Y do terreno em (x, worldScroll) ou `null` sem superfície. */
export function raycastSnowSurface(x: number, worldZ: number): number | null {
  return raycastSnowHit(x, worldZ)?.y ?? null;
}

/** Superfície da neve com fallback analítico. */
export function sampleGroundSurfaceY(x: number, worldZ: number): number {
  return raycastSnowSurface(x, worldZ) ?? sampleHeightMesh(x, worldZ);
}

/** Hit completo (altura + normal). Fallback heightmap sem normal de mesh. */
export function sampleGroundHit(x: number, worldZ: number): GroundHit {
  const hit = raycastSnowHit(x, worldZ);
  if (hit) return hit;
  const y = sampleHeightMesh(x, worldZ);
  return { y, nx: 0, ny: 1, nz: 0, fromMesh: false };
}

/** Dev: estruturas registradas (rampas/halfpipe) com caixa em espaço de jogo. */
export function debugStructures() {
  return structures.map((st) => {
    const b = st.box ?? new THREE.Box3().setFromObject(st.mesh);
    return { name: st.mesh.name, x: (b.min.x + b.max.x) / 2, s0: -b.max.z, s1: -b.min.z, h: b.max.y - b.min.y };
  });
}
