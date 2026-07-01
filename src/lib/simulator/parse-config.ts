import type { KeyId, KeyboardPracticeConfig } from "./keyboard-types";
import { ALL_KEY_IDS } from "./keyboard-layout";
import { parsePracticeMeta } from "./practice-meta";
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
  if (typeof obj.mission !== "string" || typeof obj.scenarioId !== "string") {
    return null;
  }

  const practiceKind =
    obj.practiceKind === "typing" || obj.practiceKind === "shortcut"
      ? obj.practiceKind
      : typeof obj.expectedText === "string"
        ? "typing"
        : "shortcut";

  const expectedText =
    typeof obj.expectedText === "string" ? obj.expectedText : undefined;
  const expectedKeys = parseKeyIds(obj.expectedKeys);

  if (practiceKind === "typing" && !expectedText) return null;
  if (practiceKind === "shortcut" && !expectedKeys) return null;

  return {
    mode: "keyboard",
    scenarioId: obj.scenarioId,
    mission: obj.mission,
    hint: typeof obj.hint === "string" ? obj.hint : undefined,
    practiceKind,
    expectedKeys: expectedKeys ?? undefined,
    expectedText,
    highlightKeys: parseKeyIds(obj.highlightKeys) ?? undefined,
    requireOrder:
      typeof obj.requireOrder === "boolean" ? obj.requireOrder : undefined,
    showTypedBuffer:
      obj.showTypedBuffer !== false && practiceKind === "typing",
    caseSensitive:
      typeof obj.caseSensitive === "boolean" ? obj.caseSensitive : true,
    ...parsePracticeMeta(obj),
  };
}

function parseDesktopConfig(obj: Record<string, unknown>): PracticeConfig | null {
  if (
    typeof obj.mission === "string" &&
    obj.victory &&
    typeof obj.victory === "object"
  ) {
    return {
      ...(obj as unknown as PracticeConfig),
      ...parsePracticeMeta(obj),
    };
  }
  return null;
}

/** Converte JSON do banco em config de prática (desktop ou teclado) */
export function parsePracticeConfig(raw: unknown): ParsedPracticeConfig | null {
  if (!raw || typeof raw !== "object") return null;

  const obj = raw as Record<string, unknown>;
  const keyboard = parseKeyboardConfig(obj);
  if (keyboard) return keyboard;

  const desktop = parseDesktopConfig(obj);
  if (desktop) return desktop;

  const scenarioId =
    typeof obj.scenarioId === "string" ? obj.scenarioId : null;

  if (scenarioId) {
    const scenario = getScenario(scenarioId);
    return { ...scenario, ...parsePracticeMeta(obj) };
  }

  return null;
}
