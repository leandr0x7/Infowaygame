import { useGLTF } from "@react-three/drei";
import {
  BOARDS,
  CHARACTERS,
  COLLECTIBLES,
  ENVIRONMENT,
  OBSTACLES,
  SCENERY_BACKDROP,
} from "./assets";

let preloaded = false;

/** Preload seletivo: loadouts + pool de gameplay (não todos os 40 de uma vez). */
export function preloadSnowboardAssets() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;

  const paths = new Set<string>();
  for (const c of CHARACTERS) paths.add(c.path);
  for (const b of BOARDS) paths.add(b.path);
  for (const c of COLLECTIBLES) paths.add(c.path);
  for (const o of OBSTACLES) paths.add(o.path);
  // Ambiente: só os mais usados nas laterais
  for (const e of ENVIRONMENT.slice(0, 8)) paths.add(e.path);
  paths.add(SCENERY_BACKDROP.path);

  for (const path of paths) {
    useGLTF.preload(path);
  }
}

export function preloadLoadout(characterPath: string, boardPath: string) {
  useGLTF.preload(characterPath);
  useGLTF.preload(boardPath);
}
