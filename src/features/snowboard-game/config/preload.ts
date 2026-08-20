import { useGLTF } from "@react-three/drei";
import { SANDBOX_OPEN } from "../constants";
import {
  BOARDS,
  CHARACTERS,
  COLLECTIBLES,
  ENVIRONMENT,
  OBSTACLES,
  SCENERY_BACKDROP,
} from "./assets";
import { KENNEY_BUILDINGS, KENNEY_CARS, KENNEY_PROPS, KENNEY_TREES } from "./kenney";

let preloaded = false;

/** Preload seletivo — Kenney só o que entra no wrap, sem inundar o primeiro load. */
export function preloadSnowboardAssets() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;

  const paths = new Set<string>();
  for (const c of CHARACTERS) paths.add(c.path);
  for (const b of BOARDS) paths.add(b.path);
  if (!SANDBOX_OPEN) {
    for (const c of COLLECTIBLES) paths.add(c.path);
    for (const o of OBSTACLES) paths.add(o.path);
  }
  for (const e of ENVIRONMENT.slice(0, 6)) paths.add(e.path);
  paths.add("/models/environment/props/igloo.glb");
  paths.add("/models/environment/props/wooden-sign.glb");
  paths.add(KENNEY_CARS[0]!.path);
  paths.add(KENNEY_CARS[2]!.path);
  paths.add(KENNEY_TREES[0]!.path);
  paths.add(KENNEY_BUILDINGS[0]!.path);
  paths.add(KENNEY_PROPS.fence.path);
  paths.add(KENNEY_PROPS.sled.path);
  paths.add(SCENERY_BACKDROP.path);

  for (const path of paths) {
    useGLTF.preload(path);
  }
}

export function preloadLoadout(characterPath: string, boardPath: string) {
  useGLTF.preload(characterPath);
  useGLTF.preload(boardPath);
}
