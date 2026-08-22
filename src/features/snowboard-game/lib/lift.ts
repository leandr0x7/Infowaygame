/**
 * Lifts — GMA Wonderlands `lift.yaml`
 * Draglift (T-bar / bygel / knapp): cabo, soltura e offsets.
 */

export const DRAGLIFT_GROUND_OFFSET = 3.5;
export const DRAGLIFT_RELEASE_SPEED = 2;
export const DRAGLIFT_PULLDOWN_SPEED = 1;

export const DRAGLIFT_WIRE = {
  meshEnabled: false,
  lineEnabled: true,
  width: 0.5,
  rgba: { r: 0, g: 0, b: 0, a: 0.5 },
} as const;

export const DRAGLIFT_FEET = {
  bygel: { npc: 1.0, player: 0.5 },
  knapp: { npc: 1.3, player: 0.65 },
} as const;

/** Altura do rider no T-bar (solo + offset + pés). */
export function dragliftRideHeight(kind: "bygel" | "knapp" = "bygel", who: "player" | "npc" = "player") {
  return DRAGLIFT_GROUND_OFFSET + DRAGLIFT_FEET[kind][who];
}

export function dragliftLineColor() {
  const { r, g, b, a } = DRAGLIFT_WIRE.rgba;
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}

export function dragliftLineOpacity() {
  return DRAGLIFT_WIRE.rgba.a;
}

/** Liberação do draglift: aplica release_speed. */
export function applyDragliftRelease(p: { speed: number }) {
  p.speed = Math.max(p.speed, DRAGLIFT_RELEASE_SPEED);
}
