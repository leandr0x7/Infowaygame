/** Constantes do freeride — carve fluido e realista. */

export type { SpawnAssetId } from "./config/assets";

import {
  AIR_FRICTION,
  BREAKING_POWER,
  FLIP_ACCELERATION,
  FLIP_DECELERATION,
  GROUND_DECELERATION,
  GROUND_FRICTION_BASE,
  GROUND_PULL_FORCE,
  JUMP_STRENGTH,
  ROLL_ACCELERATION,
  ROLL_DECELERATION,
  SPIN_ACCELERATION,
  SPIN_DECELERATION,
  TURN_AROUND_SPEED,
  TURN_GROUND_MAX_RAD,
  turnAroundRadPerSec,
} from "./usePlayerPhysics";
import {
  MATERIAL_DRAG_SCALE,
  MATERIAL_FRICTION,
  MATERIAL_SPRAY,
} from "./lib/materials";

export {
  AIR_FRICTION,
  BREAKING_POWER,
  FLIP_ACCELERATION,
  FLIP_DECELERATION,
  GROUND_DECELERATION,
  GROUND_FRICTION_BASE,
  GROUND_PULL_FORCE,
  JUMP_STRENGTH,
  ROLL_ACCELERATION,
  ROLL_DECELERATION,
  SPIN_ACCELERATION,
  SPIN_DECELERATION,
  TURN_AROUND_SPEED,
  TURN_GROUND_MAX_RAD,
  turnAroundRadPerSec,
  MATERIAL_DRAG_SCALE,
  MATERIAL_FRICTION,
  MATERIAL_SPRAY,
};

/**
 * Sandbox temporário: pista aberta para construir o ambiente.
 * Sem timer, sem Race, sem ranking/submit, sem spawns de competição.
 * Voltar a `false` quando a competição for redefinida.
 */
export const SANDBOX_OPEN = true;

/**
 * Só a descida: sem rampas/kickers/rails, sem obstáculos/itens,
 * sem décor pesado. Liga enquanto o freeride estiver lento.
 */
export const DESCENT_ONLY = true;

/**
 * Kits Glacier (Blender) nas laterais — leve, pode ficar ON com DESCENT_ONLY.
 * Off automático quando `RESORT_MAP_GLB` (mapa completo já traz props).
 * Desligado por padrão: module-preloads + dezenas de GLBs → WebGL Context Lost
 * (tela só clear-color azul; física/HUD seguem no CPU).
 */
export const GLACIER_DRESSING = false;

/**
 * MapRoot_Resort (Blender) — `resort-map-root.glb` (deck + props).
 * Raycast só no `BLOCK_MountainDeck`; props são visuais.
 */
export const RESORT_MAP_GLB = true;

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

export const TRACK_HALF_WIDTH = 170;
export const PISTE_HALF_WIDTH = 34;

export const MIN_SPEED = 0;
export const STOP_SPEED = 0.22;
/** Ritmo controlável — fluidez no gelo, não foguete */
export const MAX_SPEED = 58;
/** Largada suave — o jogador sente a prancha pegar no gelo */
export const INITIAL_SPEED = 5.5;
export const SPEED_TO_KMH = 2.55;

/**
 * Direção / freio / pulo — mapeados de player.yaml (valores exatos GMA).
 * Acelera até `TURN_GROUND_MAX_RAD`; desacelera com `GROUND_DECELERATION`.
 */
export const STEER_RATE = TURN_GROUND_MAX_RAD * 2.35;
/**
 * Cap de virada no solo — GMA `turn_cap_deg` (~30° standard / 50° sharp).
 * ±π/4 evita acumular yaw até inverter o personagem.
 */
export const YAW_MAX = Math.PI / 4;
/** Lean corporal (roll) — leve, nunca flip */
export const PLAYER_LEAN_MAX = 0.55;
/** Carve visual: inclinação máxima prancha+rider no eixo Z local (graus → rad) */
export const BOARD_LEAN_MAX = (25 * Math.PI) / 180;
/** Velocidade do lerp de inclinação (input → roll) */
export const BOARD_LEAN_SPEED = 5;
/** Inclinação máx. acompanhando o terreno (pitch/roll da normal) */
export const PLAYER_SLOPE_TILT_MAX = 0.85;
/** player.frame_interpolation — base do slerp visual */
export const PLAYER_FRAME_INTERP = 10;
/** Fallback expo — o loop aplica ground_deceleration linear no solo */
export const YAW_DAMP = 1.05;
export const STEER_SMOOTH = 9.5;

