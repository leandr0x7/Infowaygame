import type { KeyId, KeyboardPracticeConfig } from "./keyboard-types";
import { ALL_KEY_IDS } from "./keyboard-layout";
import { parsePracticeMeta } from "./practice-meta";
import type { PracticeConfig } from "./types";
import { getScenario } from "./scenarios";
import {
  parseWordPage,
  parseWordParagraph,
  parseWordVictory,
  type WordPracticeConfig,
} from "./word-types";

export type ParsedPracticeConfig =
  | PracticeConfig
  | KeyboardPracticeConfig
  | WordPracticeConfig;

export function isKeyboardPractice(
  config: ParsedPracticeConfig
): config is KeyboardPracticeConfig {
  return (config as KeyboardPracticeConfig).mode === "keyboard";
}

export function isWordPractice(
  config: ParsedPracticeConfig
): config is WordPracticeConfig {
  return (config as WordPracticeConfig).mode === "word";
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

function parseWordConfig(
  obj: Record<string, unknown>
): WordPracticeConfig | null {
  if (obj.mode !== "word") return null;
  if (typeof obj.mission !== "string" || typeof obj.scenarioId !== "string") {
    return null;
  }
  const rawParas = Array.isArray(obj.paragraphs) ? obj.paragraphs : [];
  const paragraphs = rawParas
    .map(parseWordParagraph)
    .filter((p): p is NonNullable<typeof p> => p != null);
  const victory = parseWordVictory(obj.victory);
  if (paragraphs.length === 0 || !victory) return null;

  return {
    mode: "word",
    scenarioId: obj.scenarioId,
    mission: obj.mission,
    hint: typeof obj.hint === "string" ? obj.hint : undefined,
    documentTitle:
      typeof obj.documentTitle === "string" ? obj.documentTitle : undefined,
    paragraphs,
    header: typeof obj.header === "string" ? obj.header : undefined,
    footer: typeof obj.footer === "string" ? obj.footer : undefined,
    page: parseWordPage(obj.page),
    victory,
    ...parsePracticeMeta(obj),
  };
}

function parseDesktopConfig(obj: Record<string, unknown>): PracticeConfig | null {
  if (obj.mode === "word" || obj.mode === "keyboard") return null;
  const victory = obj.victory;
  if (
    typeof obj.mission !== "string" ||
    !victory ||
    typeof victory !== "object" ||
    !Array.isArray((victory as { all?: unknown }).all)
  ) {
    return null;
  }
  return {
    ...(obj as unknown as PracticeConfig),
    ...parsePracticeMeta(obj),
  };
}

/** Converte JSON do banco em config de prática (desktop, teclado ou Word). */
export function parsePracticeConfig(raw: unknown): ParsedPracticeConfig | null {
  if (!raw || typeof raw !== "object") return null;

  const obj = raw as Record<string, unknown>;
  const keyboard = parseKeyboardConfig(obj);
  if (keyboard) return keyboard;

  const word = parseWordConfig(obj);
  if (word) return word;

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
