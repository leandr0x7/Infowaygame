import type { KeyboardKeyDef } from "./keyboard-types";

/** Layout QWERTY/ABNT2 simplificado para prática em mobile */
export const KEYBOARD_ROWS: KeyboardKeyDef[][] = [
  [
    { id: "Q", label: "Q" },
    { id: "W", label: "W" },
    { id: "E", label: "E" },
    { id: "R", label: "R" },
    { id: "T", label: "T" },
    { id: "Y", label: "Y" },
    { id: "U", label: "U" },
    { id: "I", label: "I" },
    { id: "O", label: "O" },
    { id: "P", label: "P" },
    { id: "Backspace", label: "⌫", flex: 1.6 },
  ],
  [
    { id: "CapsLock", label: "Caps", flex: 1.4 },
    { id: "A", label: "A" },
    { id: "S", label: "S" },
    { id: "D", label: "D" },
    { id: "F", label: "F" },
    { id: "G", label: "G" },
    { id: "H", label: "H" },
    { id: "J", label: "J" },
    { id: "K", label: "K" },
    { id: "L", label: "L" },
    { id: "Enter", label: "↵", flex: 1.6 },
  ],
  [
    { id: "Shift", label: "⇧ Shift", flex: 1.8 },
    { id: "Z", label: "Z" },
    { id: "X", label: "X" },
    { id: "C", label: "C" },
    { id: "V", label: "V" },
    { id: "B", label: "B" },
    { id: "N", label: "N" },
    { id: "M", label: "M" },
    { id: "Shift", label: "⇧", flex: 1.8 },
  ],
  [
    { id: "Control", label: "Ctrl", flex: 1.3 },
    { id: "Meta", label: "⊞ Win", flex: 1.3 },
    { id: "Alt", label: "Alt", flex: 1.2 },
    { id: "Space", label: "Espaço", flex: 5 },
    { id: "Alt", label: "Alt", flex: 1.2 },
    { id: "Meta", label: "⊞", flex: 1.1 },
    { id: "Control", label: "Ctrl", flex: 1.3 },
  ],
];

export const ALL_KEY_IDS = new Set(
  KEYBOARD_ROWS.flatMap((row) => row.map((k) => k.id))
);
