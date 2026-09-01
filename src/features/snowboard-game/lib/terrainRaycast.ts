import * as THREE from "three";
import { sampleHeightMesh } from "./heightmap";

const raycaster = new THREE.Raycaster();
const down = new THREE.Vector3(0, -1, 0);
const origin = new THREE.Vector3();
const hits: THREE.Intersection[] = [];

const terrainMeshes = new Set<THREE.Object3D>();

/** Chunks de neve (`ProceduralSlope`) registram-se aqui para raycast. */
export function registerTerrainMesh(mesh: THREE.Object3D) {
  terrainMeshes.add(mesh);
}

export function unregisterTerrainMesh(mesh: THREE.Object3D) {
  terrainMeshes.delete(mesh);
}

/**
 * Altura Y do terreno de neve em (x, worldScroll) via raio vertical.
 * Retorna `null` se nenhum chunk estiver registrado ou sem hit.
 */
export function raycastSnowSurface(
  x: number,
  worldZ: number,
  rayLift = 2
): number | null {
  if (terrainMeshes.size === 0) return null;

  const threeZ = -worldZ;
  origin.set(x, rayLift + 400, threeZ);
  raycaster.set(origin, down);
  raycaster.far = 820;

  hits.length = 0;
  raycaster.intersectObjects(Array.from(terrainMeshes), false, hits);
  if (hits.length === 0) return null;
  return hits[0]!.point.y;
}

/** Superfície da neve: mesh (raycast) com fallback analítico igual ao rebuild do chunk. */
export function sampleGroundSurfaceY(x: number, worldZ: number): number {
  return raycastSnowSurface(x, worldZ) ?? sampleHeightMesh(x, worldZ);
}
