/**
 * Materiais de superfície — GMA Wonderlands `materials.yaml`
 * (assets/config/_decoded/materials.yaml).
 *
 * Friction alto = mais arrasto (asfalto/grama freiam; pista rápida desliza).
 */

/** material.friction.* — valores exatos do yaml */
export const MATERIAL_FRICTION = {
  /** Snow_Any_Pist_Fast */
  piste_fast: 0.1,
  /** Snow_Any_Normal / Snow_Any_Fluffy */
  snow_normal: 0.2,
  /** Snow_Rough / Snow_Any_Powder */
  snow_rough: 0.3,
  /** Snow_Any_Avalanche */
  snow_avalanche: 0.0,
  /** Soft_Ice */
  ice: 0.1,
  /** Soft_Asphalt / Soft_Grass / Soft_Stone / Soft_Mud — fora da pista (suave no freeride aberto) */
  off_piste: 0.55,
} as const;

export type MaterialId = keyof typeof MATERIAL_FRICTION;

/** material.depth.* (referência visual / afundamento) */
export const MATERIAL_DEPTH: Record<MaterialId, number> = {
  piste_fast: -0.1,
  snow_normal: -0.1,
  snow_rough: -0.5,
  snow_avalanche: -0.1,
  ice: -0.1,
  off_piste: -0.1,
};

/** material.spray.* */
export const MATERIAL_SPRAY: Record<MaterialId, number> = {
  piste_fast: 1.5,
  snow_normal: 2.0,
  snow_rough: 2.0,
  snow_avalanche: 1.5,
  ice: 0.5,
  off_piste: 0.5,
};

/**
 * Escala o atrito GMA para o nosso integrador de velocidade.
 * Valores baixos = deslize contínuo (sem “travadeira”).
 */
export const MATERIAL_DRAG_SCALE = 0.68;
