/** Identificadores estáveis para teclas do simulador */
export type KeyId =
  | "Backspace"
  | "Tab"
  | "CapsLock"
  | "Enter"
  | "Shift"
  | "Control"
  | "Alt"
  | "Meta"
  | "Space"
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L"
  | "M"
  | "N"
  | "O"
  | "P"
  | "Q"
  | "R"
  | "S"
  | "T"
  | "U"
  | "V"
  | "W"
  | "X"
  | "Y"
  | "Z";

export interface KeyboardPracticeConfig {
  mode: "keyboard";
  scenarioId: string;
  mission: string;
  hint?: string;
  /** Sequência de teclas esperada (ex.: ["Control", "C"]) */
  expectedKeys: KeyId[];
  /** Teclas com destaque visual antes da interação */
  highlightKeys?: KeyId[];
  /** Exige ordem exata para atalhos (padrão: true quando há modificadores) */
  requireOrder?: boolean;
}

export interface KeyboardKeyDef {
  id: KeyId;
  label: string;
  /** Peso relativo na linha (1 = tecla padrão) */
  flex?: number;
}
