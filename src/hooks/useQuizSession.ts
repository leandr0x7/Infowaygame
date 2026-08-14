"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { clearLearnCache } from "@/lib/data/learn-cache";
import { concluirRevisao } from "@/lib/data/revisao";
import type { QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import type { Questao, QuizResult } from "@/types/database";

export interface QuizResumeState {
  tentativaId: string;
  answers: Record<string, string>;
  currentIndex: number;
}

export function useQuizSession(
  quizId: string,
  questoes: Questao[],
  licaoId: string,
  resume?: QuizResumeState | null,
  trilhaSlug?: string | null
) {
  const [currentIndex, setCurrentIndex] = useState(resume?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, string>>(
    resume?.answers ?? {}
  );
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const q = questoes[resume?.currentIndex ?? 0];
    return q && resume?.answers?.[q.id] ? resume.answers[q.id] : null;
  });
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [tentativaId, setTentativaId] = useState<string | null>(
    resume?.tentativaId ?? null
  );
  const [loading, setLoading] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const tid = resume?.tentativaId;
    if (!tid) return;
    let cancelled = false;
    void (async () => {
      const { data } = await supabase
        .from("tentativas_quiz")
        .select("iniciado_em")
        .eq("id", tid)
        .maybeSingle();
      if (cancelled || !data?.iniciado_em) return;
      const ts = new Date(data.iniciado_em).getTime();
      if (!Number.isNaN(ts)) startedAtRef.current = ts;
    })();
    return () => {
      cancelled = true;
    };
  }, [resume?.tentativaId, supabase]);

  const questaoAtual = questoes[currentIndex];
  const isLast = currentIndex === questoes.length - 1;
  const isPractice = questaoAtual?.tipo === "pratica_windows";

  async function startTentativa() {
    if (tentativaId) return tentativaId;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return undefined;

    const { data } = await supabase
      .from("tentativas_quiz")
      .insert({ quiz_id: quizId, profile_id: user.id })
      .select("id")
      .single();
    if (data) setTentativaId(data.id);
    return data?.id;
  }

  async function persistResposta(
    correta: boolean,
    alternativaId: string | null
  ) {
    const tid = await startTentativa();
    if (!tid || !questaoAtual) return;

    await supabase.from("respostas_aluno").upsert(
      {
        tentativa_id: tid,
        questao_id: questaoAtual.questao_origem_id ?? questaoAtual.id,
        alternativa_id: alternativaId,
        correta,
      },
      { onConflict: "tentativa_id,questao_id" }
    );

    if (questaoAtual.revisao_id) {
      try {
        await concluirRevisao(supabase, questaoAtual.revisao_id, correta);
      } catch (e) {
        console.error("[concluir_revisao]", e);
      }
    }
  }

  async function handleSelect(alternativaId: string) {
    if (showResult || loading) return;
    setSelectedId(alternativaId);
    setShowResult(true);

    const alt = questaoAtual?.alternativas?.find((a) => a.id === alternativaId);
    const correta = alt?.correta ?? false;
    setLastCorrect(correta);

    await persistResposta(correta, alternativaId);
    if (questaoAtual) {
      setAnswers((prev) => ({ ...prev, [questaoAtual.id]: alternativaId }));
    }
  }

  async function handleStructuredAnswer(payload: QuizAnswerPayload) {
    if (showResult || loading || !questaoAtual) return;

    setShowResult(true);
    setLastCorrect(payload.correta);

    let alternativaId: string | null = null;
    let answerKey = "";

    if (payload.kind === "lacuna") {
      alternativaId =
        payload.alternativaId ??
        questaoAtual.alternativas?.find(
          (a) =>
            a.correta &&
            a.texto.trim().toLowerCase() ===
              (payload.texto ?? "").trim().toLowerCase()
        )?.id ??
        questaoAtual.alternativas?.find((a) => a.correta)?.id ??
        null;
      answerKey = payload.texto ?? alternativaId ?? "lacuna";
      if (alternativaId) setSelectedId(alternativaId);
    } else if (payload.kind === "ordenacao") {
      answerKey = payload.ordemIds.join(",");
      alternativaId = null;
    } else if (payload.kind === "selecao") {
      answerKey = [...payload.alternativaIds].sort().join(",");
      alternativaId = payload.alternativaIds[0] ?? null;
    }

    await persistResposta(payload.correta, alternativaId);
    setAnswers((prev) => ({ ...prev, [questaoAtual.id]: answerKey }));
  }

  async function handlePracticeAnswer(correta: boolean) {
    if (showResult || loading || !correta || !questaoAtual) return;

    setLastCorrect(true);
    await persistResposta(true, null);

    setAnswers((prev) => ({ ...prev, [questaoAtual.id]: "practice_ok" }));
    setSelectedId("practice_ok");
    setShowResult(true);
  }

  async function handleNext() {
    if (isLast) {
      setLoading(true);
      setFinishError(null);
      try {
        const tid = await startTentativa();
        if (!tid) {
          setFinishError("Não foi possível iniciar a tentativa. Tente de novo.");
          return;
        }

        const { data, error } = await supabase.rpc("finalizar_quiz", {
          p_tentativa_id: tid,
        });

        if (error) {
          setFinishError(
            error.message || "Não foi possível finalizar o quiz. Tente de novo."
          );
          return;
        }

        if (data) {
          let result = data as QuizResult;
          if (result.already_finished && result.total == null) {
            const { data: tentativa } = await supabase
              .from("tentativas_quiz")
              .select("acertos, total, xp_ganho, iniciado_em, finalizado_em")
              .eq("id", tid)
              .single();
            if (tentativa) {
              result = {
                ...result,
                acertos: tentativa.acertos ?? 0,
                total: tentativa.total ?? questoes.length,
                xp_ganho: tentativa.xp_ganho ?? result.xp_ganho,
              };
              if (tentativa.iniciado_em && tentativa.finalizado_em) {
                const a = new Date(tentativa.iniciado_em).getTime();
                const b = new Date(tentativa.finalizado_em).getTime();
                if (!Number.isNaN(a) && !Number.isNaN(b) && b >= a) {
                  result.tempo_ms = b - a;
                }
              }
            }
          }

          if (result.tempo_ms == null) {
            const { data: times } = await supabase
              .from("tentativas_quiz")
              .select("iniciado_em, finalizado_em")
              .eq("id", tid)
              .maybeSingle();
            if (times?.iniciado_em && times?.finalizado_em) {
              const a = new Date(times.iniciado_em).getTime();
              const b = new Date(times.finalizado_em).getTime();
              if (!Number.isNaN(a) && !Number.isNaN(b) && b >= a) {
                result.tempo_ms = b - a;
              }
            }
          }

          if (result.tempo_ms == null) {
            result.tempo_ms = Math.max(0, Date.now() - startedAtRef.current);
          }

          setQuizResult(result);
          setFinished(true);
          window.dispatchEvent(new CustomEvent("profile-stats-changed"));
        }
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentIndex((i) => i + 1);
      const nextId = questoes[currentIndex + 1]?.id;
      setSelectedId(nextId ? (answers[nextId] ?? null) : null);
      setLastCorrect(null);
      setShowResult(nextId ? !!answers[nextId] : false);
    }
  }

  function handleContinue() {
    clearLearnCache();
    router.push(
      trilhaSlug
        ? `/aprender/trilhas?trilha=${encodeURIComponent(trilhaSlug)}`
        : "/aprender/trilhas"
    );
  }

  return {
    currentIndex,
    questaoAtual,
    selectedId,
    lastCorrect,
    showResult,
    finished,
    quizResult,
    loading,
    finishError,
    isLast,
    isPractice,
    total: questoes.length,
    handleSelect,
    handleStructuredAnswer,
    handlePracticeAnswer,
    handleNext,
    handleContinue,
  };
}
