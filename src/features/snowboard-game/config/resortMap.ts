/**
 * Mapa Blender no runtime — composição completa (`MapRoot_Resort`).
 * Raycast / física usam só o deck; props (lodge, lift, árvores…) são visuais.
 */

export const RESORT_MAP_GLB_PATH =
  "/models/environment/glacier/resort-map-root.glb";

/** Nomes de mesh do deck (raycast / física). */
export const RESORT_DECK_NAME_HINTS = [
  "BLOCK_MountainDeck",
  "MountainDeck",
] as const;

/** Picos de fundo — material de rocha, sem raycast. */
export const RESORT_PEAK_NAME_HINTS = [
  "BLOCK_Peak",
  "Peak_Back",
  "Peak_L",
  "Peak_R",
  "FAR_Peak",
] as const;
