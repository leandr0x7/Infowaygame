"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { calcArenaPontos, safeArenaTempoMax } from "@/lib/gamification/arena-scoring";
import { useArenaRanking } from "@/hooks/useArenaRanking";
import { useProfile } from "@/hooks/useProfile";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { QuizQuestionRenderer } from "@/components/quiz/QuizQuestionRenderer";
import type { QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { buildArenaRpcParams, buildTimeoutRpcParams } from "@/lib/quiz/arena-answer";
import { ArenaTimer } from "@/components/arena/ArenaTimer";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { getPatente } from "@/lib/gamification/patentes";
import { ArenaFocusShell } from "@/components/arena/ArenaFocusShell";
import { useArenaFocusSession } from "@/contexts/ArenaFocusContext";
import { ArenaDueloCountdown } from "@/components/arena/ArenaDueloCountdown";
import { ArenaCompeticaoRegrasCard } from "@/components/arena/ArenaCompeticaoRegrasCard";
import {
  ArenaCompetitiveResult,
  type ArenaCompetitiveResultData,
} from "@/components/arena/ArenaCompetitiveResult";
import type { ArenaReviewItem } from "@/components/arena/ArenaRoundReview";
import type { Questao } from "@/types/database";
import type { FaseArena, QuestaoCompetitiva } from "@/components/arena/arena-shared";
import {
  arenaCotaHoje,
  arenaRodadasEsgotadas,
  formatArenaRodadasContador,
} from "@/lib/gamification/arena-rodadas";

export function ArenaCompeticaoGame() {
  const supabase = createClient();
  const router = useRouter();
  const { data: ranking, loading: rankingLoading, refresh: refreshRanking } =
    useArenaRanking();
  const { profile } = useProfile();
  const semLimiteRodadas =
    profile?.role === "teacher" || profile?.role === "admin";
  const rodadasHoje = ranking?.partidas_hoje ?? 0;
  const rodadasCota = arenaCotaHoje(ranking);
  const rodadasEsgotadas = arenaRodadasEsgotadas(
    rodadasHoje,
    rodadasCota,
    semLimiteRodadas
  );
  const rodadasContador = formatArenaRodadasContador(rodadasHoje, rodadasCota);

  const acertosRef = useRef(0);
  const historicoRef = useRef<ArenaReviewItem[]>([]);
  const questaoInicioRef = useRef(0);
  const timeoutAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const partidaIdRef = useRef<string | null>(null);
  const faseRef = useRef<FaseArena>("menu");
  const saindoRef = useRef(false);
  const startInFlightRef = useRef(false);
  const autoResumeRef = useRef(false);
  const submitInFlightRef = useRef(false);
  const advancingRef = useRef(false);
  const showResultRef = useRef(false);
  const timerElapsedRef = useRef(0);
  const pausedByHideRef = useRef(false);
  const accessTokenRef = useRef<string | null>(null);

  const pontosTemporada = ranking?.pontos_temporada ?? 0;
  const isTop3Global =
    ranking?.posicao != null && ranking.posicao <= 3;
  const patenteAtual = getPatente(pontosTemporada, isTop3Global);

  const [fase, setFase] = useState<FaseArena>("menu");
  const [questoesComp, setQuestoesComp] = useState<QuestaoCompetitiva[]>([]);
  const [partidaId, setPartidaId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [pontosRodada, setPontosRodada] = useState(0);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultadoComp, setResultadoComp] =
    useState<ArenaCompetitiveResultData | null>(null);
  const [historicoRodada, setHistoricoRodada] = useState<ArenaReviewItem[]>([]);
  const [saveWarning, setSaveWarning] = useState("");
  const [feedbackCorreta, setFeedbackCorreta] = useState(false);
  const [feedbackExplicacao, setFeedbackExplicacao] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [ultimosPontos, setUltimosPontos] = useState(0);
  const [saindo, setSaindo] = useState(false);
  const [partidaPendente, setPartidaPendente] = useState<{
    partida_id: string;
    respondidas: number;
    questoes_total: number;
  } | null>(null);
  const [encerrandoPendente, setEncerrandoPendente] = useState(false);
  const [timerElapsedMs, setTimerElapsedMs] = useState(0);
  const [timerNonce, setTimerNonce] = useState(0);

  const focusActive = fase === "countdown" || fase === "jogando";

  const aplicarRelogio = useCallback((decorridoMs: number) => {
    const ms = Math.max(0, Math.round(decorridoMs));
    timerElapsedRef.current = ms;
    setTimerElapsedMs(ms);
    setTimerNonce((n) => n + 1);
    questaoInicioRef.current = Date.now() - ms;
  }, []);

  useEffect(() => {
    partidaIdRef.current = partidaId;
  }, [partidaId]);

  useEffect(() => {
    faseRef.current = fase;
  }, [fase]);

  useEffect(() => {
    saindoRef.current = saindo;
  }, [saindo]);

  useEffect(() => {
    showResultRef.current = showResult;
  }, [showResult]);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      accessTokenRef.current = data.session?.access_token ?? null;
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      accessTokenRef.current = session?.access_token ?? null;
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  const carregarPartidaPendente = useCallback(async () => {
    const { data } = await supabase.rpc("obter_partida_competitiva_pendente");
    const payload = data as {
      pendente?: boolean;
      partida_id?: string;
      respondidas?: number;
      questoes_total?: number;
    } | null;
    if (payload?.pendente && payload.partida_id) {
      setPartidaPendente({
        partida_id: payload.partida_id,
        respondidas: payload.respondidas ?? 0,
        questoes_total: payload.questoes_total ?? 8,
      });
    } else {
      setPartidaPendente(null);
    }
  }, [supabase]);

  useEffect(() => {
    if (fase === "menu") {
      void carregarPartidaPendente();
    }
  }, [fase, carregarPartidaPendente]);

  const resetJogo = useCallback(() => {
    acertosRef.current = 0;
    historicoRef.current = [];
    setHistoricoRodada([]);
    setIndex(0);
    setPontosRodada(0);
    setSelectedId(null);
    setShowResult(false);
    setPartidaId(null);
    setQuestoesComp([]);
    setFeedbackCorreta(false);
    setFeedbackExplicacao(null);
    setTimerRunning(false);
    setUltimosPontos(0);
    timerElapsedRef.current = 0;
    setTimerElapsedMs(0);
    setTimerNonce(0);
    pausedByHideRef.current = false;
  }, []);

  async function iniciarCompeticao() {
    if (startInFlightRef.current) return;
    startInFlightRef.current = true;
    setErro("");
    setSaveWarning("");
    setLoading(true);
    const { data, error } = await supabase.rpc("iniciar_arena_competitiva");
    setLoading(false);
    startInFlightRef.current = false;

    if (error) {
      const raw = error.message ?? "";
      let msg = "Não foi possível iniciar a competição. Tente novamente.";
      if (raw.includes("Limite diário")) {
        msg = "Você já usou as rodadas disponíveis. Volte amanhã à 0h (Brasília).";
      } else if (raw.includes("Nenhuma temporada ativa")) {
        msg = "Não há temporada ativa da Arena no momento.";
      } else if (raw.includes("partida em andamento")) {
        msg = "Você tem uma partida em andamento. Finalize ou aguarde.";
      } else if (raw.includes("Não autenticado")) {
        msg = "Faça login novamente para competir.";
      } else if (process.env.NODE_ENV === "development") {
        msg = raw;
      }
      setErro(msg);
      return;
    }

    const payload = data as {
      partida_id: string;
      questoes: QuestaoCompetitiva[];
      pontos_rodada?: number;
      acertos?: number;
      retomada?: boolean;
      decorrido_ms?: number;
    };
    if (!payload?.questoes?.length) {
      setErro("Não há perguntas suficientes para competir.");
      return;
    }

    resetJogo();
    acertosRef.current = payload.acertos ?? 0;
    setPontosRodada(payload.pontos_rodada ?? 0);
    aplicarRelogio(payload.retomada ? payload.decorrido_ms ?? 0 : 0);
    setPartidaId(payload.partida_id);
    setQuestoesComp(payload.questoes);
    setPartidaPendente(null);
    setFase("countdown");
    if (payload.retomada) {
      void supabase.rpc("pausar_arena_competitiva", {
        p_partida_id: payload.partida_id,
      });
    }
    void refreshRanking();
  }

  const handleCountdownComplete = useCallback(() => {
    const id = partidaIdRef.current;
    void (async () => {
      if (id) {
        const { data } = await supabase.rpc(
          "retomar_relogio_arena_competitiva",
          { p_partida_id: id }
        );
        const relogio = data as { decorrido_ms?: number } | null;
        aplicarRelogio(relogio?.decorrido_ms ?? timerElapsedRef.current);
      } else {
        aplicarRelogio(0);
      }
      setTimerRunning(true);
      setFase("jogando");
    })();
  }, [aplicarRelogio, supabase]);

  async function submitCompeticaoAnswer(
    resposta: {
      alternativaId?: string;
      texto?: string;
      ordemIds?: string[];
      alternativaIds?: string[];
    },
    isTimeout = false
  ) {
    if (showResult || !partidaId || submitInFlightRef.current) return;
    submitInFlightRef.current = true;
    setTimerRunning(false);

    const q = questoesComp[index];
    const tempoMs = Date.now() - questaoInicioRef.current;
    const rpcParams = isTimeout
      ? buildTimeoutRpcParams(q, tempoMs)
      : buildArenaRpcParams(q, resposta, tempoMs);

    if (isTimeout) {
      setSelectedId(null);
    } else if (resposta.alternativaId) {
      setSelectedId(resposta.alternativaId);
    }
    setLoading(true);

    const { data, error } = await supabase.rpc("responder_arena_competitiva", {
      p_partida_id: partidaId,
      p_ordem: q.ordem,
      ...rpcParams,
    });
    setLoading(false);
    submitInFlightRef.current = false;

    if (error) {
      setErro("Erro ao registrar resposta. Tente novamente.");
      setTimerRunning(true);
      return;
    }

    const res = data as {
      correta: boolean;
      pontos: number;
      explicacao: string | null;
      timeout?: boolean;
      resposta_correta?: string | null;
    };

    const esgotou = Boolean(isTimeout || res.timeout);

    historicoRef.current = [
      ...historicoRef.current,
      {
        ordem: q.ordem,
        enunciado: q.enunciado,
        correta: esgotou ? false : res.correta,
        respostaCorreta: res.resposta_correta ?? null,
        explicacao: res.explicacao,
      },
    ];

    setFeedbackCorreta(esgotou ? false : res.correta);
    setFeedbackExplicacao(
      esgotou
        ? "O tempo acabou! Você perdeu pontos nesta questão."
        : res.explicacao
    );
    setUltimosPontos(res.pontos);
    setPontosRodada((p) => p + res.pontos);
    if (!esgotou && res.correta) {
      acertosRef.current += 1;
    }
    setShowResult(true);

    if (timeoutAdvanceRef.current) clearTimeout(timeoutAdvanceRef.current);
    timeoutAdvanceRef.current = setTimeout(() => {
      void proximaCompeticao();
    }, isTimeout ? 1200 : 1600);
  }

  async function selecionarCompeticao(altId: string) {
    await submitCompeticaoAnswer({ alternativaId: altId });
  }

  async function responderEstruturadoComp(payload: QuizAnswerPayload) {
    if (payload.kind === "lacuna") {
      await submitCompeticaoAnswer({
        alternativaId: payload.alternativaId,
        texto: payload.texto,
      });
    } else if (payload.kind === "ordenacao") {
      await submitCompeticaoAnswer({ ordemIds: payload.ordemIds });
    } else if (payload.kind === "selecao") {
      await submitCompeticaoAnswer({ alternativaIds: payload.alternativaIds });
    }
  }

  async function proximaCompeticao() {
    if (advancingRef.current) return;
    advancingRef.current = true;
    if (timeoutAdvanceRef.current) {
      clearTimeout(timeoutAdvanceRef.current);
      timeoutAdvanceRef.current = null;
    }
    const total = questoesComp.length;
    if (index < total - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowResult(false);
      aplicarRelogio(0);
      setTimerRunning(true);
      advancingRef.current = false;
      return;
    }

    if (!partidaId) {
      advancingRef.current = false;
      return;
    }
    setHistoricoRodada([...historicoRef.current]);
    setFase("fim");
    setLoading(true);

    const { data, error } = await supabase.rpc("finalizar_arena_competitiva", {
      p_partida_id: partidaId,
    });
    setLoading(false);

    if (!error && data) {
      setResultadoComp(data as ArenaCompetitiveResultData);
      refreshRanking();
    } else {
      setSaveWarning("Não foi possível salvar o resultado da competição.");
      setResultadoComp({
        pontos_rodada: pontosRodada,
        acertos: acertosRef.current,
        total,
        pontos_temporada: ranking?.pontos_temporada ?? pontosRodada,
        posicao_cohort: ranking?.posicao,
        contou_ranking: true,
      });
    }
    advancingRef.current = false;
  }

  function handleTimerExpire() {
    if (showResult || fase !== "jogando" || loading) return;
    void submitCompeticaoAnswer({}, true);
  }

  async function retomarPartidaPendente() {
    const id = partidaPendente?.partida_id;
    if (!id || loading) return;

    setLoading(true);
    setErro("");
    const { data, error } = await supabase.rpc(
      "retomar_arena_competitiva",
      { p_partida_id: id }
    );
    setLoading(false);

    const payload = data as {
      partida_id?: string;
      questoes?: QuestaoCompetitiva[];
      pontos_rodada?: number;
      acertos?: number;
      decorrido_ms?: number;
    } | null;
    if (error || !payload?.partida_id || !payload.questoes?.length) {
      setErro("Não foi possível retomar a rodada.");
      return;
    }

    resetJogo();
    acertosRef.current = payload.acertos ?? 0;
    setPontosRodada(payload.pontos_rodada ?? 0);
    aplicarRelogio(payload.decorrido_ms ?? 0);
    setPartidaId(payload.partida_id);
    setQuestoesComp(payload.questoes);
    setPartidaPendente(null);
    setFase("countdown");
    void supabase.rpc("pausar_arena_competitiva", {
      p_partida_id: payload.partida_id,
    });
  }

  useEffect(() => {
    if (fase !== "menu" || !partidaPendente || autoResumeRef.current) return;
    autoResumeRef.current = true;
    void retomarPartidaPendente();
  }, [fase, partidaPendente]);

  async function encerrarPartidaPendente() {
    const id = partidaPendente?.partida_id;
    if (!id || encerrandoPendente) return;
    setEncerrandoPendente(true);
    setErro("");

    const { error } = await supabase.rpc("abandonar_arena_competitiva", {
      p_partida_id: id,
    });

    setEncerrandoPendente(false);

    if (error) {
      setErro("Não foi possível encerrar a rodada anterior.");
      return;
    }

    setPartidaPendente(null);
    autoResumeRef.current = false;
    setErro("");
    void refreshRanking();
  }

  const sairDaRodada = useCallback(async () => {
    if (!partidaId || saindo) return;
    saindoRef.current = true;
    setSaindo(true);
    setErro("");

    const { data, error } = await supabase.rpc("abandonar_arena_competitiva", {
      p_partida_id: partidaId,
    });
    setSaindo(false);
    saindoRef.current = false;

    if (error) {
      setErro("Não foi possível encerrar a rodada.");
      return;
    }

    const res = data as ArenaCompetitiveResultData & {
      abandonou?: boolean;
      penalidade_abandono?: number;
    };
    partidaIdRef.current = null;
    faseRef.current = "fim";
    setPartidaId(null);
    setFase("fim");
    setResultadoComp({
      pontos_rodada: res.pontos_rodada ?? 0,
      acertos: res.acertos ?? acertosRef.current,
      total: res.total ?? questoesComp.length,
      pontos_temporada: res.pontos_temporada ?? ranking?.pontos_temporada ?? 0,
      posicao_cohort: res.posicao_cohort ?? ranking?.posicao,
      contou_ranking: res.contou_ranking ?? true,
      abandonou: true,
      penalidade_abandono: res.penalidade_abandono,
    });
    await refreshRanking();
    setPartidaPendente(null);
  }, [
    partidaId,
    saindo,
    supabase,
    questoesComp.length,
    ranking?.pontos_temporada,
    ranking?.posicao,
    refreshRanking,
  ]);

  useArenaFocusSession(focusActive, sairDaRodada);

  const pausarRelogioAcidental = useCallback(() => {
    const id = partidaIdRef.current;
    const faseAtual = faseRef.current;
    if (!id || saindoRef.current) return;
    if (faseAtual !== "countdown" && faseAtual !== "jogando") return;

    setTimerRunning(false);
    pausedByHideRef.current = true;

    const token = accessTokenRef.current;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key && token) {
      void fetch(`${url}/rest/v1/rpc/pausar_arena_competitiva`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ p_partida_id: id }),
        keepalive: true,
      });
      return;
    }
    void supabase.rpc("pausar_arena_competitiva", { p_partida_id: id });
  }, [supabase]);

  const retomarRelogioAposVoltar = useCallback(async () => {
    const id = partidaIdRef.current;
    if (!id || saindoRef.current) return;
    if (faseRef.current !== "countdown" && faseRef.current !== "jogando") {
      return;
    }

    if (faseRef.current === "countdown") {
      return;
    }

    const { data } = await supabase.rpc("retomar_relogio_arena_competitiva", {
      p_partida_id: id,
    });
    const relogio = data as { decorrido_ms?: number } | null;
    aplicarRelogio(relogio?.decorrido_ms ?? timerElapsedRef.current);
    pausedByHideRef.current = false;
    if (faseRef.current === "jogando" && !showResultRef.current) {
      setTimerRunning(true);
    }
  }, [aplicarRelogio, supabase]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        pausarRelogioAcidental();
        return;
      }
      if (
        document.visibilityState === "visible" &&
        pausedByHideRef.current
      ) {
        void retomarRelogioAposVoltar();
      }
    };
    const onPageHide = () => {
      pausarRelogioAcidental();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pausarRelogioAcidental, retomarRelogioAposVoltar]);

  function voltarMenu() {
    setFase("menu");
    setResultadoComp(null);
    setSaveWarning("");
    resetJogo();
    refreshRanking();
    void carregarPartidaPendente();
    router.refresh();
  }

  if (fase === "fim" && resultadoComp) {
    return (
      <div className="space-y-3">
        <ArenaBackLink />
        {saveWarning && (
          <p className="text-center text-xs text-yellow-400">{saveWarning}</p>
        )}
        <ArenaCompetitiveResult
          result={resultadoComp}
          isTop3Global={(ranking?.posicao ?? 99) <= 3}
          review={historicoRodada}
          onContinue={voltarMenu}
        />
      </div>
    );
  }

  if (fase === "countdown") {
    return (
      <ArenaFocusShell active>
        <div className="space-y-4">
          <ArenaBackLink
            label="Cancelar rodada"
            onLeave={sairDaRodada}
            leaving={saindo}
            confirmLeave
            confirmMessage="Cancelar a rodada agora? Você perderá 25 PA e esta tentativa conta no limite diário."
          />
          <ArenaDueloCountdown variant="competicao" onComplete={handleCountdownComplete} />
        </div>
      </ArenaFocusShell>
    );
  }

  if (fase === "jogando") {
    const qComp = questoesComp[index];
    const total = questoesComp.length;
    const progress = ((index + 1) / total) * 100;

    if (qComp) {
      const previewPontos = calcArenaPontos(
        qComp.dificuldade,
        true,
        pontosTemporada
      );

      return (
        <ArenaFocusShell active>
          <div className="space-y-6">
            <ArenaBackLink
              label="Sair da rodada"
              onLeave={sairDaRodada}
              leaving={saindo}
              confirmLeave
              confirmMessage="Sair da rodada agora? Você perderá 25 PA e esta tentativa conta no limite diário."
            />
            {erro && <p className="text-sm text-red-400 text-center">{erro}</p>}
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-muted">
              {index + 1} / {total}
            </span>
            <div className="mx-2 h-2 flex-1 overflow-hidden rounded-full bg-surface-border">
              <motion.div
                className="h-full bg-accent"
                animate={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-bold text-accent tabular-nums">
              {pontosRodada} pts
            </span>
          </div>

          <ArenaTimer
            maxSeg={safeArenaTempoMax(qComp.tempo_max_seg)}
            running={timerRunning && !showResult}
            onExpire={handleTimerExpire}
            resetKey={`${index}-${timerNonce}`}
            elapsedAtStartMs={timerElapsedMs}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <QuizQuestionRenderer
                questao={{
                  ...qComp,
                  quiz_id: "",
                  ordem: index,
                  alternativas: qComp.alternativas.map((a) => ({
                    ...a,
                    questao_id: qComp.id,
                    correta: false,
                  })),
                } as unknown as Questao}
                selectedId={selectedId}
                onSelectAlternativa={selecionarCompeticao}
                onStructuredAnswer={responderEstruturadoComp}
                showResult={showResult}
                resultCorrect={showResult ? feedbackCorreta : undefined}
                disabled={loading}
              />
            </motion.div>
          </AnimatePresence>

          {!showResult && (
            <p className="text-center text-xs text-muted">
              Até {previewPontos} pts se acertar agora
            </p>
          )}

          <AnimatePresence>
            {showResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <FeedbackCard
                  isCorrect={feedbackCorreta}
                  explicacao={feedbackExplicacao}
                />
                {ultimosPontos !== 0 && (
                  <p
                    className={`text-center font-bold ${
                      ultimosPontos > 0 ? "text-accent" : "text-red-400"
                    }`}
                  >
                    {ultimosPontos > 0 ? "+" : ""}
                    {ultimosPontos} pontos
                  </p>
                )}
                <Button
                  fullWidth
                  size="lg"
                  variant="duolingo"
                  onClick={proximaCompeticao}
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
  }

  return (
    <div className="space-y-6">
      <ArenaBackLink />

      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <PatenteIcon patente={patenteAtual} size="md" /> Competição
        </h1>
        <p className="text-sm text-muted mt-1">
          8 perguntas cronometradas valendo pontos no ranking da temporada.
        </p>
      </div>

      <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />

      {partidaPendente && (
        <Card className="border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
          <p className="text-sm">
            <span className="font-semibold text-amber-200">Rodada em andamento.</span>{" "}
            Você parou na questão {partidaPendente.respondidas + 1} de{" "}
            {partidaPendente.questoes_total}. Você pode continuar de onde parou.
          </p>
          <Button
            type="button"
            variant="duolingo"
            fullWidth
            disabled={encerrandoPendente || loading}
            onClick={() => void retomarPartidaPendente()}
          >
            {loading ? "Retomando…" : "Retomar rodada"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={encerrandoPendente || loading}
            onClick={() => void encerrarPartidaPendente()}
          >
            {encerrandoPendente ? "Encerrando…" : "Encerrar rodada anterior"}
          </Button>
        </Card>
      )}

      {erro && (
        <div className="space-y-2">
          <p className="text-sm text-red-400">{erro}</p>
          {partidaPendente && erro.includes("partida em andamento") && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              fullWidth
              disabled={encerrandoPendente}
              onClick={() => void encerrarPartidaPendente()}
            >
              Encerrar rodada e tentar de novo
            </Button>
          )}
        </div>
      )}

      <div className="rounded-2xl border-2 border-[#46a302]/40 bg-gradient-to-br from-[#58cc02]/15 via-accent/10 to-surface-elevated p-5 space-y-4 shadow-lg shadow-[#58cc02]/10">
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full border-2 ${patenteAtual.borderClass} ${patenteAtual.cardClass}`}
          >
            <PatenteIcon patente={patenteAtual} size="lg" />
          </div>
          <h2 className="font-bold text-lg">Rodada competitiva</h2>
          <p className="text-xs text-muted px-2">
            8 questões cronometradas · vale para o ranking da temporada
          </p>
        </div>

        <Button
          type="button"
          variant="duolingo"
          size="lg"
          fullWidth
          disabled={
            loading ||
            !!partidaPendente ||
            encerrandoPendente ||
            rodadasEsgotadas
          }
          onClick={iniciarCompeticao}
          className="gap-2 text-base normal-case tracking-normal"
        >
          <Play size={22} fill="currentColor" className="shrink-0" />
          {loading
            ? "Preparando rodada…"
            : rodadasEsgotadas
              ? "Limite de hoje atingido"
              : "Iniciar rodada"}
        </Button>
        {!loading && (
          <p className="text-center text-xs font-medium text-[#58cc02]">
            {semLimiteRodadas
              ? "Pronto? O cronômetro começa depois da contagem"
              : rodadasEsgotadas
                ? `${rodadasContador} rodadas. Voltam à 0h (horário de Brasília).`
                : `${rodadasContador} · o cronômetro começa depois da contagem`}
          </p>
        )}
      </div>

      <ArenaCompeticaoRegrasCard />

      {loading && (
        <p className="text-center text-muted">Preparando rodada...</p>
      )}
    </div>
  );
}
