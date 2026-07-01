"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { finalizarSessaoComputador } from "@/lib/data/modo-computador";
import type { Questao } from "@/types/database";
import type { SessaoComputadorResult } from "@/lib/data/modo-computador";

export function useComputadorSession(sessaoId: string, questoes: Questao[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sessionResult, setSessionResult] = useState<SessaoComputadorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const questaoAtual = questoes[currentIndex];
  const isLast = currentIndex === questoes.length - 1;

  async function handlePracticeAnswer(correta: boolean) {
    if (showResult || loading || !correta || !questaoAtual) return;

    setAcertos((n) => n + 1);
    setShowResult(true);
  }

  async function handleNext() {
    if (isLast) {
      setLoading(true);
      try {
        const result = await finalizarSessaoComputador(
          supabase,
          sessaoId,
          acertos,
          questoes.length
        );
        setSessionResult(result);
        setFinished(true);
        window.dispatchEvent(new CustomEvent("profile-stats-changed"));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentIndex((i) => i + 1);
      setShowResult(false);
    }
  }

  function handleContinue() {
    router.push("/aprender/computador");
  }

  return {
    currentIndex,
    questaoAtual,
    showResult,
    finished,
    sessionResult,
    loading,
    isLast,
    total: questoes.length,
    handlePracticeAnswer,
    handleNext,
    handleContinue,
  };
}
