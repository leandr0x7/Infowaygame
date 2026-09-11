import { useGLTF } from "@react-three/drei";
import { DESCENT_ONLY, RESORT_MAP_GLB, SANDBOX_OPEN } from "../constants";
import {
  BOARDS,
  CHARACTERS,
  COLLECTIBLES,
  OBSTACLES,
} from "./assets";
import { RESORT_MAP_GLB_PATH } from "./resortMap";

let preloaded = false;

/** Paths já conhecidos — limpar após Context Lost (texturas GPU mortas). */
export function snowboardGlbPaths(): string[] {
  const paths = new Set<string>();
  for (const c of CHARACTERS) paths.add(c.path);
  for (const b of BOARDS) paths.add(b.path);
  if (!SANDBOX_OPEN) {
    for (const c of COLLECTIBLES) paths.add(c.path);
    for (const o of OBSTACLES) paths.add(o.path);
  }
  paths.add("/models/boards/classic-surf.glb");
  paths.add("/models/boards/base-basic-pbr.glb");
  if (RESORT_MAP_GLB) paths.add(RESORT_MAP_GLB_PATH);
  return [...paths];
}

/** Descarta GLTFs cacheados (obrigatório após WebGL Context Lost). */
export function clearSnowboardGltfCache() {
  for (const path of snowboardGlbPaths()) {
    try {
      useGLTF.clear(path);
    } catch {
      /* ignore */
    }
  }
}

/**
 * Preload mínimo — só loadout ativo.
 * Catálogo inteiro (chars+boards+env) no start → Context Lost em GPUs limitadas.
 */
export function preloadSnowboardAssets(
  characterPath?: string,
  boardPath?: string
) {
  if (typeof window === "undefined") return;
  if (characterPath) useGLTF.preload(characterPath);
  if (boardPath) useGLTF.preload(boardPath);
  if (preloaded) return;
  preloaded = true;

  if (RESORT_MAP_GLB) {
    useGLTF.preload(RESORT_MAP_GLB_PATH);
  }
  // Em DESCENT_ONLY não puxa collectibles/obstacles/env
  if (DESCENT_ONLY || SANDBOX_OPEN) return;
  for (const c of COLLECTIBLES.slice(0, 3)) useGLTF.preload(c.path);
  for (const o of OBSTACLES.slice(0, 2)) useGLTF.preload(o.path);
}

export function preloadLoadout(characterPath: string, boardPath: string) {
  useGLTF.preload(characterPath);
  useGLTF.preload(boardPath);
}