/** Atrito base — leve o bastante pra planar, com controle */
export const DRAG = GROUND_FRICTION_BASE * 0.18;
export const CUT_PENALTY = 0.95;
/** Freio hockey automático — leve; freio forte só no S/pull */
export const SIDE_BRAKE = BREAKING_POWER * 0.28;
export const SIDE_BRAKE_STEER = BREAKING_POWER * 0.4;
/** Freio S / pull — player.breaking.power */
export const PULL_BRAKE = BREAKING_POWER;

export const AIR_GRAVITY = 16;
/** player.jump_strenght */
export const JUMP_IMPULSE = JUMP_STRENGTH;
export const LANDING_COMPRESS = 0.22;

/** Pop / ollie — ancorado no jump_strenght GMA */
export const POP_CHARGE_RATE = 2.4;
export const POP_CHARGE_MIN = 0.18;
export const POP_IMPULSE_MIN = JUMP_STRENGTH;
export const POP_IMPULSE_MAX = JUMP_STRENGTH * 1.55;
export const POP_CROUCH = 0.42;
/**
 * Fração do impulso vertical convertida em empurrão horizontal no nariz
 * (pulo segue o lado pra onde a prancha aponta).
 */
export const POP_FORWARD_FRAC = 0.55;

/**
 * Controles touch: Esq+Dir juntos = pulo; alternar (rebolada) = impulso pra frente.
 * Janela em ms entre taps opostos; aceleração aplicada no loop de física.
 */
export const SHIMMY_WINDOW_MS = 520;
export const SHIMMY_ENERGY_STEP = 0.55;
export const SHIMMY_ENERGY_MAX = 1.6;
/** Impulso da rebolada — principal forma de andar no plano / subir */
export const SHIMMY_ACCEL = 14.5;
export const SHIMMY_ENERGY_DECAY = 0.95;
/** Rebolada puxa pro lado mais baixo (sair de buracos). */
export const SHIMMY_SEEK_LATERAL = 9;
export const SHIMMY_SEEK_YAW = 1.6;
/** Em paredão: ainda esquiável, sem boost de “motor”. */
export const WALL_SKI_ALIGN = 0.2;
export const WALL_SKI_BOOST = 0;
/** Esq e Dir pressionados dentro desta janela = pulo (não confunde com rebolada) */
export const BOTH_JUMP_WINDOW_MS = 140;
/** Fração do pop ao pular com os dois botões ao mesmo tempo */
export const BOTH_BUTTONS_JUMP_CHARGE = 0.62;

/** Rotação aérea — player.spin / flip / roll (yaml) */
export const SPIN_RATE = SPIN_ACCELERATION * 0.65;
export const FLIP_RATE = FLIP_ACCELERATION * 0.72;
export const CORK_RATE = ROLL_ACCELERATION * 0.65;
export const AIR_ROT_DAMP = SPIN_DECELERATION * 0.025;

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
/** 1 atrás + 8 à frente — cobertura sem custo dos 12 */
export const CHUNK_COUNT = 9;
export const CHUNK_WIDTH = 320;
/** Ondulação / mounds mais legíveis (Onda 1 — refs GMA) */
export const HEIGHT_AMP = 5.4;

export const PLAYER_GROUND_OFFSET = 0.28;
/** Folga acima da superfície (raycast) — evita flicker / afundar na neve */
export const TERRAIN_SURFACE_CLEARANCE = 0.05;
/** Altura do deck da prancha (pés do personagem) */
export const BOARD_DECK_Y = 0.08;
/** Comprimento padronizado de todas as pranchas (mundo) */
export const BOARD_TARGET_LENGTH = 1.85;
/** Altura padronizada dos riders após fit do bounding box */
export const RIDER_TARGET_HEIGHT = 1.45;
/** Distância downhill inicial (hmZ) — largada no alto da face */
export const START_SCROLL = 82;

