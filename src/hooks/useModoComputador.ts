"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  fetchAssuntoSessoes,
  fetchModoComputadorHome,
  type ModoComputadorAssunto,
  type ModoComputadorSessao,
} from "@/lib/data/modo-computador";

export function useModoComputadorHome() {
  const [assuntos, setAssuntos] = useState<ModoComputadorAssunto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!cancelled) {
          setError("Faça login para continuar.");
          setLoading(false);
        }
        return;
      }

      try {
        const data = await fetchModoComputadorHome(supabase, user.id);
        if (!cancelled) {
          setAssuntos(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar assuntos"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalSessoes = assuntos.reduce((s, a) => s + a.total_sessoes, 0);
  const concluidas = assuntos.reduce((s, a) => s + a.sessoes_concluidas, 0);
  const percentualGeral =
    totalSessoes > 0 ? Math.round((100 * concluidas) / totalSessoes) : 0;

  return { assuntos, loading, error, totalSessoes, concluidas, percentualGeral };
}

export function useModoComputadorAssunto(trilhaSlug: string) {
  const [sessoes, setSessoes] = useState<ModoComputadorSessao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!cancelled) {
          setError("Faça login para continuar.");
          setLoading(false);
        }
        return;
      }

      try {
        const data = await fetchAssuntoSessoes(supabase, user.id, trilhaSlug);
        if (!cancelled) {
          setSessoes(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar sessões"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [trilhaSlug]);

  return { sessoes, loading, error };
}
