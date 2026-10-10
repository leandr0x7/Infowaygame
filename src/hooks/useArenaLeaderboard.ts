"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/hooks/useAuthUser";
import type { RankingScope } from "@/hooks/useLeaderboard";
import {
  getLeaderboardCache,
  setLeaderboardCache,
} from "@/lib/ranking/leaderboard-cache";

export interface ArenaLeaderboardEntry {
  posicao: number;
  /** Posição no ranking global (Lendário). */
  posicao_global?: number | null;
  /** Posição entre alunos (Desafiante). */
  posicao_aluno?: number | null;
  /** Online agora (last_seen < 3 min) — não exige amizade. */
  online?: boolean | null;
  /** Efeito de nome e medalha equipados (loja). */
  efeito_nome?: string | null;
  medalha?: Record<string, unknown> | null;
  /** Estilo do banner equipado (aparece como fundo da linha). */
  banner?: string | null;
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  pontos_temporada: number;
  patente_slug: string | null;
  eu: boolean;
  /** student | teacher | admin — selo verificado para teacher/admin */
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
  const cached = enabled ? getLeaderboardCache(scope) : null;
  const [entries, setEntries] = useState<ArenaLeaderboardEntry[]>(cached ?? []);
  const [loading, setLoading] = useState(enabled && !cached);
  const [error, setError] = useState<string | null>(null);

  const effectiveUserId = currentUserId ?? userId;

  const fetchLeaderboard = useCallback(async (opts?: { silent?: boolean }) => {
    if (!enabled || !userId) {
      setLoading(false);
      return;
    }

    const hit = getLeaderboardCache(scope);
    if (hit && !opts?.silent) {
      setEntries(hit);
      setLoading(false);
    } else if (!opts?.silent) {
      setLoading(true);
    }
    setError(null);
    const supabase = createClient();

    const { data, error: rpcError } = await supabase.rpc("listar_ranking_arena", {
      p_escopo: scope,
    });

    if (!rpcError && data) {
      const next = parseLeaderboard(data);
      setLeaderboardCache(scope, next);
      setEntries(next);
    } else {
      if (rpcError) {
        console.error("[ranking] listar_ranking_arena:", rpcError.message);
        setError(rpcError.message);
      }
      if (!hit) setEntries([]);
    }
    setLoading(false);
  }, [enabled, userId, scope]);

  useEffect(() => {
    if (!ready || !enabled) {
      setLoading(false);
      return;
    }
    const hit = getLeaderboardCache(scope);
    if (hit) {
      setEntries(hit);
      setLoading(false);
      void fetchLeaderboard({ silent: true });
      return;
    }
    void fetchLeaderboard();
  }, [ready, enabled, scope, fetchLeaderboard]);

  const myPosition = entries.find((e) => e.profile_id === effectiveUserId);

  return { entries, loading, error, myPosition, refetch: fetchLeaderboard };
}
