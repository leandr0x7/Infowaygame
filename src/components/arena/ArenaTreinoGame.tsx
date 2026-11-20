"use client";

import { useCallback, useRef, useState } from "react";
import { useFocoProxima } from "@/hooks/useFocoProxima";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { BookOpen, CheckCircle2, Flame, Gauge, GraduationCap, Swords, Target, Trophy } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { useFase1Unlock } from "@/hooks/useFase1Unlock";
import { Button } from "@/components/ui/Button";
import { QuizQuestionRenderer } from "@/components/quiz/QuizQuestionRenderer";
import type { QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { ArenaTreinoResult } from "@/components/arena/ArenaTreinoResult";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { ArteTreino, ModoHero } from "@/components/arena/ArenaArte";
import type { ArenaReviewItem } from "@/components/arena/ArenaRoundReview";
import type { ArenaQuestao, Dificuldade, Questao } from "@/types/database";
import { TOTAL_QUESTOES_TREINO, type FaseArena } from "@/components/arena/arena-shared";

const NIVEIS: {
  key: Dificuldade | "misto";
  label: string;
  desc: string;
  icon: typeof Gauge;
  tile: string;
  estrelas: number;
}[] = [
  { key: "basico", label: "Básico", desc: "Perguntas curtas", icon: Gauge, tile: "border-lime-300/70 border-b-lime-700 bg-gradient-to-br from-lime-500 to-green-700", estrelas: 1 },
  { key: "intermediario", label: "Intermediário", desc: "Esquenta o cérebro", icon: Flame, tile: "border-amber-300/70 border-b-amber-700 bg-gradient-to-br from-amber-400 to-orange-600", estrelas: 2 },
  { key: "avancado", label: "Avançado", desc: "Para quem quer desafio", icon: Swords, tile: "border-rose-300/70 border-b-rose-800 bg-gradient-to-br from-rose-500 to-red-700", estrelas: 3 },
  { key: "misto", label: "Misto", desc: "Um pouco de tudo", icon: Trophy, tile: "border-violet-300/70 border-b-violet-800 bg-gradient-to-br from-violet-500 to-indigo-700", estrelas: 0 },
];

function textoCorretaTreino(q: ArenaQuestao): string | null {
  const corretas = (q.alternativas ?? [])
    .filter((a) => a.correta)
    .map((a) => a.texto);
  return corretas.length > 0 ? corretas.join(" · ") : null;
}

export function ArenaTreinoGame() {
  const supabase = createClient();
  const router = useRouter();
  const { unlocked: fase1Ok } = useFase1Unlock();

  const acertosRef = useRef(0);
  const historicoRef = useRef<ArenaReviewItem[]>([]);

  const [fase, setFase] = useState<FaseArena>("menu");
  const [questoesTreino, setQuestoesTreino] = useState<ArenaQuestao[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [acertos, setAcertos] = useState(0);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultadoTreino, setResultadoTreino] = useState<{
    acertos: number;
    total: number;
  } | null>(null);
  const [historicoRodada, setHistoricoRodada] = useState<ArenaReviewItem[]>([]);

  const [feedbackCorreta, setFeedbackCorreta] = useState(false);
  const proximaRef = useRef<HTMLButtonElement>(null);
  useFocoProxima(proximaRef, fase === "jogando" && showResult);

  const resetJogo = useCallback(() => {
    acertosRef.current = 0;
    historicoRef.current = [];
    setHistoricoRodada([]);
    setIndex(0);
    setAcertos(0);
    setSelectedId(null);
    setShowResult(false);
    setFeedbackCorreta(false);
    setQuestoesTreino([]);
  }, []);

  async function iniciarTreino(nivel: Dificuldade | "misto") {
    setErro("");
    setLoading(true);
    const { data, error } = await supabase.rpc("arena_questoes", {
      p_dificuldade: nivel === "misto" ? null : nivel,
      p_limit: TOTAL_QUESTOES_TREINO,
      p_incluir_avancada: fase1Ok,
    });
    setLoading(false);

    if (error) {
      setErro("Não foi possível carregar a Arena. Tente novamente.");
      return;
    }
    const qs = (data as ArenaQuestao[]) ?? [];
    if (qs.length === 0) {
      setErro("Ainda não há perguntas suficientes para este nível.");
      return;
    }
    resetJogo();
    setQuestoesTreino(qs);
    setFase("jogando");
  }

  async function selecionarTreino(altId: string) {
    if (showResult) return;
    const q = questoesTreino[index];
    const alt = q?.alternativas?.find((a) => a.id === altId);
    setSelectedId(altId);
    setShowResult(true);
    const ok = alt?.correta ?? false;
    setFeedbackCorreta(ok);
    if (q) {
      historicoRef.current = [
        ...historicoRef.current,
        {
          ordem: index + 1,
          enunciado: q.enunciado,
          correta: ok,
          respostaCorreta: textoCorretaTreino(q),
          explicacao: q.explicacao,
        },
      ];
    }
    if (ok) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
    }
  }

  function responderEstruturadoTreino(payload: QuizAnswerPayload) {
    if (showResult) return;
    setShowResult(true);
    setFeedbackCorreta(payload.correta);
    if (payload.kind === "lacuna" && payload.alternativaId) {
      setSelectedId(payload.alternativaId);
    }
    const q = questoesTreino[index];
    if (q) {
      historicoRef.current = [
        ...historicoRef.current,
        {
          ordem: index + 1,
          enunciado: q.enunciado,
          correta: payload.correta,
          respostaCorreta: textoCorretaTreino(q),
          explicacao: q.explicacao,
        },
      ];
    }
    if (payload.correta) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
    }
  }

  function proximaTreino() {
    if (index < questoesTreino.length - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowResult(false);
      return;
    }

    setHistoricoRodada([...historicoRef.current]);
    setResultadoTreino({
      acertos: acertosRef.current,
      total: questoesTreino.length,
    });
    setFase("fim");
    void (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.rpc("atualizar_streak", {
        p_profile_id: user.id,
        p_apenas_entrada: false,
      });
      window.dispatchEvent(new Event("profile-stats-changed"));
    })();
  }

  function voltarMenu() {
    setFase("menu");
    setResultadoTreino(null);
    resetJogo();
    router.refresh();
  }

  if (fase === "fim" && resultadoTreino) {
    return (
      <div className="space-y-3">
        <ArenaBackLink />
        <ArenaTreinoResult
          acertos={resultadoTreino.acertos}
          total={resultadoTreino.total}
          review={historicoRodada}
          onContinue={voltarMenu}
        />
      </div>
    );
  }

  if (fase === "jogando") {
    const qTreino = questoesTreino[index];
    const total = questoesTreino.length;
    const progress = ((index + 1) / total) * 100;

    return (
      <div className="space-y-6">
        <ArenaBackLink label="Sair do treino" />
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">
            {index + 1} / {total}
          </span>
          <div className="mx-4 h-2 flex-1 overflow-hidden rounded-full bg-surface-border">
            <motion.div
              className="h-full bg-accent"
              animate={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-bold text-accent">{acertos} ✓</span>
        </div>

        <AnimatePresence mode="wait">
          {qTreino && (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <QuizQuestionRenderer
                questao={{ ...qTreino, quiz_id: "", ordem: index } as unknown as Questao}
                selectedId={selectedId}
                onSelectAlternativa={selecionarTreino}
                onStructuredAnswer={responderEstruturadoTreino}
                showResult={showResult}
                resultCorrect={showResult ? feedbackCorreta : undefined}
                largo
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showResult && qTreino && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3 md:sticky md:bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom,0px)+0.5rem)] md:z-20 md:rounded-3xl md:bg-background/95 md:pb-2 md:backdrop-blur"
            >
              <div className="md:max-h-[22svh] md:overflow-y-auto">
                <FeedbackCard isCorrect={feedbackCorreta} explicacao={qTreino.explicacao} />
              </div>
              <Button ref={proximaRef} fullWidth size="lg" variant="duolingo" className="focus-visible:ring-4 focus-visible:ring-white/70" onClick={proximaTreino}>
                {index === total - 1 ? "Ver resultado" : "Próxima"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ArenaBackLink />

      <ModoHero
        arte={<ArteTreino direita />}
        titulo="Treino"
        subtitulo="Prática livre · não vale PA nem XP. Aqueça antes da Ranqueada."
        borda="border-[var(--jogo)]/60"
        sombra="shadow-[0_10px_26px_-10px_rgba(132,204,22,0.7)]"
      />

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <div>
        <p className="font-game mb-2 text-lg uppercase italic text-foreground/90">Escolha o nível</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {NIVEIS.map((n) => {
            const Icon = n.icon;
            return (
              <motion.button
                key={n.key}
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={loading}
                onClick={() => iniciarTreino(n.key)}
                className={`relative overflow-hidden rounded-2xl border-2 border-b-[6px] p-3 text-left text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 disabled:opacity-60 md:p-4 ${n.tile}`}
              >
                <span className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/15 blur-xl" aria-hidden />
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/30 ring-2 ring-white/25">
                  <Icon size={24} className="text-white" />
                </span>
                <span className="font-game texto-jogo mt-2 block text-xl uppercase italic leading-none">{n.label}</span>
                <span className="mt-0.5 block text-[11px] font-semibold text-white/80">{n.desc}</span>
                <span className="mt-1.5 block text-sm tracking-widest" aria-label={`${n.estrelas} de 3`}>
                  {n.estrelas > 0 ? "★".repeat(n.estrelas) + "☆".repeat(3 - n.estrelas) : "🎲"}
                </span>
              </motion.button>
            );
          })}
        </div>

        <Link
          href="/pratica/treino/kids"
          className="relative mt-3 block overflow-hidden rounded-2xl border-2 border-b-[6px] border-sky-300/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 border-b-sky-800 bg-gradient-to-br from-sky-400 to-indigo-600 p-3 text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/15 blur-xl" aria-hidden />
          <span className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/30 ring-2 ring-white/25">
              <GraduationCap size={24} className="text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-game texto-jogo block text-xl uppercase italic leading-none">Kids</span>
              <span className="mt-0.5 block text-[11px] font-semibold text-white/85">Perguntas fáceis de tecnologia · 7 a 12 anos</span>
            </span>
            <span className="rounded-full bg-[var(--jogo)] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[var(--jogo-texto)]">Novo</span>
          </span>
        </Link>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            [Target, `${TOTAL_QUESTOES_TREINO} perguntas`],
            [CheckCircle2, "Errar não tira pontos"],
            [BookOpen, "Mostra a resposta certa"],
          ] as const
        ).map(([Icone, t]) => (
          <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated px-3 py-1 text-[11px] font-bold text-muted ring-1 ring-surface-border">
            <Icone size={14} className="text-[var(--jogo)]" />
            {t}
          </span>
        ))}
      </div>

      {loading && <p className="animate-pulse text-center font-game text-lg uppercase italic text-[var(--jogo-claro)]">Preparando rodada…</p>}
    </div>
  );
}
