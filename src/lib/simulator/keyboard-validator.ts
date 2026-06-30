import type { KeyId, KeyboardPracticeConfig } from "./keyboard-types";

const MODIFIERS = new Set<KeyId>(["Shift", "Control", "Alt", "Meta"]);

export function isModifierKey(id: KeyId): boolean {
  return MODIFIERS.has(id);
}

export function keysMatchSequence(
  pressed: KeyId[],
  expected: KeyId[],
  requireOrder: boolean
): boolean {
  if (pressed.length !== expected.length) return false;

  if (requireOrder) {
    return pressed.every((k, i) => k === expected[i]);
  }

  const sortedPressed = [...pressed].sort();
  const sortedExpected = [...expected].sort();
  return sortedPressed.every((k, i) => k === sortedExpected[i]);
}

export function shouldRequireOrder(config: KeyboardPracticeConfig): boolean {
  if (config.requireOrder !== undefined) return config.requireOrder;
  return config.expectedKeys.some(isModifierKey);
}

export function checkKeyboardVictory(
  sequence: KeyId[],
  config: KeyboardPracticeConfig
): boolean {
  return keysMatchSequence(
    sequence,
    config.expectedKeys,
    shouldRequireOrder(config)
  );
}

export function nextExpectedKey(
  sequence: KeyId[],
  config: KeyboardPracticeConfig
): KeyId | null {
  const requireOrder = shouldRequireOrder(config);
  if (!requireOrder) return null;

  const idx = sequence.length;
  if (idx >= config.expectedKeys.length) return null;
  return config.expectedKeys[idx] ?? null;
}

export function isWrongKeyPress(
  key: KeyId,
  sequence: KeyId[],
  config: KeyboardPracticeConfig
): boolean {
  const requireOrder = shouldRequireOrder(config);
  if (!requireOrder) return false;

  const expected = nextExpectedKey(sequence, config);
  if (!expected) return true;
  return key !== expected;
}
