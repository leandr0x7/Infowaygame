/** Constantes do freeride — carve fluido e realista. */

export type { SpawnAssetId } from "./config/assets";

export const PLAYER_Z = 0;
export const INITIAL_TIME = 75;
export const GATES_TOTAL = 20;

/** Etapa 7 — modos e linhas */
export type SnowboardGameMode = "freeride" | "race";
export type SnowboardLineId = "vale" | "esquerda" | "direita";

export const RACE_GATES_TOTAL = 12;
export const RACE_GATE_INTERVAL_SEC = 5.2;
export const RACE_FINISH_BONUS = 400;
export const RACE_MISS_PENALTY_SEC = 2.5;
export const LINE_OFFSET_X = 16;

export const TRACK_HALF_WIDTH = 42;
export const PISTE_HALF_WIDTH = 9;

export const MIN_SPEED = 0;
export const STOP_SPEED = 0.32;
export const MAX_SPEED = 24;
export const INITIAL_SPEED = 9;
export const SPEED_TO_KMH = 2.8;

/** Resposta de direção (rad/s² efetivo via yawVel) */
export const STEER_RATE = 2.65;
export const YAW_MAX = Math.PI / 2.05;
export const YAW_DAMP = 1.65;
export const STEER_SMOOTH = 6.2;

export const DRAG = 0.42;
export const CUT_PENALTY = 2.4;
/** Freio: prancha de lado (hockey stop). Desacelera até 0. */
export const SIDE_BRAKE = 8;
export const SIDE_BRAKE_STEER = 11;

export const AIR_GRAVITY = 16;
export const JUMP_IMPULSE = 7.2;
export const LANDING_COMPRESS = 0.22;

/** Pop / ollie (Etapa 5) */
export const POP_CHARGE_RATE = 2.4;
export const POP_CHARGE_MIN = 0.18;
export const POP_IMPULSE_MIN = 5.2;
export const POP_IMPULSE_MAX = 10.4;
export const POP_CROUCH = 0.42;

/** Rotação aérea 3 eixos (rad/s) */
export const SPIN_RATE = 6.5;
export const FLIP_RATE = 5.8;
export const CORK_RATE = 5.2;
export const AIR_ROT_DAMP = 0.35;

/** Julgamento de aterrissagem (erro angular soma pitch+roll) */
export const LAND_CLEAN_ERR = 0.42;
export const LAND_SHAKY_ERR = 1.05;
export const LAND_CLEAN_IMPACT = 11;
export const LAND_SLAM_IMPACT = 15.5;
export const LAND_CLEAN_BONUS = 28;
export const LAND_SHAKY_BONUS = 8;
export const LAND_SPIN_BONUS = 18;

export const SPAWN_INTERVAL_SEC = 3.6;
export const GATE_INTERVAL_SEC = 7.5;
export const HIT_RADIUS = 1.4;
export const HIT_Z = 1.5;

export const FLOW_GAIN_PER_SEC = 0.16;
export const FLOW_LOSS_ON_HIT = 0.35;
export const FLOW_MAX = 1;
export const FLOW_MULT_MIN = 1;
export const FLOW_MULT_MAX = 3.2;

/** Combo (Etapa 6) — janela em segundos; mult = 1 + combo * step */
export const COMBO_WINDOW = 3.8;
export const COMBO_MULT_STEP = 0.2;
export const COMBO_MULT_MAX = 4;

export const CHUNK_LENGTH = 56;
export const CHUNK_COUNT = 6;
export const CHUNK_WIDTH = 96;
export const HEIGHT_AMP = 1.2;

export const PLAYER_GROUND_OFFSET = 0.28;
/** Altura do deck da prancha (pés do personagem) */
export const BOARD_DECK_Y = 0.08;
/** Distância downhill inicial (hmZ) — largada em prateleira mais plana */
export const START_SCROLL = 82;

/** Carve vs derrapagem (Etapa 2) */
export const GRIP_CARVE = 0.92;
export const GRIP_SKID = 0.28;
export const SKID_STEER_THRESH = 0.55;
export const EDGE_PRESSURE = 1.15;
export const FALL_LINE_GRAVITY = 9.5;

export const TUCK_SPEED_BONUS = 3.5;
export const MANEUVER_COOLDOWN = 0.55;

export const CAMERA_ZOOM_MIN = 0.55;
export const CAMERA_ZOOM_MAX = 1.8;
export const CAMERA_ZOOM_DEFAULT = 1;

/** Câmera mola (Etapa 4) — accel = k*(target-pos) - c*vel */
export const CAM_SPRING_K = 28;
export const CAM_SPRING_C = 9.5;
export const CAM_LOOK_SPRING_K = 36;
export const CAM_LOOK_SPRING_C = 11;
export const CAM_FOV_BASE = 48;
export const CAM_FOV_SPEED = 0.55;
export const CAM_FOV_AIR = 8;
export const CAM_FOV_SKID = 6;
export const CAM_FOV_SPRING_K = 40;
export const CAM_FOV_SPRING_C = 12;

/** VFX leves (Etapa 8) — contagens baixas de propósito */
export const VFX_SNOW_COUNT = 64;
export const VFX_WIND_COUNT = 18;
export const VFX_RUSH_COUNT = 28;
export const VFX_TRACK_COUNT = 56;
export const VFX_TRACK_SPAWN = 0.48;
export const VFX_SPRAY_POWDER = 96;
export const VFX_SPRAY_ICE = 32;

/** Etapa 9 — neve / grind / halfpipe */
export type SnowType = "powder" | "packed" | "ice" | "slush";

export const SNOW_GRIP_MUL: Record<SnowType, number> = {
  powder: 0.78,
  packed: 1,
  ice: 0.48,
  slush: 0.62,
};
export const SNOW_DRAG_MUL: Record<SnowType, number> = {
  powder: 1.25,
  packed: 1,
  ice: 0.72,
  slush: 1.45,
};
export const SNOW_FLOW_MUL: Record<SnowType, number> = {
  powder: 0.85,
  packed: 1,
  ice: 1.15,
  slush: 0.7,
};
export const HALFPIPE_CYCLE = 140;
export const HALFPIPE_START = 52;
export const HALFPIPE_LEN = 42;
export const GRIND_MOUNT_DIST = 1.35;
export const GRIND_SCORE_TICK = 0.22;
export const GRIND_SCORE_POINTS = 10;
export const GRIND_MIN_SPEED = 7.5;
