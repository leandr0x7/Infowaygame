import type { KeyId, KeyboardPracticeConfig } from "./keyboard-types";
import { ALL_KEY_IDS } from "./keyboard-layout";
import type { PracticeConfig } from "./types";
import { getScenario } from "./scenarios";

export type ParsedPracticeConfig = PracticeConfig | KeyboardPracticeConfig;

export function isKeyboardPractice(
  config: ParsedPracticeConfig
): config is KeyboardPracticeConfig {
  return (config as KeyboardPracticeConfig).mode === "keyboard";
}

function parseKeyIds(raw: unknown): KeyId[] | null {
  if (!Array.isArray(raw)) return null;
  const keys = raw.filter(
    (k): k is KeyId => typeof k === "string" && ALL_KEY_IDS.has(k as KeyId)
  );
  return keys.length > 0 ? keys : null;
}

function parseKeyboardConfig(
  obj: Record<string, unknown>
): KeyboardPracticeConfig | null {
  if (obj.mode !== "keyboard") return null;

  const expectedKeys = parseKeyIds(obj.expectedKeys);
  if (
    !expectedKeys ||
    typeof obj.mission !== "string" ||
    typeof obj.scenarioId !== "string"
  ) {
    return null;
  }

  return {
    mode: "keyboard",
    scenarioId: obj.scenarioId,
    mission: obj.mission,
    hint: typeof obj.hint === "string" ? obj.hint : undefined,
    expectedKeys,
    highlightKeys: parseKeyIds(obj.highlightKeys) ?? undefined,
    requireOrder:
      typeof obj.requireOrder === "boolean" ? obj.requireOrder : undefined,
  };
}

/** Converte JSON do banco em config de prática (desktop ou teclado) */
export function parsePracticeConfig(raw: unknown): ParsedPracticeConfig | null {
  if (!raw || typeof raw !== "object") return null;

  const obj = raw as Record<string, unknown>;
  const keyboard = parseKeyboardConfig(obj);
  if (keyboard) return keyboard;

  const scenarioId =
    typeof obj.scenarioId === "string" ? obj.scenarioId : null;

  if (
    typeof obj.mission === "string" &&
    obj.victory &&
    typeof obj.victory === "object"
  ) {
    return obj as unknown as PracticeConfig;
  }

  if (scenarioId) {
    return getScenario(scenarioId);
  }

  return null;
}
