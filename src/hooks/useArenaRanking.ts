"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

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
  partidas_restantes_hoje?: number;
  leaderboard?: ArenaLeaderboardEntry[];
}

export function useArenaRanking() {
  const supabase = createClient();
  const [data, setData] = useState<ArenaRankingState | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data: raw, error } = await supabase.rpc("obter_ranking_arena");
    if (!error && raw) {
      setData(raw as ArenaRankingState);
    } else {
      setData({ ativa: false });
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, refresh };
}
