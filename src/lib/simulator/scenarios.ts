import type { PracticeConfig } from "./types";

/** Abrir o Menu Iniciar — trilha Windows 11, módulo interface */
export const SCENARIO_OPEN_START_MENU: PracticeConfig = {
  scenarioId: "open_start_menu",
  mission: "Abra o Menu Iniciar clicando no botão Windows",
  hint: "Toque no ícone Windows no centro da barra de tarefas",
  initialState: {
    startMenuOpen: false,
    recycleBinEmpty: false,
    folderCreated: false,
    excelOpened: false,
  },
  victory: {
    all: [{ field: "startMenuOpen", equals: true }],
  },
};

/** Criar pasta no Desktop — IPD / organização de arquivos via Windows */
export const SCENARIO_CREATE_FOLDER: PracticeConfig = {
  scenarioId: "create_folder",
  mission: "Crie uma nova pasta no Desktop",
  hint: "Toque e segure em uma área vazia da área de trabalho, depois escolha Nova pasta",
  initialState: {
    startMenuOpen: false,
    folderCreated: false,
  },
  victory: {
    all: [{ field: "folderCreated", equals: true }],
  },
};

/** Abrir Excel pelo Menu Iniciar — produtividade / Workspace */
export const SCENARIO_OPEN_EXCEL: PracticeConfig = {
  scenarioId: "open_excel",
  mission: "Abra o Microsoft Excel pelo Menu Iniciar",
  hint: "Abra o Menu Iniciar e toque no ícone do Excel",
  initialState: {
    startMenuOpen: false,
    excelOpened: false,
  },
  victory: {
    all: [{ field: "excelOpened", equals: true }],
  },
};

export const PRACTICE_SCENARIOS: Record<string, PracticeConfig> = {
  open_start_menu: SCENARIO_OPEN_START_MENU,
  create_folder: SCENARIO_CREATE_FOLDER,
  open_excel: SCENARIO_OPEN_EXCEL,
};

export function getScenario(id: string): PracticeConfig {
  return PRACTICE_SCENARIOS[id] ?? SCENARIO_OPEN_START_MENU;
}
