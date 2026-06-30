"use client";

import { createClient } from "@/lib/supabase/client";
import {
  fetchTrilhaResumos,
  fetchLearnPathData,
  type LearnHome,
  type LearnPathData,
  type TrilhaResumo,
} from "@/lib/data/learn-core";
import {
  getCachedTrilhas,
  setCachedTrilhas,
} from "@/lib/data/learn-cache";
import { useEffect, useState } from "react";

function pickTrilhaResumo(trilhas: TrilhaResumo[], trilhaSlug?: string) {
  return (
    (trilhaSlug && trilhas.find((r) => r.slug === trilhaSlug)) ||
    trilhas.find((r) => r.percentual < 100) ||
    trilhas[0]
  );
}

export function useLearnHome(trilhaSlug?: string) {
  const [trilhas, setTrilhas] = useState<TrilhaResumo[]>([]);
  const [ativa, setAtiva] = useState<LearnPathData | null>(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [pathLoading, setPathLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function loadTrilhas(userId: string) {
      const { count } = await supabase
        .from("progresso_licao")
        .select("*", { count: "exact", head: true })
        .eq("profile_id", userId);

      if ((count ?? 0) === 0) {
        await supabase.rpc("inicializar_progresso_aluno", {
          p_profile_id: userId,
        });
      }

      const cached = getCachedTrilhas(userId);
      if (cached?.length && !cancelled) {
        setTrilhas(cached);
        setBootstrapping(false);
      }

      try {
        const resumos = await fetchTrilhaResumos(supabase, userId);
        if (cancelled) return;

        if (resumos.length === 0) {
          if (!cached?.length) {
            setError("Nenhuma trilha ativa encontrada.");
          }
          setBootstrapping(false);
          return;
        }

        setCachedTrilhas(userId, resumos);
        setTrilhas(resumos);
        setError(null);
        setBootstrapping(false);
      } catch (err) {
        if (cancelled) return;
        if (!cached?.length) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar trilhas"
          );
        }
        setBootstrapping(false);
      }
    }

    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        if (!cancelled) {
          setTrilhas([]);
          setAtiva(null);
          setError("Faça login para continuar.");
          setBootstrapping(false);
        }
        return;
      }
      void loadTrilhas(user.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (!user) {
        if (!cancelled) {
          setTrilhas([]);
          setAtiva(null);
          setError("Faça login para continuar.");
          setBootstrapping(false);
        }
        return;
      }

      void loadTrilhas(user.id);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (bootstrapping || trilhas.length === 0 || !trilhaSlug) return;

    let cancelled = false;
    const supabase = createClient();

    async function loadPath() {
      setPathLoading(true);
      setAtiva(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!cancelled) {
          setPathLoading(false);
          setError("Faça login para continuar.");
        }
        return;
      }

      const resumo = pickTrilhaResumo(trilhas, trilhaSlug);
      if (!resumo) {
        if (!cancelled) {
          setPathLoading(false);
          setError("Trilha não encontrada.");
        }
        return;
      }

      if (resumo.locked) {
        if (!cancelled) {
          setPathLoading(false);
          setError(
            "Conclua 100% das 7 trilhas essenciais para desbloquear Informática Avançada."
          );
        }
        return;
      }

      try {
        const path = await fetchLearnPathData(supabase, user.id, resumo.id);
        if (cancelled) return;
        setAtiva(path);
        if (!path) {
          setError("Não foi possível carregar esta trilha.");
        } else {
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar trilha"
          );
        }
      } finally {
        if (!cancelled) setPathLoading(false);
      }
    }

    loadPath();

    return () => {
      cancelled = true;
    };
  }, [bootstrapping, trilhas, trilhaSlug]);

  const home: LearnHome | null =
    trilhas.length > 0 ? { trilhas, ativa } : null;

  return { home, loading: bootstrapping, pathLoading, error };
}
