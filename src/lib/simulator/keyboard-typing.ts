import type { KeyId } from "./keyboard-types";

const LETTER_KEYS = new Set<string>("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

export function isLetterKey(keyId: KeyId): boolean {
  return LETTER_KEYS.has(keyId);
}

/** Caractere produzido por uma tecla (modo digitação). */
export function keyToChar(
  keyId: KeyId,
  shiftHeld: boolean,
  capsLock: boolean
): string | null {
  if (isLetterKey(keyId)) {
    const upper = shiftHeld !== capsLock;
    return upper ? keyId : keyId.toLowerCase();
  }

  const digitMap: Partial<Record<KeyId, string>> = {
    Digit0: "0",
    Digit1: "1",
    Digit2: "2",
    Digit3: "3",
    Digit4: "4",
    Digit5: "5",
    Digit6: "6",
    Digit7: "7",
    Digit8: "8",
    Digit9: "9",
    Equal: "=",
    ParenLeft: "(",
    ParenRight: ")",
    Semicolon: ";",
    Comma: ",",
    Minus: "-",
    Period: ".",
    Space: " ",
  };

  return digitMap[keyId] ?? null;
}

export function normalizeTypedText(text: string, caseSensitive: boolean): string {
  return caseSensitive ? text : text.toLowerCase();
}

export function textsMatch(
  typed: string,
  expected: string,
  caseSensitive: boolean
): boolean {
  if (caseSensitive) return typed === expected;
  return typed.toLowerCase() === expected.toLowerCase();
}
