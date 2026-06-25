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
  eu: boolean;
}

export interface ArenaRankingState {
  ativa: boolean;
  temporada?: {
    slug: string;
    inicio: string;
    fim: string;
    dias_restantes: number;
  };
  liga?: { slug: string; nome: string; ordem: number };
  posicao?: number;
  posicao_global?: number;
  is_top3_global?: boolean;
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
      const state = raw as ArenaRankingState;
      const pontos = state.pontos_temporada ?? 0;
      const slug = state.temporada?.slug;

      if (slug && pontos >= 0) {
        const { data: temp } = await supabase
          .from("arena_temporadas")
          .select("id")
          .eq("slug", slug)
          .single();

        if (temp?.id) {
          const { count } = await supabase
            .from("arena_ranking")
            .select("profile_id", { count: "exact", head: true })
            .eq("temporada_id", temp.id)
            .gt("pontos_temporada", pontos);

          const posGlobal = (count ?? 0) + 1;
          state.posicao_global = posGlobal;
          state.is_top3_global = posGlobal <= 3;
        }
      }

      setData(state);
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
