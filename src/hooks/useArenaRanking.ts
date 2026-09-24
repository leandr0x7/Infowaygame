"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/hooks/useAuthUser";

export interface ArenaLeaderboardEntry {
  posicao: number;
  pontos_temporada: number;
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  patente_slug?: string | null;
  eu: boolean;
}

export interface ArenaRankingState {
  ativa: boolean;
  inscrito?: boolean;
  temporada?: {
    slug: string;
    inicio: string;
    fim: string;
    dias_restantes: number;
  };
  liga?: { slug: string; nome: string; ordem: number };
  posicao?: number;
  pontos_temporada?: number;
  partidas_hoje?: number;
  partidas_cota_hoje?: number;
  partidas_restantes_hoje?: number;
  leaderboard?: ArenaLeaderboardEntry[];
}

export function useArenaRanking() {
  const { userId, ready } = useAuthUser();
  const [data, setData] = useState<ArenaRankingState | null>(null);
  const [loading, setLoading] = useState(true);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setLoading(true);
    const supabase = createClient();
    const { data: raw, error } = await supabase.rpc("obter_ranking_arena");
    if (requestId !== requestIdRef.current) return;
    if (!error && raw && typeof raw === "object") {
      setData(raw as ArenaRankingState);
    } else {
      if (error) {
        console.error("[arena] obter_ranking_arena:", error.message);
      }
      setData((prev) => prev ?? { ativa: false });
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (!ready) return;
    if (!userId) {
      setData({ ativa: false });
      setLoading(false);
      return;
    }
    void refresh();
  }, [ready, userId, refresh]);

  return { data, loading, refresh };
}
