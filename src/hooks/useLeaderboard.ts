"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { LeaderboardEntry } from "@/types/database";

export type RankingScope = "global" | "turma";

export function useLeaderboard(
  currentUserId?: string,
  scope: RankingScope = "global",
  turmaId?: string | null
) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);

    if (scope === "turma") {
      if (!turmaId) {
        setEntries([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("leaderboard_turma_semanal")
        .select("*")
        .eq("turma_id", turmaId)
        .order("posicao", { ascending: true })
        .limit(50);
      if (data) setEntries(data as LeaderboardEntry[]);
    } else {
      const { data } = await supabase
        .from("leaderboard_semanal")
        .select("*")
        .order("posicao", { ascending: true })
        .limit(50);
      if (data) setEntries(data as LeaderboardEntry[]);
    }
    setLoading(false);
  }, [supabase, scope, turmaId]);

  useEffect(() => {
    fetchLeaderboard();

    const channel = supabase
      .channel(`leaderboard-${scope}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "xp_eventos" },
        () => fetchLeaderboard()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchLeaderboard, supabase, scope]);

  const myPosition = entries.find((e) => e.profile_id === currentUserId);

  return { entries, loading, myPosition, refetch: fetchLeaderboard };
}
