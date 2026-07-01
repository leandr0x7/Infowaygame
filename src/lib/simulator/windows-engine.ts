import type {
  PracticeConfig,
  SimulatorAction,
  SimulatorState,
  VictoryRule,
} from "./types";
import { DEFAULT_SIMULATOR_STATE } from "./types";

export function createInitialState(
  config?: PracticeConfig["initialState"]
): SimulatorState {
  return {
    ...DEFAULT_SIMULATOR_STATE,
    ...config,
    contextMenu: null,
  };
}

export function simulatorReducer(
  state: SimulatorState,
  action: SimulatorAction
): SimulatorState {
  switch (action.type) {
    case "TOGGLE_START_MENU":
      return {
        ...state,
        startMenuOpen: !state.startMenuOpen,
        contextMenu: null,
      };

    case "OPEN_START_MENU":
      return { ...state, startMenuOpen: true, contextMenu: null };

    case "CLOSE_START_MENU":
      return { ...state, startMenuOpen: false };

    case "EMPTY_RECYCLE_BIN":
      return {
        ...state,
        recycleBinEmpty: true,
        contextMenu: null,
      };

    case "CREATE_FOLDER":
      return {
        ...state,
        folderCreated: true,
        contextMenu: null,
      };

    case "OPEN_EXCEL":
      return {
        ...state,
        excelOpened: true,
        startMenuOpen: false,
        contextMenu: null,
      };

    case "OPEN_WORD":
      return {
        ...state,
        wordOpened: true,
        startMenuOpen: false,
        contextMenu: null,
      };

    case "OPEN_POWERPOINT":
      return {
        ...state,
        powerpointOpened: true,
        startMenuOpen: false,
        contextMenu: null,
      };

    case "OPEN_CONTEXT_MENU":
      return {
        ...state,
        contextMenu: { x: action.x, y: action.y, target: action.target },
        startMenuOpen: false,
      };

    case "CLOSE_CONTEXT_MENU":
      return { ...state, contextMenu: null };

    case "SET_WALLPAPER":
      return { ...state, wallpaper: action.wallpaper, contextMenu: null };

    default:
      return state;
  }
}

function ruleMatches(state: SimulatorState, rule: VictoryRule): boolean {
  const value = state[rule.field];

  if (rule.equals !== undefined) {
    return value === rule.equals;
  }

  if (rule.notEquals !== undefined) {
    return value !== rule.notEquals;
  }

  return false;
}

/** Retorna true quando todas as regras de vitória são satisfeitas */
export function checkVictory(
  state: SimulatorState,
  config: PracticeConfig
): boolean {
  return config.victory.all.every((rule) => ruleMatches(state, rule));
}
