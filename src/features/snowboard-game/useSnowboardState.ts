import { create } from "zustand";
import {
  COLLECTIBLES_BY_ID,
  isObstacleAsset,
  OBSTACLES_BY_ID,
  type SpawnAssetId,
} from "./config/assets";
import {
  CAMERA_ZOOM_DEFAULT,
  CAMERA_ZOOM_MAX,
  CAMERA_ZOOM_MIN,
  COMBO_MULT_MAX,
  COMBO_MULT_STEP,
  COMBO_WINDOW,
  FLOW_LOSS_ON_HIT,
  FLOW_MAX,
  FLOW_MULT_MAX,
  FLOW_MULT_MIN,
  GATES_TOTAL,
  INITIAL_SPEED,
  INITIAL_TIME,
  RACE_FINISH_BONUS,
  RACE_GATES_TOTAL,
  RACE_MISS_PENALTY_SEC,
  SANDBOX_OPEN,
  SPEED_TO_KMH,
  type SnowboardGameMode,
  type SnowboardLineId,
  type SnowType,
} from "./constants";
import { DRAGLIFT_RELEASE_SPEED } from "./lib/lift";
import { aplicarCombo } from "./lib/missions";

export type GameStatus = "IDLE" | "PLAYING" | "LIFTING" | "GAME_OVER";

export type EntityKind = "collectible" | "obstacle" | "gate";

export interface SpawnedEntity {
  id: string;
  kind: EntityKind;
  assetId?: SpawnAssetId;
  x: number;
  z: number;
  lockedY?: number;
  collected: boolean;
  /** Índice do gate na corrida (1-based), se aplicável */
  gateIndex?: number;
}

export type ScoreOpts = {
  buildCombo?: boolean;
  breakCombo?: boolean;
  keepHeat?: boolean;
};

interface GameState {
  score: number;
  scorePopup: number;
  timeLeft: number;
  status: GameStatus;
  itemsCollected: number;
  /** Itens/portões errados na descida */
  wrongPicks: number;
  /** Acertos seguidos (multiplica o ponto; erro zera) */
  sequencia: number;
  maxSequencia: number;
  gatesPassed: number;
  gatesMissed: number;
  gatesTotal: number;
  flow: number;
  speed: number;
  playerX: number;
  worldScroll: number;
  yaw: number;
  trickLabel: string | null;
  combo: number;
  comboHeat: number;
  maxCombo: number;
  cameraZoom: number;
  entities: SpawnedEntity[];
  elapsedSec: number;
  /** Etapa 7 */
  gameMode: SnowboardGameMode;
  lineId: SnowboardLineId;
  racePenaltySec: number;
  snowType: SnowType;
  grinding: boolean;
  inHalfpipe: boolean;
  /** Aviso de perigo (avalanche) no HUD */
  hazardBanner: string | null;
  setHazardBanner: (msg: string | null) => void;
  /** Soterrado pela avalanche (tela de neve + renascendo) */
  soterrado: boolean;
  setGameMode: (mode: SnowboardGameMode) => void;
  setLineId: (line: SnowboardLineId) => void;
  startGame: () => void;
  beginLift: () => void;
  finishLift: () => void;
  resetRun: () => void;
  returnToLobby: () => void;
  nudgeCameraZoom: (delta: number) => void;
  setCameraZoom: (zoom: number) => void;
  setPhysicsDisplay: (p: {
    playerX: number;
    worldScroll: number;
    yaw: number;
    speed: number;
    flow: number;
    trickLabel?: string | null;
    snowType?: SnowType;
    grinding?: boolean;
    inHalfpipe?: boolean;
  }) => void;
  addScore: (rawPoints: number, opts?: ScoreOpts) => void;
  grantBonus: (rawPoints: number, opts?: ScoreOpts) => number;
  breakCombo: () => void;
  tickCombo: (dt: number) => void;
  passGate: () => void;
  missGate: () => void;
  finishRace: () => void;
  applyHit: (timePenalty: number) => void;
  tickTimer: () => void;
  tickElapsed: (delta: number) => void;
  setEntities: (entities: SpawnedEntity[]) => void;
  spawnEntity: (entity: SpawnedEntity) => void;
  collectEntity: (id: string) => void;
  /** Acerto/erro de missão: aplica a sequência e devolve os pontos dados */
  pontuar: (base: number, ok: boolean) => number;
  finishRun: () => void;
}

