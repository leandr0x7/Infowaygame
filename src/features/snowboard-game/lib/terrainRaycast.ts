import * as THREE from "three";
import { sampleHeightMesh } from "./heightmap";

const raycaster = new THREE.Raycaster();
const down = new THREE.Vector3(0, -1, 0);
const origin = new THREE.Vector3();
const hits: THREE.Intersection[] = [];
const _normal = new THREE.Vector3();

const terrainMeshes = new Set<THREE.Object3D>();

/** Chunks de neve / deck do resort registram-se aqui para raycast. */
export function registerTerrainMesh(mesh: THREE.Object3D) {
  terrainMeshes.add(mesh);
}

export function unregisterTerrainMesh(mesh: THREE.Object3D) {
  terrainMeshes.delete(mesh);
}

/** Diagnóstico — quantas superfícies estão disponíveis para raycast. */
export function terrainMeshCount(): number {
  return terrainMeshes.size;
}

/**
 * Há superfície real para raycast. Com o mapa GLB o fallback analítico fica
 * ~100 unidades abaixo do deck: sem esta checagem o rider despenca no primeiro
 * frame, antes do GLB registrar.
 */
export function isTerrainReady(): boolean {
  return terrainMeshes.size > 0;
}

export type GroundHit = {
  y: number;
  /** Normal em espaço Three.js (Y up). Null se fallback heightmap. */
  nx: number;
  ny: number;
  nz: number;
  fromMesh: boolean;
};

/**
 * Hit vertical na neve em (x, worldScroll).
 * Prefer mesh registrada; senão heightmap (sem normal de mesh).
 */
export function raycastSnowHit(
  x: number,
  worldZ: number,
  rayLift = 80
): GroundHit | null {
  if (terrainMeshes.size === 0) return null;

  const threeZ = -worldZ;
  // Altura do deck resort pode passar de 100 após scale — origem bem acima
  origin.set(x, Math.max(rayLift + 400, 5000), threeZ);
  raycaster.set(origin, down);
  raycaster.far = 10000;

  hits.length = 0;
  const list = Array.from(terrainMeshes);
  for (const m of list) m.updateMatrixWorld(true);
  raycaster.intersectObjects(list, false, hits);
  if (hits.length === 0) return null;

  const hit = hits[0]!;
  let nx = 0;
  let ny = 1;
  let nz = 0;
  if (hit.face) {
    _normal.copy(hit.face.normal);
    const obj = hit.object as THREE.Mesh;
    _normal.transformDirection(obj.matrixWorld);
    if (_normal.y < 0) _normal.negate();
    const len = _normal.length() || 1;
    nx = _normal.x / len;
    ny = _normal.y / len;
    nz = _normal.z / len;
  }
  return { y: hit.point.y, nx, ny, nz, fromMesh: true };
}

/**
 * Altura Y do terreno de neve em (x, worldScroll) via raio vertical.
 * Retorna `null` se nenhum chunk estiver registrado ou sem hit.
 */
export function raycastSnowSurface(
  x: number,
  worldZ: number,
  rayLift = 80
): number | null {
  return raycastSnowHit(x, worldZ, rayLift)?.y ?? null;
}

/** Superfície da neve: mesh (raycast) com fallback analítico igual ao rebuild do chunk. */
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
