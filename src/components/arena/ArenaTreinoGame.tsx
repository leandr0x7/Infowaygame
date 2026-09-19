"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Flame, Gauge, Swords, Trophy } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { useFase1Unlock } from "@/hooks/useFase1Unlock";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { QuizQuestionRenderer } from "@/components/quiz/QuizQuestionRenderer";
import type { QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { ArenaTreinoResult } from "@/components/arena/ArenaTreinoResult";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import type { ArenaReviewItem } from "@/components/arena/ArenaRoundReview";
import type { ArenaQuestao, Dificuldade, Questao } from "@/types/database";
import { TOTAL_QUESTOES_TREINO, type FaseArena } from "@/components/arena/arena-shared";

const NIVEIS: {
  key: Dificuldade | "misto";
  label: string;
  desc: string;
  icon: typeof Gauge;
  cor: string;
}[] = [
  { key: "basico", label: "Básico", desc: "Perguntas curtas", icon: Gauge, cor: "text-green-400" },
  { key: "intermediario", label: "Intermediário", desc: "Esquenta", icon: Flame, cor: "text-yellow-400" },
  { key: "avancado", label: "Avançado", desc: "Desafio", icon: Swords, cor: "text-red-400" },
  { key: "misto", label: "Misto", desc: "Tudo junto", icon: Trophy, cor: "text-accent" },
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
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showResult && qTreino && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <FeedbackCard isCorrect={feedbackCorreta} explicacao={qTreino.explicacao} />
              <Button fullWidth size="lg" variant="duolingo" onClick={proximaTreino}>
                {index === total - 1 ? "Ver resultado" : "Próxima"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ArenaBackLink />

      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Dumbbell className="text-[#58cc02]" size={22} /> Treino
        </h1>
        <p className="text-sm text-muted mt-1">
          Prática livre sem pontos de ranking — ideal para aquecer.
        </p>
      </div>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <div className="grid grid-cols-2 gap-3">
        {NIVEIS.map((n) => {
          const Icon = n.icon;
          return (
            <Card
              key={n.key}
              onClick={loading ? undefined : () => iniciarTreino(n.key)}
              className="flex flex-col items-start gap-1"
            >
              <Icon className={n.cor} size={24} />
              <span className="font-bold">{n.label}</span>
              <span className="text-xs text-muted">{n.desc}</span>
            </Card>
          );
        })}
      </div>

      <Card className="bg-gradient-to-br from-accent/15 to-surface-elevated border-accent/30">
        <p className="text-sm text-muted">
          Modo treino: prática livre,{" "}
          <span className="text-foreground font-semibold">sem XP</span> e sem pontos
          de ranking. Ideal para aquecer antes da competição.
        </p>
      </Card>

      {loading && (
        <p className="text-center text-muted">Preparando rodada...</p>
      )}
    </div>
  );
}
