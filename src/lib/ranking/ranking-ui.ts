import { readPageSession, writePageSession } from "@/lib/page-session";
import type { RankingScope } from "@/hooks/useLeaderboard";

export type RankingTab = RankingScope | "patentes" | "amigos";

export type RankingUiState = {
  tab: RankingTab;
  turmaFiltro: string;
  shown: Record<string, number>;
  visited: boolean;
};

const KEY = "ranking-ui";

const DEFAULT_UI: RankingUiState = {
  tab: "alunos",
  turmaFiltro: "todas",
  shown: {},
  visited: false,
};

function isRankingTab(value: unknown): value is RankingTab {
  return (
    value === "global" ||
    value === "alunos" ||
    value === "turma" ||
    value === "patentes" ||
    value === "amigos"
  );
}

export function readRankingUi(): RankingUiState {
  const saved = readPageSession<Partial<RankingUiState>>(KEY);
  if (!saved) return { ...DEFAULT_UI };
  return {
    tab: isRankingTab(saved.tab) ? saved.tab : DEFAULT_UI.tab,
    turmaFiltro:
      typeof saved.turmaFiltro === "string" ? saved.turmaFiltro : DEFAULT_UI.turmaFiltro,
    shown: saved.shown && typeof saved.shown === "object" ? saved.shown : {},
    visited: Boolean(saved.visited),
  };
}

export function writeRankingUi(next: RankingUiState): void {
  writePageSession(KEY, next);
}

export function patchRankingUi(patch: Partial<RankingUiState>): RankingUiState {
  const next = { ...readRankingUi(), ...patch };
  writeRankingUi(next);
  return next;
}
