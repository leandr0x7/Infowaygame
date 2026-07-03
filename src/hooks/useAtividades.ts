"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  fetchAtividadeComStatus,
  fetchAtividadeById,
  fetchRespostaAtividade,
  submitAtividadeResposta,
} from "@/lib/data/atividades";
import type { Atividade, AtividadeComStatus } from "@/types/database";

export const MIN_QUESTOES_PARA_ENVIO = 3;

export function useAtividadesList() {
  const [atividades, setAtividades] = useState<AtividadeComStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Faça login para ver suas atividades.");
      setLoading(false);
      return;
    }

    try {
      const list = await fetchAtividadeComStatus(supabase, user.id);
      setAtividades(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar atividades"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { atividades, loading, error, reload };
}

export function useAtividadeDetail(atividadeId: string) {
  const [atividade, setAtividade] = useState<Atividade | null>(null);
  const [todasAtividades, setTodasAtividades] = useState<AtividadeComStatus[]>(
    []
  );
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [concluida, setConcluida] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [wasFirstSubmit, setWasFirstSubmit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!cancelled) {
          setError("Faça login para acessar esta atividade.");
          setLoading(false);
        }
        return;
      }

      try {
        const [atv, resp, todas] = await Promise.all([
          fetchAtividadeById(supabase, atividadeId),
          fetchRespostaAtividade(supabase, user.id, atividadeId),
          fetchAtividadeComStatus(supabase, user.id),
        ]);

        if (cancelled) return;

        if (!atv) {
          setError("Atividade não encontrada.");
          setLoading(false);
          return;
        }

        setAtividade(atv);
        setTodasAtividades(todas);

        const initial: Record<string, string> = {};
        for (const q of atv.questoes ?? []) {
          initial[q.id] = "";
        }

        if (resp?.respostas_json) {
          for (const [key, value] of Object.entries(resp.respostas_json)) {
            if (key !== "legacy" && typeof value === "string") {
              initial[key] = value;
            }
          }
          if (resp.respostas_json.legacy && atv.questoes?.[0]) {
            initial[atv.questoes[0].id] = String(resp.respostas_json.legacy);
          }
          setConcluida(true);
        }

        setRespostas(initial);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar atividade"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [atividadeId]);

  const disponivel =
    atividade && todasAtividades.length > 0
      ? (todasAtividades.find((a) => a.id === atividade.id)?.disponivel ??
        true)
      : true;

  function setResposta(questaoId: string, texto: string) {
    setRespostas((prev) => ({ ...prev, [questaoId]: texto }));
  }

  function questoesPreenchidasCount(): number {
    if (!atividade?.questoes?.length) return 0;
    return atividade.questoes.filter(
      (q) => (respostas[q.id] ?? "").trim().length >= 3
    ).length;
  }

  function podeEnviar(): boolean {
    if (!atividade?.questoes?.length) return false;
    const minimo = Math.min(MIN_QUESTOES_PARA_ENVIO, atividade.questoes.length);
    return questoesPreenchidasCount() >= minimo;
  }

  async function submit() {
    if (!atividade || !podeEnviar()) {
      const minimo = Math.min(
        MIN_QUESTOES_PARA_ENVIO,
        atividade?.questoes?.length ?? MIN_QUESTOES_PARA_ENVIO
      );
      setError(`Responda pelo menos ${minimo} questões (mínimo 3 caracteres cada).`);
      return;
    }

    setSubmitting(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Sessão expirada. Faça login novamente.");
      setSubmitting(false);
      return;
    }

    const payload: Record<string, string> = {};
    for (const q of atividade.questoes ?? []) {
      payload[q.id] = (respostas[q.id] ?? "").trim();
    }

    try {
      const firstTime = !concluida;
      await submitAtividadeResposta(
        supabase,
        user.id,
        atividade.id,
        payload
      );
      setConcluida(true);
      if (firstTime) {
        setWasFirstSubmit(true);
        setShowResult(true);
        window.dispatchEvent(new CustomEvent("atividades-changed"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar resposta");
    } finally {
      setSubmitting(false);
    }
  }

  return {
    atividade,
    respostas,
    setResposta,
    concluida,
    disponivel,
    showResult,
    wasFirstSubmit,
    dismissResult: () => setShowResult(false),
    loading,
    submitting,
    error,
    submit,
    podeEnviar,
    questoesPreenchidasCount,
  };
}
