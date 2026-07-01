import type { PracticeMeta } from "./practice-meta";

/** Estado mutável do desktop simulado */
export interface SimulatorState {
  startMenuOpen: boolean;
  recycleBinEmpty: boolean;
  folderCreated: boolean;
  excelOpened: boolean;
  wordOpened: boolean;
  powerpointOpened: boolean;
  wallpaper: "default" | "blue" | "dark";
  contextMenu: ContextMenuState | null;
}

export interface ContextMenuState {
  x: number;
  y: number;
  target: ContextTarget;
}

export type ContextTarget = "desktop" | "recycle_bin" | "documents" | "browser";

export type VictoryOperator = "equals" | "notEquals";

export interface VictoryRule {
  field: keyof SimulatorState;
  equals?: boolean | string;
  notEquals?: boolean | string;
}

export interface PracticeConfig extends PracticeMeta {
  scenarioId: string;
  mission: string;
  hint?: string;
  initialState?: Partial<SimulatorState>;
  victory: {
    all: VictoryRule[];
  };
}

export type SimulatorAction =
  | { type: "TOGGLE_START_MENU" }
  | { type: "OPEN_START_MENU" }
  | { type: "CLOSE_START_MENU" }
  | { type: "EMPTY_RECYCLE_BIN" }
  | { type: "CREATE_FOLDER" }
  | { type: "OPEN_EXCEL" }
  | { type: "OPEN_WORD" }
  | { type: "OPEN_POWERPOINT" }
  | { type: "OPEN_CONTEXT_MENU"; x: number; y: number; target: ContextTarget }
  | { type: "CLOSE_CONTEXT_MENU" }
  | { type: "SET_WALLPAPER"; wallpaper: SimulatorState["wallpaper"] };

export const DEFAULT_SIMULATOR_STATE: SimulatorState = {
  startMenuOpen: false,
  recycleBinEmpty: false,
  folderCreated: false,
  excelOpened: false,
  wordOpened: false,
  powerpointOpened: false,
  wallpaper: "default",
  contextMenu: null,
};
