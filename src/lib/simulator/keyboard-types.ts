import type { PracticeMeta } from "./practice-meta";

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
  | "Equal"
  | "ParenLeft"
  | "ParenRight"
  | "Semicolon"
  | "Comma"
  | "Minus"
  | "Period"
  | "Digit0"
  | "Digit1"
  | "Digit2"
  | "Digit3"
  | "Digit4"
  | "Digit5"
  | "Digit6"
  | "Digit7"
  | "Digit8"
  | "Digit9"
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

export type KeyboardPracticeKind = "shortcut" | "typing";

export interface KeyboardPracticeConfig extends PracticeMeta {
  mode: "keyboard";
  scenarioId: string;
  mission: string;
  hint?: string;
  practiceKind?: KeyboardPracticeKind;
  /** Sequência de teclas para atalhos (practiceKind shortcut) */
  expectedKeys?: KeyId[];
  /** Texto completo para digitar (practiceKind typing) */
  expectedText?: string;
  highlightKeys?: KeyId[];
  requireOrder?: boolean;
  showTypedBuffer?: boolean;
  caseSensitive?: boolean;
}

export interface KeyboardKeyDef {
  id: KeyId;
  label: string;
  flex?: number;
}