/**
 * Comprimento da descida (alongar neve ×1.35: span Y 564→737 → ~1141 u).
 * Antes: 874. Platô da cidadizinha preservado (~t≥0.87).
 */
export const RUN_FINISH_SCROLL = START_SCROLL + 1141;

/**
 * Largada do rider. Cume ainda tem platô; a descida útil começa um pouco abaixo.
 * (mesma fração relativa pós-alongar neve)
 */
export const RIDE_SPAWN_SCROLL = RESORT_MAP_GLB ? 211 : START_SCROLL;

export const RUN_PLAZA_END = RUN_FINISH_SCROLL + 24;

/**
 * Fim navegável. A malha do resort termina em `RUN_FINISH_SCROLL`; passar disso
 * deixava o raycast sem superfície e o rider caía no vazio.
 * Platô da vila: últimos ~15% do run.
 */
export const RIDE_END_SCROLL = RESORT_MAP_GLB
  ? RUN_FINISH_SCROLL - 10
  : RUN_PLAZA_END;
export const LIFT_DURATION_SEC = 18;
export const LIFT_BOARD_MAX_SPEED = 5.5;

/** Carve vs derrapagem (Etapa 2) */
export const GRIP_CARVE = 0.94;
export const GRIP_SKID = 0.42;
export const SKID_STEER_THRESH = 0.78;
export const EDGE_PRESSURE = 0.95;
/**
 * Gravidade ao longo da prancha — ritmo de descida controlável.
 */
export const FALL_LINE_GRAVITY = 30;
/** Amostra de altura à frente da prancha p/ calcular grade */
export const BOARD_GRADE_LOOKAHEAD = 2.8;

export const TUCK_SPEED_BONUS = 1.2;
export const MANEUVER_COOLDOWN = 0.55;

export const CAMERA_ZOOM_MIN = 0.7;
export const CAMERA_ZOOM_MAX = 1.7;
export const CAMERA_ZOOM_DEFAULT = 1;

/**
 * Constantes espelhadas de GMA Wonderlands `camera.yaml`
 * (assets/config/_decoded/camera.yaml).
 */
export const CAM_FOV_BASE = 42; // tilt-shift / isométrico GMA
export const CAM_NEAR = 0.1; // evita clipping perto do rider
/** Far alto — sem “vazio/limbo” no horizonte da montanha */
export const CAM_FAR = 3000;
/** Pitch permitido (graus) — camera.degree_range */
export const CAM_DEGREE_MIN = 40;
export const CAM_DEGREE_MAX = 55;
/** Offset isométrico GMA ≈ [0, 20, 20] (phi 45°, dist √800) */
/**
 * Pitch da câmera. 45° (GMA original) na descida do mapa Blender aponta só
 * para o chão — 26° mantém horizonte e a rota à frente visíveis.
 */
export const CAM_BEHIND_PHI_DEG = 26;
export const CAM_BEHIND_DIST = 28.28;
/** cam.behind.player_t — quanto o look-at puxa para o jogador */
export const CAM_BEHIND_PLAYER_T = 0.65;
/** camera.player_screen_y */
export const CAM_PLAYER_SCREEN_Y = 0.15;
/** camera.offset_dist_mul */
export const CAM_OFFSET_DIST_MUL = 0.999;
/** camera.rot_speed_mul */
export const CAM_ROT_SPEED_MUL = 2;
/**
 * Interpolação tipo GMA (por frame ~60fps):
 * halfpipecam.src_to_dst_eye_interpolation_t / topdown_focus_playerpos_t
 */
export const CAM_EYE_INTERP_T = 0.99;
export const CAM_FOCUS_INTERP_T = 0.99;
/** camera.topdown_offset_t — offset segue mais lento que o olho */
export const CAM_OFFSET_INTERP_T = 0.6;
/** camera.inclination_smoothener */
export const CAM_INCLINATION_SMOOTH = 0.03;
export const CAM_INCLINATION_OFFSET = 0.01;
export const CAM_INCLINATION_MIN = -0.2;
export const CAM_INCLINATION_MAX = 0.4;
/** camera.flying_* */
export const CAM_FLYING_DIST_MUL = -0.3;
export const CAM_FLYING_OFFSET_MUL = -0.15;
/** camera.shake.* */
export const CAM_SHAKE_K = 0.9;
export const CAM_SHAKE_START = 0.4;
export const CAM_SHAKE_SPEED = 8;
export const CAM_SHAKE_POWER = 0.7;

