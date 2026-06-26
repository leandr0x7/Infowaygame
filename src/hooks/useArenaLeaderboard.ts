"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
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
}

export function useArenaLeaderboard(
  currentUserId?: string,
  scope: RankingScope = "global"
) {
  const [entries, setEntries] = useState<ArenaLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase.rpc("listar_ranking_arena", {
      p_escopo: scope,
    });

    if (!error && data) {
      setEntries(data as ArenaLeaderboardEntry[]);
    } else {
      if (error) {
        console.error("[ranking] listar_ranking_arena:", error.message);
      }
      setEntries([]);
    }
    setLoading(false);
  }, [supabase, scope]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard, currentUserId, scope]);

  const myPosition = entries.find((e) => e.profile_id === currentUserId);

  return { entries, loading, myPosition, refetch: fetchLeaderboard };
}
