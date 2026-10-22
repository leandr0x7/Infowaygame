"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFocoProxima } from "@/hooks/useFocoProxima";
import { BARRA_ACAO, BARRA_FEEDBACK, FOCO_BOTAO } from "@/lib/ui/barra-acao";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useQuizSession, type QuizResumeState } from "@/hooks/useQuizSession";
import { PracticeContextPanel } from "@/components/quiz/PracticeContextPanel";
import { QuizQuestionRenderer } from "@/components/quiz/QuizQuestionRenderer";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { PracticeRuntime } from "@/components/quiz/PracticeRuntime";
import { RewardScreen } from "@/components/rewards/RewardScreen";
import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { Button } from "@/components/ui/Button";
import { slideInOut } from "@/lib/motion/presets";
import { parsePracticeConfig } from "@/lib/simulator/parse-config";
import { sortQuestoesPorDificuldade } from "@/lib/quiz/dificuldade";
import { isIpdRedesModulo } from "@/lib/quiz/redes-competicao";
import { fetchRevisoesPendentes } from "@/lib/data/revisao";
import type { Questao } from "@/types/database";
import Link from "next/link";

const MILESTONES = [25, 50, 75, 100];

function QuizRunner({
  quizId,
  questoes,
  licaoId,
  resume,
  trilhaSlug,
  streak,
  onStreakRefresh,
}: {
  quizId: string;
  questoes: Questao[];
  licaoId: string;
  resume: QuizResumeState | null;
  trilhaSlug: string | null;
  streak: number;
  onStreakRefresh: (value: number) => void;
}) {
  const [direction, setDirection] = useState(1);
  const [flashProgress, setFlashProgress] = useState(false);
  const crossedMilestones = useRef<Set<number>>(new Set());
  const supabase = createClient();

  const session = useQuizSession(
    quizId,
    questoes,
    licaoId,
    resume,
    trilhaSlug
  );

  const proximaRef = useRef<HTMLButtonElement>(null);
  useFocoProxima(proximaRef, session.showResult);

  const progress =
    session.total > 0
      ? ((session.currentIndex + 1) / session.total) * 100
      : 0;

  useEffect(() => {
    for (const m of MILESTONES) {
      if (progress >= m && !crossedMilestones.current.has(m)) {
        crossedMilestones.current.add(m);
        setFlashProgress(true);
        const t = setTimeout(() => setFlashProgress(false), 400);
        return () => clearTimeout(t);
      }
    }
  }, [progress]);

  useEffect(() => {
    if (!session.finished || !session.quizResult) return;
    const fromResult = session.quizResult.dias_consecutivos;
    if (fromResult != null && fromResult > 0) {
      onStreakRefresh(fromResult);
      return;
    }
    async function refreshStreak() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("streaks")
        .select("dias_consecutivos, semanas_consecutivas")
        .eq("profile_id", user.id)
        .maybeSingle();
      if (!data) return;
      const dias =
        data.dias_consecutivos != null && data.dias_consecutivos > 0
          ? data.dias_consecutivos
          : (data.semanas_consecutivas ?? 0);
      onStreakRefresh(dias);
    }
    void refreshStreak();
  }, [session.finished, session.quizResult, onStreakRefresh, supabase]);

  if (session.finished && session.quizResult) {
    return (
      <RewardScreen
        acertos={session.quizResult.acertos}
        total={session.quizResult.total}
        xpGanho={session.quizResult.xp_ganho}
        moedasGanhas={session.quizResult.moedas_ganhas ?? 0}
        streak={session.quizResult.dias_consecutivos ?? streak}
        showFlame={Boolean(session.quizResult.ofensiva_contou)}
        revisao={Boolean(session.quizResult.revisao)}
        tempoMs={session.quizResult.tempo_ms}
        onContinue={session.handleContinue}
      />
    );
  }

  const questao = session.questaoAtual;
  const isPractice = questao?.tipo === "pratica_windows";
  const practiceConfig = isPractice
    ? parsePracticeConfig(questao.configuracao_pratica)
    : null;
  const isReview = !!questao?.revisao_id;

  const selectedAlt = questao?.alternativas?.find(
    (a) => a.id === session.selectedId
  );
  const isCorrect = isPractice
    ? session.showResult
    : session.lastCorrect ??
      (questao?.tipo === "multipla_escolha" ||
      questao?.tipo === "verdadeiro_falso"
        ? (selectedAlt?.correta ?? false)
        : (session.lastCorrect ?? false));

  const trilhaHref = trilhaSlug
    ? `/aprender/trilhas?trilha=${encodeURIComponent(trilhaSlug)}`
    : "/aprender/trilhas";
  const quizEmAndamento =
    !session.finished &&
    (session.currentIndex > 0 || session.showResult || session.selectedId != null);

  return (
    <div className="space-y-6 pb-4">
      <AprenderBackLink
        label="Voltar à trilha"
        href={trilhaHref}
        confirmLeave={quizEmAndamento}
        confirmMessage="Tem certeza? Seu progresso nesta lição fica salvo, mas você sairá da tentativa atual."
      />
      <div className="flex items-center gap-3">
        {isReview ? (
          <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted">
            revisão
          </span>
        ) : null}
        <div className="h-2.5 flex-1 rounded-full bg-surface-border overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              flashProgress ? "bg-white animate-progress-flash" : "bg-accent"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {isPractice && practiceConfig && questao && (
        <PracticeContextPanel enunciado={questao.enunciado} meta={practiceConfig} />
      )}

      {isPractice && practiceConfig ? (
        <div className="-mx-2 min-h-[70vh]">
          {!session.showResult && (
            <PracticeRuntime
              config={practiceConfig}
              questaoId={questao.id}
              onSuccess={() => session.handlePracticeAnswer(true)}
            />
          )}
        </div>
      ) : (
        <AnimatePresence mode="wait" custom={direction}>
          {questao && (
            <motion.div
              key={session.currentIndex}
              custom={direction}
              variants={slideInOut}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <QuizQuestionRenderer
                questao={questao}
                selectedId={session.selectedId}
                onSelectAlternativa={session.handleSelect}
                onStructuredAnswer={session.handleStructuredAnswer}
                showResult={session.showResult}
                resultCorrect={
                  session.showResult ? (session.lastCorrect ?? undefined) : undefined
                }
                largo
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {isPractice && !practiceConfig && questao && (
        <p className="text-center text-sm text-red-400">
          Configuração da prática inválida. Contate o professor.
        </p>
      )}

      <AnimatePresence>
        {session.showResult && questao && (
          <motion.div
            key="feedback"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`-mx-4 md:mx-0 ${BARRA_ACAO}`}
          >
            <div className={BARRA_FEEDBACK}>
              <FeedbackCard
                isCorrect={isCorrect}
                explicacao={questao.explicacao}
              />
            </div>
            <div className="px-4 space-y-2 md:px-0">
              {session.finishError ? (
                <p className="text-center text-sm text-red-400">
                  {session.finishError}
                </p>
              ) : null}
              <Button
                ref={proximaRef}
                className={FOCO_BOTAO}
                variant="duolingo"
                fullWidth
                size="lg"
                onClick={() => {
                  setDirection(1);
                  session.handleNext();
                }}
                disabled={session.loading}
              >
                {session.loading
                  ? "Finalizando..."
                  : session.finishError
                    ? "Tentar de novo"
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

export default function QuizPage() {
  const params = useParams();
  const licaoId = params.licaoId as string;
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [quizId, setQuizId] = useState("");
  const [trilhaSlug, setTrilhaSlug] = useState<string | null>(null);
  const [resume, setResume] = useState<QuizResumeState | null>(null);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  const [blockedRedes, setBlockedRedes] = useState(false);
  const [comingSoon, setComingSoon] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const [{ data: licao }, { data: streakRow }] = await Promise.all([
        supabase
          .from("licoes")
          .select("id, modulo_id, ativo, modulos(trilhas(slug))")
          .eq("id", licaoId)
          .single(),
        supabase.auth.getUser().then(async ({ data: { user } }) => {
          if (!user) return { data: null };
          return supabase
            .from("streaks")
            .select("dias_consecutivos, semanas_consecutivas")
            .eq("profile_id", user.id)
            .maybeSingle();
        }),
      ]);

      if (licao?.modulo_id && isIpdRedesModulo(licao.modulo_id)) {
        setBlockedRedes(true);
        setLoading(false);
        return;
      }

      if (licao && licao.ativo === false) {
        setComingSoon(true);
        setLoading(false);
        return;
      }

      const slug =
        (licao?.modulos as { trilhas?: { slug?: string } } | null)?.trilhas
          ?.slug ?? null;
      setTrilhaSlug(slug);

      const [{ data: quiz }, { data: { user } }] = await Promise.all([
        supabase.from("quizzes").select("id").eq("licao_id", licaoId).single(),
        supabase.auth.getUser(),
      ]);

      if (streakRow) {
        const dias =
          streakRow.dias_consecutivos != null && streakRow.dias_consecutivos > 0
            ? streakRow.dias_consecutivos
            : (streakRow.semanas_consecutivas ?? 0);
        if (dias > 0) setStreak(dias);
      }

      if (!quiz) {
        setLoading(false);
        return;
      }
      setQuizId(quiz.id);

      const [{ data: qs }, revisoes] = await Promise.all([
        supabase
          .from("questoes")
          .select("*, alternativas(*)")
          .eq("quiz_id", quiz.id)
          .order("ordem"),
        fetchRevisoesPendentes(supabase, 2, slug),
      ]);

      const lessonQuestions: Questao[] = (qs ?? []).map((q) => ({
        ...q,
        alternativas: (q.alternativas as Questao["alternativas"])?.sort(
          (a, b) => a!.ordem - b!.ordem
        ),
      })) as Questao[];

      const reviewQuestions: Questao[] = revisoes
        .filter((r) => !slug || r.trilha_slug === slug)
        .map((r, i) => ({
          id: r.variante_id ?? r.questao_origem_id,
          quiz_id: quiz.id,
          enunciado: r.enunciado,
          tipo: r.formato,
          ordem: -10 + i,
          explicacao: r.explicacao,
          dificuldade: r.dificuldade,
          alternativas: r.alternativas,
          revisao_id: r.revisao_id,
          questao_origem_id: r.questao_origem_id,
          imagem_url: r.imagem_url,
          imagem_legenda: r.imagem_legenda,
        }));

      const merged = sortQuestoesPorDificuldade([
        ...reviewQuestions,
        ...lessonQuestions,
      ]);

      let resumeState: QuizResumeState | null = null;
      let ordenadas = merged;
      if (user) {
        const { data: tentativa } = await supabase
          .from("tentativas_quiz")
          .select("id")
          .eq("quiz_id", quiz.id)
          .eq("profile_id", user.id)
          .is("finalizado_em", null)
          .order("iniciado_em", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (tentativa) {
          const { data: respostas } = await supabase
            .from("respostas_aluno")
            .select("questao_id, alternativa_id, correta")
            .eq("tentativa_id", tentativa.id);

          const answersMap: Record<string, string> = {};
          for (const r of respostas ?? []) {
            const questao = merged.find(
              (q) => (q.questao_origem_id ?? q.id) === r.questao_id
            );
            if (!questao) continue;
            answersMap[questao.id] =
              r.alternativa_id ?? (r.correta ? "practice_ok" : "answered");
          }

          // Já respondidas vão para o começo: se a lista mudou desde a tentativa (revisões novas entrando,
          // por exemplo), nenhuma questão respondida reaparece à frente já marcada.
          ordenadas = [
            ...merged.filter((q) => answersMap[q.id]),
            ...merged.filter((q) => !answersMap[q.id]),
          ];
          const respondidas = merged.length - ordenadas.filter((q) => !answersMap[q.id]).length;
          const resumeIndex =
            respondidas >= merged.length ? Math.max(0, merged.length - 1) : respondidas;

          resumeState = {
            tentativaId: tentativa.id,
            answers: answersMap,
            currentIndex: resumeIndex,
          };
        }
      }

      setResume(resumeState);
      setQuestoes(ordenadas);
      setLoading(false);
    }
    load();
  }, [licaoId, supabase]);

  if (comingSoon) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-sm text-muted">Disponível em breve.</p>
        <Link href="/aprender" className="text-sm font-semibold text-accent">
          Voltar ao Aprender
        </Link>
      </div>
    );
  }

  if (blockedRedes) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-sm text-muted">
          Este conteúdo de redes agora aparece só na Ranqueada da Arena.
        </p>
        <Link href="/aprender" className="text-sm font-semibold text-accent">
          Voltar ao Aprender
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4 py-12 animate-pulse">
        <div className="h-2 bg-surface-elevated rounded-full" />
        <div className="h-32 bg-surface-elevated rounded-2xl" />
        <div className="h-12 bg-surface-elevated rounded-xl" />
      </div>
    );
  }

  if (questoes.length === 0) {
    return (
      <p className="text-center text-muted py-12">
        Nenhuma pergunta nesta lição ainda.
      </p>
    );
  }

  return (
    <QuizRunner
      key={`${quizId}-${resume?.tentativaId ?? "new"}`}
      quizId={quizId}
      questoes={questoes}
      licaoId={licaoId}
      resume={resume}
      trilhaSlug={trilhaSlug}
      streak={streak}
      onStreakRefresh={setStreak}
    />
  );
}
