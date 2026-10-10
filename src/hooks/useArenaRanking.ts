"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/hooks/useAuthUser";
import { setLendarioAtivo, setLendarioEhAluno } from "@/lib/gamification/patentes";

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
  /** Existe um Lendário na temporada. */
  lendario_ativo?: boolean;
  /** O Lendário atual é aluno (Desafiante = 2º–4º aluno). */
  lendario_eh_aluno?: boolean;
  /** Posição entre alunos (para patente Desafiante). */
  posicao_aluno?: number | null;
  pontos_temporada?: number;
  partidas_hoje?: number;
  partidas_cota_hoje?: number;
  partidas_restantes_hoje?: number;
  leaderboard?: ArenaLeaderboardEntry[];
}

let rankingMemo: { userId: string; data: ArenaRankingState; at: number } | null =
  null;
const RANKING_MEMO_TTL_MS = 60_000;

export function useArenaRanking() {
  const { userId, ready } = useAuthUser();
  const memo =
    userId &&
    rankingMemo &&
    rankingMemo.userId === userId &&
    Date.now() - rankingMemo.at < RANKING_MEMO_TTL_MS
      ? rankingMemo.data
      : null;
  const [data, setData] = useState<ArenaRankingState | null>(memo);
  const [loading, setLoading] = useState(!memo);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    if (!rankingMemo || rankingMemo.userId !== userId) {
      setLoading(true);
    }
    const supabase = createClient();
    const { data: raw, error } = await supabase.rpc("obter_ranking_arena");
    if (requestId !== requestIdRef.current) return;
    if (!error && raw && typeof raw === "object") {
      const next = raw as ArenaRankingState;
      setLendarioAtivo(next.lendario_ativo);
      setLendarioEhAluno(next.lendario_eh_aluno);
      rankingMemo = { userId, data: next, at: Date.now() };
      setData(next);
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
