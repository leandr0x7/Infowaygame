"use client";

import { Environment } from "@react-three/drei";

/** HDRI CC0 — Poly Haven kloofendal_48d_partly_cloudy_puresky 2K. */
export const EXPLORE_SKY_PATH = "/textures/sky/explore-sky.hdr";

/**
 * Céu + IBL. Sem GlacierSky procedural no modo explorar.
 */
export function ExploreSky() {
  return (
    <Environment
      files={EXPLORE_SKY_PATH}
      background
      environmentIntensity={0.35}
    />
  );
}
