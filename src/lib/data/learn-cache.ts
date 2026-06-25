import type { TrilhaResumo } from "./learn-core";

let cache: { userId: string; trilhas: TrilhaResumo[] } | null = null;

export function getCachedTrilhas(userId: string): TrilhaResumo[] | null {
  if (cache?.userId === userId) return cache.trilhas;
  return null;
}

export function setCachedTrilhas(userId: string, trilhas: TrilhaResumo[]) {
  cache = { userId, trilhas };
}

export function clearLearnCache() {
  cache = null;
}
