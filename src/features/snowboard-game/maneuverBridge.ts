export type ManeuverId =
  | "jump"
  | "jump_tap"
  | "brake"
  | "steer_left"
  | "steer_right"
  | "spin_left"
  | "spin_right"
  | "tuck"
  | "flip_front"
  | "flip_back";

export type LandingGrade = "clean" | "shaky" | "slam";

type Handler = (id: ManeuverId) => void;

let triggerImpl: Handler = () => {};
let releaseImpl: Handler = () => {};

/** Ponte DOM ↔ física R3F (botões de manobra fora do Canvas). */
export function registerManeuverHandlers(trigger: Handler, release: Handler) {
  triggerImpl = trigger;
  releaseImpl = release;
}

export function triggerManeuverFromUI(id: ManeuverId) {
  triggerImpl(id);
}

export function releaseManeuverFromUI(id: ManeuverId) {
  releaseImpl(id);
}
