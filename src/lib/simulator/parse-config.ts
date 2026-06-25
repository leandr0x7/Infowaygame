import type { PracticeConfig } from "./types";
import { getScenario } from "./scenarios";

/** Converte JSON do banco em PracticeConfig válido */
export function parsePracticeConfig(
  raw: unknown
): PracticeConfig | null {
  if (!raw || typeof raw !== "object") return null;

  const obj = raw as Record<string, unknown>;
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
