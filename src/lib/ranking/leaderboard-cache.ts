import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";

const TTL_MS = 90_000;

type Bucket = {
  at: number;
  entries: ArenaLeaderboardEntry[];
};

const memory = new Map<string, Bucket>();

export function getLeaderboardCache(
  scope: string
): ArenaLeaderboardEntry[] | null {
  const hit = memory.get(scope);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    memory.delete(scope);
    return null;
  }
  return hit.entries;
}

export function setLeaderboardCache(
  scope: string,
  entries: ArenaLeaderboardEntry[]
): void {
  memory.set(scope, { at: Date.now(), entries });
}
