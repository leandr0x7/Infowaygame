"use client";

import { useMemo } from "react";
import { Vector2 } from "three";
import {
  Bloom,
  BrightnessContrast,
  ChromaticAberration,
  EffectComposer,
  HueSaturation,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import {
  BLOOM,
  CHROMATIC,
  COLOR_GRADE,
  FILMGRAIN,
  SATURATION,
  VIGNETTE,
} from "../lib/postprocess";
import { SCENERY_LIGHT } from "../constants";
import { useCastShadows } from "../useShadowQuality";

/**
 * EffectComposer GMA — bloom de neve, saturação, vinheta, grain, chroma.
 * Parâmetros de render.yaml / lightenv / snowbling.dothighlight_th.
 */
export function PostFX({ enabled = true }: { enabled?: boolean }) {
  const desktop = useCastShadows();
  const light = SCENERY_LIGHT || !desktop;
  const chromaOffset = useMemo(
    () => new Vector2(CHROMATIC.offsetX, CHROMATIC.offsetY),
    []
  );

  if (!enabled) return null;

  if (light) {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          intensity={BLOOM.intensity * 0.9}
          luminanceThreshold={BLOOM.luminanceThreshold}
          luminanceSmoothing={BLOOM.luminanceSmoothing}
          mipmapBlur={BLOOM.mipmapBlur}
          radius={BLOOM.radius}
        />
        <HueSaturation
          hue={SATURATION.hue}
          saturation={SATURATION.saturation}
        />
        <BrightnessContrast
          brightness={COLOR_GRADE.brightness}
          contrast={COLOR_GRADE.contrast}
        />
        <Vignette offset={VIGNETTE.offset} darkness={VIGNETTE.darkness} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        intensity={BLOOM.intensity}
        luminanceThreshold={BLOOM.luminanceThreshold}
        luminanceSmoothing={BLOOM.luminanceSmoothing}
        mipmapBlur={BLOOM.mipmapBlur}
        radius={BLOOM.radius}
      />
      <HueSaturation hue={SATURATION.hue} saturation={SATURATION.saturation} />
      <BrightnessContrast
        brightness={COLOR_GRADE.brightness}
        contrast={COLOR_GRADE.contrast}
      />
      <Vignette offset={VIGNETTE.offset} darkness={VIGNETTE.darkness} />
      <Noise opacity={FILMGRAIN.opacity} premultiply />
      <ChromaticAberration offset={chromaOffset} />
    </EffectComposer>
  );
}
