"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/hooks/useAuthUser";
import type { RankingScope } from "@/hooks/useLeaderboard";

export interface ArenaLeaderboardEntry {
  posicao: number;
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  pontos_temporada: number;
  patente_slug: string | null;
  eu: boolean;
  /** student | teacher | admin — selo verificado só para teacher */
  role?: string | null;
  turma_id?: string | null;
  dia_semana?: string | null;
  turno?: string | null;
}

function parseLeaderboard(data: unknown): ArenaLeaderboardEntry[] {
  if (Array.isArray(data)) return data as ArenaLeaderboardEntry[];
  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data) as unknown;
      return Array.isArray(parsed) ? (parsed as ArenaLeaderboardEntry[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function useArenaLeaderboard(
  currentUserId?: string,
  scope: RankingScope = "global",
  options?: { enabled?: boolean }
) {
  const enabled = options?.enabled ?? true;
  const { userId, ready } = useAuthUser();
  const [entries, setEntries] = useState<ArenaLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const effectiveUserId = currentUserId ?? userId;

  const fetchLeaderboard = useCallback(async () => {
    if (!enabled || !userId) {
      setEntries([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const supabase = createClient();

    const { data, error: rpcError } = await supabase.rpc("listar_ranking_arena", {
      p_escopo: scope,
    });

    if (!rpcError && data) {
      setEntries(parseLeaderboard(data));
    } else {
      if (rpcError) {
        console.error("[ranking] listar_ranking_arena:", rpcError.message);
        setError(rpcError.message);
      }
      setEntries([]);
    }
    setLoading(false);
  }, [enabled, userId, scope]);

  useEffect(() => {
    if (!ready) return;
    void fetchLeaderboard();
  }, [ready, fetchLeaderboard]);

  const myPosition = entries.find((e) => e.profile_id === effectiveUserId);

  return { entries, loading, error, myPosition, refetch: fetchLeaderboard };
}