const CAM_PHI_RAD = (CAM_BEHIND_PHI_DEG * Math.PI) / 180;

/** Vista isométrica / tilt-shift estilo Grand Mountain Adventure. */
export const CAM_AERIAL = true;
export const CAM_AERIAL_HEIGHT = CAM_BEHIND_DIST * Math.sin(CAM_PHI_RAD);
export const CAM_AERIAL_BACK = CAM_BEHIND_DIST * Math.cos(CAM_PHI_RAD);
export const CAM_AERIAL_LOOK_AHEAD = CAM_BEHIND_DIST * (1 - CAM_BEHIND_PLAYER_T);
export const CAM_AERIAL_LOOK_Y = -CAM_BEHIND_DIST * CAM_PLAYER_SCREEN_Y;
export const CAM_AERIAL_YAW_BLEND = 0.14;
export const CAM_AERIAL_FOV = CAM_FOV_BASE;

/** Springs (legado) — amortecimento derivado da inércia GMA */
export const CAM_SPRING_K = 28 * CAM_ROT_SPEED_MUL;
export const CAM_SPRING_C = 14;
export const CAM_LOOK_SPRING_K = 32 * CAM_ROT_SPEED_MUL;
export const CAM_LOOK_SPRING_C = 15;
export const CAM_YAW_SPRING_K = 12 * CAM_ROT_SPEED_MUL;
export const CAM_YAW_SPRING_C = 8;
export const CAM_FOLLOW_BACK =
  CAM_BEHIND_DIST * Math.cos(CAM_PHI_RAD) * CAM_OFFSET_DIST_MUL;
export const CAM_FOLLOW_HEIGHT = CAM_BEHIND_DIST * Math.sin(CAM_PHI_RAD);
export const CAM_LOOK_AHEAD = CAM_BEHIND_DIST * (1 - CAM_BEHIND_PLAYER_T) * 0.45;
export const CAM_LOOK_Y = CAM_FOLLOW_HEIGHT * CAM_PLAYER_SCREEN_Y;
export const CAM_FOV_SPEED = 0.35;
export const CAM_FOV_AIR = 8;
export const CAM_FOV_SKID = 6;
export const CAM_FOV_SPRING_K = 40;
export const CAM_FOV_SPRING_C = 12;

/** VFX leves (Etapa 8 + 22 perf) — contagens baixas de propósito */
export const VFX_SNOW_COUNT = DESCENT_ONLY ? 18 : 40;
export const VFX_WIND_COUNT = DESCENT_ONLY ? 6 : 12;
export const VFX_RUSH_COUNT = DESCENT_ONLY ? 8 : 18;
export const VFX_TRACK_COUNT = DESCENT_ONLY ? 48 : 96;
/** Distância entre sulcos — menor = rastro contínuo no gelo */
export const VFX_TRACK_SPAWN = DESCENT_ONLY ? 0.32 : 0.22;
/** Altura das bermas (lábios de neve empurrada) acima da superfície */
export const TRACK_BERM_HEIGHT = 0.048;
/** Afundamento base do canal do sulco (além de MATERIAL_DEPTH) */
export const TRACK_GROOVE_SINK = 0.035;
/** Vida do sulco (segundos) */
export const TRACK_LIFE_SEC = DESCENT_ONLY ? 14 : 24;
/** Spray — cap mobile (Etapa 22) */
export const VFX_SPRAY_POWDER = DESCENT_ONLY ? 48 : 96;
export const VFX_SPRAY_ICE = DESCENT_ONLY ? 16 : 32;
/** Clumps de neve na borda do rastro (carve) */
export const VFX_TRACK_EDGE_CLUMPS = DESCENT_ONLY ? 16 : 36;
/** Taxa máx. de spawn de pó / frame */
export const VFX_SPRAY_SPAWN_CAP = DESCENT_ONLY ? 6 : 12;
/** Ribbon carve / wake — segmentos (LOD) */
export const VFX_TRAIL_SEGMENTS = DESCENT_ONLY ? 28 : 56;
export const VFX_WAKE_SEGMENTS = DESCENT_ONLY ? 10 : 18;
/** Skip de frames p/ atualizar ribbon do wake (perf) */
export const VFX_WAKE_UPDATE_EVERY = DESCENT_ONLY ? 2 : 1;

