"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { QuizQuestionRenderer } from "@/components/quiz/QuizQuestionRenderer";
import type { QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { calcDueloPontos, arenaTempoMaxSeg, safeArenaTempoMax } from "@/lib/gamification/arena-scoring";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { buildArenaRpcParams, buildTimeoutRpcParams } from "@/lib/quiz/arena-answer";
import { ArenaDueloCountdown } from "@/components/arena/ArenaDueloCountdown";
import { ArenaFocusShell } from "@/components/arena/ArenaFocusShell";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { ArenaTimer } from "@/components/arena/ArenaTimer";
import { useArenaFocusSession } from "@/contexts/ArenaFocusContext";
import { SalaCustomResult } from "@/components/arena/sala-custom/SalaCustomResult";
import { Card } from "@/components/ui/Card";
import type { Questao } from "@/types/database";
import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";
import type {
  SalaCustomPayload,
  SalaCustomResultData,
} from "@/types/sala-custom";

type Fase = "countdown" | "jogando" | "aguardando" | "resultado";

interface SalaCustomGameProps {
  sala: SalaCustomPayload;
  onResponder: (
    ordem: number,
    params: {
      p_alternativa_id: string;
      p_tempo_ms: number;
      p_resposta_json: Record<string, unknown>;
    }
  ) => Promise<{
    correta: boolean;
    pontos: number;
    explicacao: string | null;
    timeout?: boolean;
  } | null>;
  onFinalizar: () => Promise<
    | (SalaCustomResultData & { aguardando?: boolean; cancelado?: boolean })
    | null
  >;
  onAbandonar: () => Promise<void>;
  onVoltar: () => void;
  refreshSala: () => Promise<SalaCustomPayload | null>;
}

export function SalaCustomGame({
  sala,
  onResponder,
  onFinalizar,
  onAbandonar,
  onVoltar,
  refreshSala,
}: SalaCustomGameProps) {
  const questoes = (sala.questoes ?? []) as QuestaoCompetitiva[];
  const acertosRef = useRef(0);
  const questaoInicioRef = useRef(Date.now());
  const timeoutAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [fase, setFase] = useState<Fase>("countdown");
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [pontosRodada, setPontosRodada] = useState(0);
  const [loading, setLoading] = useState(false);
  const [feedbackCorreta, setFeedbackCorreta] = useState(false);
  const [feedbackExplicacao, setFeedbackExplicacao] = useState<string | null>(
    null
  );
  const [timerRunning, setTimerRunning] = useState(false);
  const [resultado, setResultado] = useState<SalaCustomResultData | null>(null);
  const [waitStats, setWaitStats] = useState({
    meusPontos: 0,
    acertos: 0,
    total: 0,
    pontosA: 0,
    pontosB: 0,
  });
  const [saindo, setSaindo] = useState(false);

  const focusActive = fase === "countdown" || fase === "jogando";

  const handleCountdownComplete = useCallback(() => {
    questaoInicioRef.current = Date.now();
    setTimerRunning(true);
    setFase("jogando");
  }, []);

  const abandonar = useCallback(async () => {
    if (saindo) return;
    setSaindo(true);
    await onAbandonar();
    setSaindo(false);
  }, [saindo, onAbandonar]);

  const abandonarRef = useRef(abandonar);
  const faseSalaRef = useRef(fase);
  const saindoSalaRef = useRef(saindo);

  useEffect(() => {
    abandonarRef.current = abandonar;
  }, [abandonar]);
  useEffect(() => {
    faseSalaRef.current = fase;
  }, [fase]);
  useEffect(() => {
    saindoSalaRef.current = saindo;
  }, [saindo]);

  useEffect(() => {
    const abandonarSeNecessario = () => {
      if (saindoSalaRef.current) return;
      const f = faseSalaRef.current;
      if (f !== "countdown" && f !== "jogando" && f !== "aguardando") return;
      void abandonarRef.current();
    };
    const handlePageHide = () => abandonarSeNecessario();
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  useArenaFocusSession(focusActive, abandonar);

  useEffect(() => {
    if (fase !== "aguardando") return;
    const id = setInterval(() => {
      void (async () => {
        const res = await onFinalizar();
        if (!res || res.aguardando) return;
        if (res.cancelado) {
          onVoltar();
          return;
        }
        setResultado(res);
        setFase("resultado");
      })();
    }, 2000);
    return () => clearInterval(id);
  }, [fase, onFinalizar, onVoltar]);

  useEffect(() => {
    if (fase === "countdown" && questoes.length === 0) {
      void refreshSala();
    }
  }, [fase, questoes.length, refreshSala]);

  async function submitAnswer(
    answer: { alternativaId?: string; texto?: string; ordemIds?: string[]; alternativaIds?: string[] },
    isTimeout = false
  ) {
    if (showResult || loading || fase !== "jogando") return;
    const q = questoes[index];
    if (!q) return;

    setLoading(true);
    setTimerRunning(false);
    const tempoMs = Date.now() - questaoInicioRef.current;
    const params = isTimeout
      ? buildTimeoutRpcParams(q, tempoMs)
      : buildArenaRpcParams(q, answer, tempoMs);

    if (!isTimeout && answer.alternativaId) {
      setSelectedId(answer.alternativaId);
    }

    const ordem = typeof q.ordem === "number" ? q.ordem : index + 1;
    const res = await onResponder(ordem, params);
    setLoading(false);

    if (!res) {
      setTimerRunning(true);
      return;
    }

    setFeedbackCorreta(res.correta);
    setFeedbackExplicacao(
      res.timeout
        ? `Tempo esgotado — ${res.pontos} pts nesta questão.`
        : res.explicacao
    );
    if (res.correta) {
      acertosRef.current += 1;
    }
    setPontosRodada((p) => p + res.pontos);
    setShowResult(true);

    if (timeoutAdvanceRef.current) clearTimeout(timeoutAdvanceRef.current);
    timeoutAdvanceRef.current = setTimeout(() => {
      void proxima();
    }, isTimeout ? 1200 : 1600);
  }

  async function proxima() {
    if (timeoutAdvanceRef.current) {
      clearTimeout(timeoutAdvanceRef.current);
      timeoutAdvanceRef.current = null;
    }
    const total = questoes.length;
    if (index < total - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowResult(false);
      questaoInicioRef.current = Date.now();
      setTimerRunning(true);
      return;
    }

    setLoading(true);
    const res = await onFinalizar();
    setLoading(false);

    if (!res) return;
    if (res.cancelado) {
      onVoltar();
      return;
    }
    if (res.aguardando) {
      setWaitStats({
        meusPontos: res.meus_pontos ?? pontosRodada,
        acertos: res.acertos ?? acertosRef.current,
        total: res.total ?? total,
        pontosA: res.pontos_time_a ?? 0,
        pontosB: res.pontos_time_b ?? 0,
      });
      setFase("aguardando");
      return;
    }
    setResultado(res);
    setFase("resultado");
  }

  if (questoes.length === 0) {
    return (
      <Card className="py-8 text-center text-sm text-muted">
        Carregando questões…
      </Card>
    );
  }

  if (fase === "countdown") {
    return (
      <ArenaFocusShell active>
        <div className="space-y-4">
          <ArenaBackLink
            label="Sair da partida"
            onLeave={abandonar}
            leaving={saindo}
            confirmLeave
            confirmMessage="Sair cancela a sala para todos. Tem certeza?"
          />
          <ArenaDueloCountdown
            oponenteNome={`Time ${sala.meu_time ?? "A"} · ${sala.formato}`}
            onComplete={handleCountdownComplete}
          />
        </div>
      </ArenaFocusShell>
    );
  }

  if (fase === "aguardando") {
    return (
      <div className="space-y-4 py-8 text-center">
        <h2 className="text-xl font-bold">Aguardando o time…</h2>
        <p className="text-sm text-muted">
          Você: {waitStats.meusPontos} pts ({waitStats.acertos}/
          {waitStats.total})
        </p>
        <Card className="grid grid-cols-2 gap-4 py-4">
          <div>
            <p className="text-xs text-sky-400">Time A</p>
            <p className="text-2xl font-black">{waitStats.pontosA}</p>
          </div>
          <div>
            <p className="text-xs text-rose-400">Time B</p>
            <p className="text-2xl font-black">{waitStats.pontosB}</p>
          </div>
        </Card>
      </div>
    );
  }

  if (fase === "resultado" && resultado) {
    return <SalaCustomResult result={resultado} onContinue={onVoltar} />;
  }

  const q = questoes[index];
  const total = questoes.length;

  return (
    <ArenaFocusShell active>
      <div className="space-y-4">
        <ArenaBackLink
          label="Sair"
          onLeave={abandonar}
          leaving={saindo}
          confirmLeave
          confirmMessage="Sair cancela a sala para todos. Tem certeza?"
        />
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">
            {index + 1}/{total} · Time {sala.meu_time}
          </span>
          <span className="font-bold tabular-nums text-accent">
            {pontosRodada} pts
          </span>
        </div>
        <ArenaTimer
          maxSeg={safeArenaTempoMax(q.tempo_max_seg)}
          running={timerRunning && !showResult}
          onExpire={() => {
            if (showResult || loading) return;
            void submitAnswer({}, true);
          }}
          resetKey={index}
        />
        <QuizQuestionRenderer
          questao={
            {
              ...q,
              quiz_id: "",
              ordem: index,
              alternativas: q.alternativas.map((a) => ({
                ...a,
                questao_id: q.id,
                correta: false,
              })),
            } as unknown as Questao
          }
          selectedId={selectedId}
          onSelectAlternativa={(id) => void submitAnswer({ alternativaId: id })}
          onStructuredAnswer={(payload: QuizAnswerPayload) => {
            if (payload.kind === "lacuna") {
              void submitAnswer({
                alternativaId: payload.alternativaId,
                texto: payload.texto,
              });
            } else if (payload.kind === "ordenacao") {
              void submitAnswer({ ordemIds: payload.ordemIds });
            } else if (payload.kind === "selecao") {
              void submitAnswer({ alternativaIds: payload.alternativaIds });
            }
          }}
          showResult={showResult}
          resultCorrect={showResult ? feedbackCorreta : undefined}
          disabled={loading}
        />
        {!showResult && (
          <p className="text-center text-xs text-muted">
            Até{" "}
            {calcDueloPontos(q.dificuldade, true, {
              tempoMaxSeg:
                q.tempo_max_seg ??
                  arenaTempoMaxSeg(
                    q.dificuldade,
                    q.tipo,
                    q.enunciado,
                    Boolean(q.imagem_url)
                  ),
            })}{" "}
            pts se acertar rápido
            <span className="block text-[10px] text-muted/80">
              Base da questão + bônus por velocidade
            </span>
          </p>
        )}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <FeedbackCard
                isCorrect={feedbackCorreta}
                explicacao={feedbackExplicacao}
              />
              <Button
                fullWidth
                size="lg"
                variant="duolingo"
                onClick={() => void proxima()}
                disabled={loading}
              >
                {index === total - 1 ? "Ver resultado" : "Próxima"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ArenaFocusShell>
  );
}
