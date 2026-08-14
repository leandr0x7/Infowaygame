import type { TourAreaId } from "@/lib/onboarding/tour-areas";

const STORAGE_KEY = "infoplay-area-tours-v1";

type TourProgress = Partial<Record<TourAreaId, true>>;

function readProgress(): TourProgress {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as TourProgress;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeProgress(progress: TourProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* ignore quota / private mode */
  }
}

export function hasCompletedAreaTour(areaId: TourAreaId): boolean {
  return Boolean(readProgress()[areaId]);
}

export function markAreaTourCompleted(areaId: TourAreaId) {
  const next = { ...readProgress(), [areaId]: true as const };
  writeProgress(next);
}

/** Só para testes / suporte — não expor na UI do aluno. */
export function resetAllAreaTours() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
