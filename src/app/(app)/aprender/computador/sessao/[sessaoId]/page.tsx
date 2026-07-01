"use client";

import { use, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useComputadorSession } from "@/hooks/useComputadorSession";
import { fetchSessaoQuestoes } from "@/lib/data/modo-computador";
import { WindowsSimulator } from "@/components/quiz/windows/WindowsSimulator";
import { KeyboardSimulator } from "@/components/quiz/keyboard/KeyboardSimulator";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { RewardScreen } from "@/components/rewards/RewardScreen";
import { Button } from "@/components/ui/Button";
import { ComputadorBackLink } from "@/components/learn/ComputadorBackLink";
import { PracticeContextPanel } from "@/components/quiz/PracticeContextPanel";
import {
  isKeyboardPractice,
  parsePracticeConfig,
} from "@/lib/simulator/parse-config";
import type { Questao } from "@/types/database";

interface PageProps {
  params: Promise<{ sessaoId: string }>;
}

export default function SessaoComputadorPage({ params }: PageProps) {
  const { sessaoId } = use(params);
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [sessaoTitulo, setSessaoTitulo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [flashProgress, setFlashProgress] = useState(false);
  const crossedMilestones = useRef<Set<number>>(new Set());
  const supabase = createClient();

  const session = useComputadorSession(sessaoId, questoes);

  useEffect(() => {
    async function load() {
      try {
        const [{ sessao, questoes: qs }, { data: streakRow }] = await Promise.all([
          fetchSessaoQuestoes(supabase, sessaoId),
          supabase.auth.getUser().then(async ({ data: { user } }) => {
            if (!user) return { data: null };
            return supabase
              .from("streaks")
              .select("semanas_consecutivas")
              .eq("profile_id", user.id)
              .maybeSingle();
          }),
        ]);

        if (streakRow?.semanas_consecutivas) {
          setStreak(streakRow.semanas_consecutivas);
        }

        setSessaoTitulo(sessao.titulo);
        setQuestoes(qs);
        if (qs.length === 0) {
          setError("Esta sessão ainda não tem práticas disponíveis.");
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erro ao carregar sessão");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [sessaoId]);

  const progress =
    session.total > 0
      ? Math.round(((session.currentIndex + (session.showResult ? 1 : 0)) / session.total) * 100)
      : 0;

  useEffect(() => {
    for (const m of [25, 50, 75, 100]) {
      if (progress >= m && !crossedMilestones.current.has(m)) {
        crossedMilestones.current.add(m);
        setFlashProgress(true);
        const t = setTimeout(() => setFlashProgress(false), 400);
        return () => clearTimeout(t);
      }
    }
  }, [progress]);

  if (loading) {
    return (
      <div className="py-12 text-center text-muted">Carregando prática...</div>
    );
  }

  if (error || questoes.length === 0) {
    return (
      <div className="space-y-4">
        <ComputadorBackLink />
        <p className="text-center text-muted py-8">
          {error ?? "Nenhuma prática nesta sessão."}
        </p>
      </div>
    );
  }

  if (session.finished && session.sessionResult) {
    return (
      <RewardScreen
        acertos={session.sessionResult.acertos}
        total={session.sessionResult.total}
        xpGanho={session.sessionResult.xp_ganho}
        streak={streak}
        onContinue={session.handleContinue}
      />
    );
  }

  const questao = session.questaoAtual;
  const practiceConfig = questao
    ? parsePracticeConfig(questao.configuracao_pratica)
    : null;

  return (
    <div className="space-y-4 pb-4">
      <ComputadorBackLink label="Sessões" />
      <p className="text-sm font-medium text-sky-300/80">{sessaoTitulo}</p>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">
          {session.currentIndex + 1} / {session.total}
        </span>
        <div className="h-2.5 flex-1 mx-4 rounded-full bg-surface-border overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              flashProgress ? "bg-white animate-progress-flash" : "bg-sky-500"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {practiceConfig && questao && (
        <PracticeContextPanel enunciado={questao.enunciado} meta={practiceConfig} />
      )}

      {practiceConfig ? (
        <div className="-mx-2 min-h-[70vh]">
          {!session.showResult &&
            (isKeyboardPractice(practiceConfig) ? (
              <KeyboardSimulator
                key={questao!.id}
                config={practiceConfig}
                onSuccess={() => session.handlePracticeAnswer(true)}
              />
            ) : (
              <WindowsSimulator
                key={questao!.id}
                config={practiceConfig}
                onSuccess={() => session.handlePracticeAnswer(true)}
              />
            ))}
        </div>
      ) : (
        questao && (
          <p className="text-center text-sm text-red-400">
            Configuração da prática inválida. Contate o professor.
          </p>
        )
      )}

      <AnimatePresence>
        {session.showResult && questao && (
          <motion.div
            key="feedback"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3 -mx-4"
          >
            <FeedbackCard isCorrect={true} explicacao={questao.explicacao} />
            <div className="px-4">
              <Button
                variant="duolingo"
                fullWidth
                size="lg"
                onClick={() => session.handleNext()}
                disabled={session.loading}
              >
                {session.loading
                  ? "Finalizando..."
                  : session.isLast
                    ? "Ver resultado"
                    : "Continuar"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