let entityCounter = 0;

export function nextEntityId() {
  entityCounter += 1;
  return `ent-${entityCounter}`;
}

export function flowMultiplier(flow: number) {
  return (
    FLOW_MULT_MIN +
    (FLOW_MULT_MAX - FLOW_MULT_MIN) * Math.max(0, Math.min(1, flow))
  );
}

export function comboMultiplier(combo: number) {
  if (combo <= 0) return 1;
  return Math.min(COMBO_MULT_MAX, 1 + combo * COMBO_MULT_STEP);
}

export function totalScoreMultiplier(flow: number, combo: number) {
  return flowMultiplier(flow) * comboMultiplier(combo);
}

export function speedToKmh(speed: number) {
  return Math.round(Math.abs(speed) * SPEED_TO_KMH);
}

/** Cronômetro Race: mm:ss.d */
export function formatRaceClock(sec: number) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  const whole = Math.floor(rem);
  const tenth = Math.floor((rem - whole) * 10);
  return `${m}:${whole.toString().padStart(2, "0")}.${tenth}`;
}

export function raceClockSec(elapsedSec: number, racePenaltySec: number) {
  return elapsedSec + racePenaltySec;
}

function applyPoints(
  get: () => GameState,
  set: (
    partial: Partial<GameState> | ((s: GameState) => Partial<GameState>)
  ) => void,
  rawPoints: number,
  opts?: ScoreOpts,
  extra?: Partial<GameState>
) {
  if (opts?.breakCombo) {
    get().breakCombo();
  } else if (opts?.buildCombo !== false && rawPoints > 0) {
    const next = get().combo + 1;
    set({
      combo: next,
      comboHeat: 1,
      maxCombo: Math.max(get().maxCombo, next),
    });
  } else if (opts?.keepHeat && get().combo > 0) {
    set({ comboHeat: 1 });
  }

  const state = get();
  const mult = totalScoreMultiplier(state.flow, state.combo);
  const gained = Math.round(rawPoints * mult);
  set((s) => ({
    score: s.score + gained,
    scorePopup: gained,
    ...extra,
  }));
  return gained;
}

