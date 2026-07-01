import type { KeyId, KeyboardPracticeConfig } from "./keyboard-types";
import { textsMatch } from "./keyboard-typing";

const MODIFIERS = new Set<KeyId>(["Shift", "Control", "Alt", "Meta"]);

export function isModifierKey(id: KeyId): boolean {
  return MODIFIERS.has(id);
}

export function isTypingMode(config: KeyboardPracticeConfig): boolean {
  return (
    config.practiceKind === "typing" ||
    (!!config.expectedText && !config.expectedKeys?.length)
  );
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
  const keys = config.expectedKeys ?? [];
  return keys.some(isModifierKey);
}

export function checkKeyboardVictory(
  sequence: KeyId[],
  config: KeyboardPracticeConfig,
  typedBuffer = ""
): boolean {
  if (isTypingMode(config)) {
    const expected = config.expectedText ?? "";
    return textsMatch(typedBuffer, expected, config.caseSensitive !== false);
  }

  const expectedKeys = config.expectedKeys ?? [];
  return keysMatchSequence(
    sequence,
    expectedKeys,
    shouldRequireOrder(config)
  );
}

export function nextExpectedKey(
  sequence: KeyId[],
  config: KeyboardPracticeConfig
): KeyId | null {
  if (config.noVisualHints || isTypingMode(config)) return null;

  const requireOrder = shouldRequireOrder(config);
  if (!requireOrder) return null;

  const expectedKeys = config.expectedKeys ?? [];
  const idx = sequence.length;
  if (idx >= expectedKeys.length) return null;
  return expectedKeys[idx] ?? null;
}

export function isWrongKeyPress(
  key: KeyId,
  sequence: KeyId[],
  config: KeyboardPracticeConfig
): boolean {
  if (config.noVisualHints || isTypingMode(config)) return false;

  const requireOrder = shouldRequireOrder(config);
  if (!requireOrder) return false;

  const expected = nextExpectedKey(sequence, config);
  if (!expected) return true;
  return key !== expected;
}
