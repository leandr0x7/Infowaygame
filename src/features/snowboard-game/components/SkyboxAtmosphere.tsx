"use client";

import { ACTIVE_LIGHTING } from "../lib/postprocess";

/**
 * Iluminação do skybox ativo (`postprocess.skybox_idx` → mountains).
 * `background_sphere.enabled: false` — só clear color + lights (sem esfera).
 * `clear_color.*_t01` sun/sky/amb = 0 — fog usa clear via DynamicFog (fog_t01=1).
 */
export function SkyboxAtmosphere() {
  const L = ACTIVE_LIGHTING;

  return (
    <>
      <color attach="background" args={[L.clearHex]} />
      <ambientLight intensity={L.ambientIntensity} color={L.ambientHex} />
      <hemisphereLight args={[L.hemiSky, L.hemiGround, L.hemiIntensity]} />
    </>
  );
}
