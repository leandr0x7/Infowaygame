"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  SnowboardLeaderboardEntry,
  SnowboardSubmitResult,
} from "@/types/database";
import { useSnowboardState } from "./useSnowboardState";
import { SANDBOX_OPEN } from "./constants";

export function useSnowboardSubmit() {
  const status = useSnowboardState((s) => s.status);
  const score = useSnowboardState((s) => s.score);
  const itemsCollected = useSnowboardState((s) => s.itemsCollected);
  const elapsedSec = useSnowboardState((s) => s.elapsedSec);

  const [submitResult, setSubmitResult] = useState<SnowboardSubmitResult | null>(
    null
  );
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  const submitRun = useCallback(async () => {
    setSubmitLoading(true);
    setSubmitError(null);
    try {
      const supabase = createClient();
      const duracao = Math.max(1, Math.round(elapsedSec));
      const { data, error } = await supabase.rpc("finalizar_snowboard_partida", {
        p_pontuacao: score,
        p_itens: itemsCollected,
        p_duracao_seg: duracao,
      });

      if (error) throw error;

      const result = data as SnowboardSubmitResult;
      setSubmitResult(result);
      window.dispatchEvent(new Event("profile-stats-changed"));
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Não foi possível salvar a partida."
      );
    } finally {
      setSubmitLoading(false);
    }
  }, [score, itemsCollected, elapsedSec]);

  useEffect(() => {
    if (SANDBOX_OPEN) return;
    if (status === "GAME_OVER" && !submittedRef.current) {
      submittedRef.current = true;
      void submitRun();
    }
    if (status === "IDLE" || status === "PLAYING") {
      submittedRef.current = false;
      setSubmitResult(null);
      setSubmitError(null);
    }
  }, [status, submitRun]);

  return { submitResult, submitLoading, submitError };
}

export function useSnowboardRanking() {
  const [ranking, setRanking] = useState<SnowboardLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRanking = useCallback(async (escopo: "global" | "turma") => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("listar_ranking_snowboard", {
        p_escopo: escopo,
      });
      if (error) throw error;
      setRanking((data as SnowboardLeaderboardEntry[]) ?? []);
    } catch {
      setRanking([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { ranking, loading, loadRanking };
}
