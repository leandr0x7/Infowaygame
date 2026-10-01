import {
  LIFT_BOARD_MAX_SPEED,
  RESORT_MAP_GLB,
  RIDE_END_SCROLL,
  RUN_FINISH_SCROLL,
} from "../constants";
import { isNearLiftStation as isNearLiftStationLegacy } from "../lib/heightmap";

/**
 * Zona de embarque do teleférico (Fase C).
 * No resort Blender: lateral direita perto da cidadizinha / base.
 */
export const LIFT_BOARD_SCROLL_MIN = RESORT_MAP_GLB
  ? RUN_FINISH_SCROLL - 200
  : RUN_FINISH_SCROLL - 10;
export const LIFT_BOARD_SCROLL_MAX = RESORT_MAP_GLB
  ? RIDE_END_SCROLL + 8
  : RUN_FINISH_SCROLL + 20;
/** Linha do lift no jogo (Blender X=−45 → jogo +45). */
export const LIFT_LINE_X = 45;
export const LIFT_BOARD_X_MIN = LIFT_LINE_X - 14;
export const LIFT_BOARD_X_MAX = LIFT_LINE_X + 14;

export function canBoardResortLift(
  playerX: number,
  worldScroll: number,
  speed: number
): boolean {
  if (speed >= LIFT_BOARD_MAX_SPEED) return false;
  if (!RESORT_MAP_GLB) {
    return isNearLiftStationLegacy(playerX, worldScroll);
  }
  if (
    worldScroll < LIFT_BOARD_SCROLL_MIN ||
    worldScroll > LIFT_BOARD_SCROLL_MAX
  ) {
    return false;
  }
  return playerX >= LIFT_BOARD_X_MIN && playerX <= LIFT_BOARD_X_MAX;
}
