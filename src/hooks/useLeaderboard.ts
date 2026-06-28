"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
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
  const channelRef = useRef<RealtimeChannel | null>(null);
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
    const loadTimer = window.setTimeout(() => {
      void fetchLeaderboard();
    }, 0);

    return () => {
      window.clearTimeout(loadTimer);
    };
  }, [fetchLeaderboard]);

  useEffect(() => {
    let cancelled = false;

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channel = supabase
      .channel(`leaderboard-${scope}-${Date.now()}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "xp_eventos" },
        () => {
          void fetchLeaderboard();
        }
      )
      .subscribe();

    if (cancelled) {
      supabase.removeChannel(channel);
    } else {
      channelRef.current = channel;
    }

    return () => {
      cancelled = true;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [supabase, scope, fetchLeaderboard]);

  const myPosition = entries.find((e) => e.profile_id === currentUserId);

  return { entries, loading, myPosition, refetch: fetchLeaderboard };
}