/** Em desenvolvimento o cenário fica mais leve (menos meshes/frame). */
export const SCENERY_LIGHT =
  typeof process !== "undefined" && process.env.NODE_ENV === "development";

/** Etapa 9 — neve / grind / halfpipe (+ materiais GMA) */
export type SnowType =
  | "piste_fast"
  | "packed"
  | "powder"
  | "ice"
  | "slush"
  | "off";

/** Atrito por superfície — valores baixos = glide contínuo (Etapa 20) */
export const SURFACE_FRICTION: Record<SnowType, number> = {
  piste_fast: MATERIAL_FRICTION.piste_fast, // 0.1 — desliza
  packed: MATERIAL_FRICTION.snow_normal * 0.9, // ~0.18
  powder: MATERIAL_FRICTION.snow_rough * 1.05, // ~0.315 — afunda / freia
  slush: MATERIAL_FRICTION.snow_rough * 0.9,
  ice: MATERIAL_FRICTION.ice * 0.55, // ~0.055 — slide máximo
  off: MATERIAL_FRICTION.off_piste * 0.85,
};

export const SNOW_GRIP_MUL: Record<SnowType, number> = {
  piste_fast: 1.08,
  powder: 0.78,
  packed: 1,
  ice: 0.42,
  slush: 0.72,
  off: 0.68,
};

/** Amortecimento de yaw — ice < 1 = derrapa mais tempo */
export const SNOW_YAW_DAMP_MUL: Record<SnowType, number> = {
  piste_fast: 0.92,
  powder: 1.2,
  packed: 1,
  ice: 0.48,
  slush: 1.1,
  off: 1.15,
};

/** Multiplicador legado — preferir SURFACE_FRICTION no integrador */
export const SNOW_DRAG_MUL: Record<SnowType, number> = {
  piste_fast: 0.4,
  powder: 1.15,
  packed: 0.8,
  ice: 0.35,
  slush: 1.1,
  off: 1.4,
};

export const SNOW_FLOW_MUL: Record<SnowType, number> = {
  piste_fast: 1.15,
  powder: 0.8,
  packed: 1,
  ice: 1.2,
  slush: 0.65,
  off: 0.3,
};

export const SNOW_SPRAY_MUL: Record<SnowType, number> = {
  piste_fast: MATERIAL_SPRAY.piste_fast * 0.45,
  packed: MATERIAL_SPRAY.snow_normal * 0.75,
  powder: MATERIAL_SPRAY.snow_rough * 1.45,
  slush: MATERIAL_SPRAY.snow_rough * 1.05,
  ice: MATERIAL_SPRAY.ice * 0.28,
  off: 1.25,
};

/** Largura do rastro / carve (Etapa 20) */
export const SNOW_TRAIL_WIDTH_MUL: Record<SnowType, number> = {
  piste_fast: 0.7,
  packed: 1,
  powder: 1.7,
  slush: 1.35,
  ice: 0.55,
  off: 1.6,
};

/** Profundidade do wake sob a board */
export const SNOW_WAKE_DEPTH_MUL: Record<SnowType, number> = {
  piste_fast: 0.55,
  packed: 1,
  powder: 1.55,
  slush: 1.25,
  ice: 0.4,
  off: 1.4,
};
export const HALFPIPE_CYCLE = 140;
export const HALFPIPE_START = 52;
export const HALFPIPE_LEN = 42;
export const GRIND_MOUNT_DIST = 1.35;
export const GRIND_SCORE_TICK = 0.22;
export const GRIND_SCORE_POINTS = 10;
export const GRIND_MIN_SPEED = 7.5;