export const useSnowboardState = create<GameState>((set, get) => ({
  score: 0,
  scorePopup: 0,
  timeLeft: INITIAL_TIME,
  status: "IDLE",
  itemsCollected: 0,
  wrongPicks: 0,
  sequencia: 0,
  maxSequencia: 0,
  gatesPassed: 0,
  gatesMissed: 0,
  gatesTotal: GATES_TOTAL,
  flow: 0.35,
  speed: INITIAL_SPEED,
  playerX: 0,
  worldScroll: 0,
  yaw: 0,
  trickLabel: null,
  combo: 0,
  comboHeat: 0,
  maxCombo: 0,
  cameraZoom: CAMERA_ZOOM_DEFAULT,
  entities: [],
  elapsedSec: 0,
  gameMode: "freeride",
  lineId: "vale",
  racePenaltySec: 0,
  snowType: "packed",
  grinding: false,
  inHalfpipe: false,
  hazardBanner: null,
  soterrado: false,

  setGameMode: (mode) =>
    set({ gameMode: SANDBOX_OPEN ? "freeride" : mode }),
  setLineId: (line) => set({ lineId: line }),
  setHazardBanner: (msg) => {
    if (get().hazardBanner === msg) return;
    set({ hazardBanner: msg });
  },

  startGame: () => {
    const mode = SANDBOX_OPEN ? "freeride" : get().gameMode;
    const isRace = mode === "race";
    set({
      gameMode: mode,
      score: 0,
      scorePopup: 0,
      timeLeft: isRace ? 0 : INITIAL_TIME,
      status: "PLAYING",
      itemsCollected: 0,
      wrongPicks: 0,
      sequencia: 0,
      maxSequencia: 0,
      gatesPassed: 0,
      gatesMissed: 0,
      gatesTotal: isRace ? RACE_GATES_TOTAL : GATES_TOTAL,
      flow: 0.35,
      speed: INITIAL_SPEED,
      playerX: 0,
      worldScroll: 0,
      yaw: 0,
      trickLabel: null,
      combo: 0,
      comboHeat: 0,
      maxCombo: 0,
      cameraZoom: CAMERA_ZOOM_DEFAULT,
      entities: [],
      elapsedSec: 0,
      racePenaltySec: 0,
      snowType: "packed" as const,
      grinding: false,
      inHalfpipe: false,
      hazardBanner: null,
      soterrado: false,
    });
  },

  beginLift: () => {
    if (get().status !== "PLAYING") return;
    set({ status: "LIFTING", trickLabel: "Teleférico" });
  },

  finishLift: () => {
    if (get().status !== "LIFTING") return;
    // draglift.release_speed
    set({ status: "PLAYING", trickLabel: null, speed: DRAGLIFT_RELEASE_SPEED });
  },

  returnToLobby: () => set({ status: "IDLE" }),

  resetRun: () => {
    const mode = get().gameMode;
    const isRace = mode === "race";
    set({
      score: 0,
      scorePopup: 0,
      timeLeft: isRace ? 0 : INITIAL_TIME,
      itemsCollected: 0,
      wrongPicks: 0,
      sequencia: 0,
      maxSequencia: 0,
      gatesPassed: 0,
      gatesMissed: 0,
      gatesTotal: isRace ? RACE_GATES_TOTAL : GATES_TOTAL,
      flow: 0.35,
      speed: INITIAL_SPEED,
      playerX: 0,
      worldScroll: 0,
      yaw: 0,
      trickLabel: null,
      combo: 0,
      comboHeat: 0,
      maxCombo: 0,
      cameraZoom: CAMERA_ZOOM_DEFAULT,
      entities: [],
      elapsedSec: 0,
      racePenaltySec: 0,
      snowType: "packed",
      grinding: false,
      inHalfpipe: false,
      hazardBanner: null,
      soterrado: false,
    });
  },

  nudgeCameraZoom: (delta) =>
    set((s) => ({
      cameraZoom: Math.max(
        CAMERA_ZOOM_MIN,
        Math.min(CAMERA_ZOOM_MAX, s.cameraZoom + delta)
      ),
    })),

  setCameraZoom: (zoom) =>
    set({
      cameraZoom: Math.max(CAMERA_ZOOM_MIN, Math.min(CAMERA_ZOOM_MAX, zoom)),
    }),

  setPhysicsDisplay: (p) =>
    set({
      playerX: p.playerX,
      worldScroll: p.worldScroll,
      yaw: p.yaw,
      speed: p.speed,
      flow: p.flow,
      ...(p.trickLabel !== undefined ? { trickLabel: p.trickLabel } : {}),
      ...(p.snowType !== undefined ? { snowType: p.snowType } : {}),
      ...(p.grinding !== undefined ? { grinding: p.grinding } : {}),
      ...(p.inHalfpipe !== undefined ? { inHalfpipe: p.inHalfpipe } : {}),
    }),

  breakCombo: () => set({ combo: 0, comboHeat: 0 }),

  tickCombo: (dt) => {
    const { combo, comboHeat } = get();
    if (combo <= 0) return;
    const next = comboHeat - dt / COMBO_WINDOW;
    if (next <= 0) {
      set({ combo: 0, comboHeat: 0 });
    } else {
      set({ comboHeat: next });
    }
  },

  addScore: (rawPoints, opts) => {
    applyPoints(get, set, rawPoints, opts, {
      itemsCollected: get().itemsCollected + 1,
    });
  },

  grantBonus: (rawPoints, opts) => {
    return applyPoints(get, set, rawPoints, opts);
  },

  passGate: () => {
    const nextPassed = Math.min(get().gatesTotal, get().gatesPassed + 1);
    applyPoints(get, set, 40, { buildCombo: true }, {
      gatesPassed: nextPassed,
      flow: Math.min(FLOW_MAX, get().flow + 0.08),
    });
    const s = get();
    if (s.gameMode === "race" && !SANDBOX_OPEN && nextPassed >= s.gatesTotal) {
      get().finishRace();
    }
  },

  missGate: () => {
    const s = get();
    if (s.status !== "PLAYING") return;
    const missed = s.gatesMissed + 1;
    const resolved = s.gatesPassed + missed;
    set({
      gatesMissed: missed,
      racePenaltySec:
        s.gameMode === "race"
          ? s.racePenaltySec + RACE_MISS_PENALTY_SEC
          : s.racePenaltySec,
      combo: 0,
      comboHeat: 0,
      flow: Math.max(0, s.flow - 0.1),
      trickLabel: "Gate miss",
    });
    if (s.gameMode === "race" && !SANDBOX_OPEN && resolved >= s.gatesTotal) {
      get().finishRace();
    }
  },

  finishRace: () => {
    if (SANDBOX_OPEN) return;
    const s = get();
    if (s.status !== "PLAYING" || s.gameMode !== "race") return;
    const clock = raceClockSec(s.elapsedSec, s.racePenaltySec);
    const timeBonus = Math.max(
      0,
      Math.round(RACE_FINISH_BONUS - clock * 5 + s.gatesPassed * 25)
    );
    if (timeBonus > 0) {
      applyPoints(get, set, timeBonus, { buildCombo: false });
    }
    set({
      status: "GAME_OVER",
      trickLabel: `Finish ${formatRaceClock(clock)}`,
    });
  },

  applyHit: (timePenalty) =>
    set((state) => {
      const nextFlow = Math.max(0, state.flow - FLOW_LOSS_ON_HIT);
      if (state.gameMode === "race") {
        return {
          flow: nextFlow,
          combo: 0,
          comboHeat: 0,
          racePenaltySec: state.racePenaltySec + timePenalty,
          speed: Math.max(INITIAL_SPEED * 0.5, state.speed * 0.6),
        };
      }
      const nextTime = Math.max(0, state.timeLeft - timePenalty);
      if (!SANDBOX_OPEN && nextTime <= 0) {
        return {
          timeLeft: 0,
          flow: nextFlow,
          combo: 0,
          comboHeat: 0,
          status: "GAME_OVER" as const,
          speed: Math.max(INITIAL_SPEED * 0.5, state.speed * 0.6),
        };
      }
      return {
        timeLeft: nextTime,
        flow: nextFlow,
        combo: 0,
        comboHeat: 0,
        speed: Math.max(INITIAL_SPEED * 0.5, state.speed * 0.6),
      };
    }),

  tickTimer: () =>
    set((state) => {
      if (state.status !== "PLAYING") return state;
      if (SANDBOX_OPEN || state.gameMode === "race") return state;
      if (state.timeLeft <= 1) {
        return { timeLeft: 0, status: "GAME_OVER" };
      }
      return { timeLeft: state.timeLeft - 1 };
    }),

  tickElapsed: (delta) =>
    set((state) => {
      if (state.status !== "PLAYING") return state;
      return { elapsedSec: state.elapsedSec + delta };
    }),

  setEntities: (entities) => set({ entities }),

  spawnEntity: (entity) =>
    set((state) => ({
      entities: [...state.entities, entity],
    })),

  pontuar: (base, ok) => {
    const s = get();
    const sequencia = ok ? s.sequencia + 1 : 0;
    const pontos = ok ? aplicarCombo(base, s.sequencia) : base;
    set({
      score: Math.max(0, s.score + pontos),
      scorePopup: pontos,
      itemsCollected: s.itemsCollected + (ok ? 1 : 0),
      wrongPicks: s.wrongPicks + (ok ? 0 : 1),
      sequencia,
      maxSequencia: Math.max(s.maxSequencia, sequencia),
    });
    return pontos;
  },

  finishRun: () => {
    if (get().status === "PLAYING") set({ status: "GAME_OVER" });
  },

  collectEntity: (id) => {
    const state = get();
    const entity = state.entities.find((e) => e.id === id);
    if (!entity || entity.collected) return;

    if (entity.kind === "gate") {
      get().passGate();
    } else if (entity.kind === "obstacle" && entity.assetId) {
      const obstacle = isObstacleAsset(entity.assetId)
        ? OBSTACLES_BY_ID[entity.assetId]
        : null;
      get().applyHit(obstacle?.timePenalty ?? 3);
    } else if (entity.kind === "collectible" && entity.assetId) {
      const collectible = COLLECTIBLES_BY_ID[entity.assetId];
      if (collectible) {
        get().addScore(collectible.points, { buildCombo: true });
        if (state.gameMode === "freeride") {
          set((s) => ({
            timeLeft: s.timeLeft + collectible.timeBonus,
          }));
        }
      }
    }

    set({
      entities: state.entities.map((e) =>
        e.id === id ? { ...e, collected: true } : e
      ),
    });
  },
}));
