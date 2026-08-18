"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Swords } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { calcDueloPontos, arenaTempoMaxSeg, safeArenaTempoMax } from "@/lib/gamification/arena-scoring";
import { dueloOponente } from "@/hooks/useArenaMatchmaking";
import { useArenaMatchmakingContext } from "@/contexts/ArenaMatchmakingContext";
import { useDueloWait } from "@/hooks/useDueloWait";
import { Button } from "@/components/ui/Button";
import { QuizQuestionRenderer } from "@/components/quiz/QuizQuestionRenderer";
import type { QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { buildArenaRpcParams, buildTimeoutRpcParams } from "@/lib/quiz/arena-answer";
import { ArenaDueloResult } from "@/components/arena/ArenaDueloResult";
import type { ArenaReviewItem } from "@/components/arena/ArenaRoundReview";
import { ArenaDueloWaiting } from "@/components/arena/ArenaDueloWaiting";
import { ArenaDueloCountdown } from "@/components/arena/ArenaDueloCountdown";
import { ArenaSocialArea } from "@/components/arena/social/ArenaSocialArea";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { ArenaFocusShell } from "@/components/arena/ArenaFocusShell";
import { useArenaFocusSession } from "@/contexts/ArenaFocusContext";
import { SalaCustomPanel } from "@/components/arena/sala-custom/SalaCustomPanel";
import { SalaCustomLobby } from "@/components/arena/sala-custom/SalaCustomLobby";
import { SalaCustomGame } from "@/components/arena/sala-custom/SalaCustomGame";
import { useSalaCustom } from "@/hooks/useSalaCustom";
import type { Questao } from "@/types/database";
import type {
  DueloAceitoPayload,
  DueloNivelFiltro,
  DueloResultData,
  TrilhaDueloSlug,
} from "@/types/arena-duelo";
import type { FaseArena, QuestaoCompetitiva } from "@/components/arena/arena-shared";
import { ArenaTimer } from "@/components/arena/ArenaTimer";

type FaseDueloUi = FaseArena | "sala_lobby" | "sala_jogo";

export function ArenaDueloGame() {
  const supabase = createClient();
  const router = useRouter();
  const salaCustom = useSalaCustom();

  const acertosRef = useRef(0);
  const historicoRef = useRef<ArenaReviewItem[]>([]);
  const questaoInicioRef = useRef(0);
  const timeoutAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitInFlightRef = useRef(false);
  const advancingRef = useRef(false);
  const salaDueloIdRef = useRef<string | null>(null);
  const saindoRef = useRef(false);
  const faseRef = useRef<FaseDueloUi>("menu");
  const showResultRef = useRef(false);
  const loadingRef = useRef(false);
  const aguardandoOponenteRef = useRef(false);

  const [fase, setFase] = useState<FaseDueloUi>("menu");
  const [questoesComp, setQuestoesComp] = useState<QuestaoCompetitiva[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [pontosRodada, setPontosRodada] = useState(0);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultadoDuelo, setResultadoDuelo] = useState<DueloResultData | null>(null);
  const [historicoRodada, setHistoricoRodada] = useState<ArenaReviewItem[]>([]);
  const [aguardandoOponente, setAguardandoOponente] = useState(false);
  const [dueloWaitStats, setDueloWaitStats] = useState({
    meusPontos: 0,
    acertos: 0,
    total: 0,
  });
  const [salaDueloId, setSalaDueloId] = useState<string | null>(null);
  const [oponenteDueloNome, setOponenteDueloNome] = useState("");
  const [oponenteDueloId, setOponenteDueloId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState("");
  const [feedbackCorreta, setFeedbackCorreta] = useState(false);
  const [feedbackExplicacao, setFeedbackExplicacao] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [ultimosPontos, setUltimosPontos] = useState(0);
  const [saindo, setSaindo] = useState(false);

  const focusActive = fase === "countdown" || fase === "jogando";

  useEffect(() => {
    faseRef.current = fase;
  }, [fase]);

  useEffect(() => {
    salaDueloIdRef.current = salaDueloId;
  }, [salaDueloId]);

  useEffect(() => {
    saindoRef.current = saindo;
  }, [saindo]);

  useEffect(() => {
    showResultRef.current = showResult;
  }, [showResult]);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    aguardandoOponenteRef.current = aguardandoOponente;
  }, [aguardandoOponente]);

  // Quando o host inicia, todos no lobby entram na partida
  useEffect(() => {
    if (fase !== "sala_lobby" || !salaCustom.sala) return;
    if (
      salaCustom.sala.status === "ativo" &&
      (salaCustom.sala.questoes?.length ?? 0) > 0
    ) {
      setFase("sala_jogo");
    }
    if (salaCustom.sala.status === "cancelado") {
      salaCustom.reset();
      setFase("menu");
    }
  }, [fase, salaCustom.sala, salaCustom.reset]);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const uid = data.user?.id ?? null;
      setUserId(uid);
    });
  }, [supabase]);

  const resetJogo = useCallback(() => {
    acertosRef.current = 0;
    historicoRef.current = [];
    setHistoricoRodada([]);
    setIndex(0);
    setPontosRodada(0);
    setSelectedId(null);
    setShowResult(false);
    setQuestoesComp([]);
    setSalaDueloId(null);
    setOponenteDueloNome("");
    setOponenteDueloId(null);
    setAguardandoOponente(false);
    setDueloWaitStats({ meusPontos: 0, acertos: 0, total: 0 });
    setFeedbackCorreta(false);
    setFeedbackExplicacao(null);
    setTimerRunning(false);
    setUltimosPontos(0);
  }, []);

  const iniciarCountdown = useCallback(
    (sala: DueloAceitoPayload, questoes: QuestaoCompetitiva[]) => {
      resetJogo();
      const oponente = userId ? dueloOponente(sala, userId) : { id: "", nome: "Oponente" };
      setOponenteDueloNome(oponente.nome);
      setOponenteDueloId(oponente.id || null);
      setSalaDueloId(sala.sala_id);
      setQuestoesComp(questoes);
      setFase("countdown");
    },
    [userId, resetJogo]
  );

  const { matchmaking, registerDueloHandler, consumePendingDuelo } =
    useArenaMatchmakingContext();

  const iniciarDuelo = useCallback(
    async (sala: DueloAceitoPayload) => {
      setErro("");
      setSaveWarning("");
      setLoading(true);
      matchmaking.limparSala();
      matchmaking.limparConvite();

      const { data, error } = await supabase.rpc("obter_duelo", {
        p_sala_id: sala.sala_id,
      });
      setLoading(false);

      if (error || !data) {
        setErro("Não foi possível carregar o duelo.");
        return;
      }

      const payload = data as { questoes: QuestaoCompetitiva[] };

      if (!payload.questoes?.length) {
        setErro("Não há perguntas para este duelo.");
        return;
      }

      iniciarCountdown(sala, payload.questoes);
    },
    [supabase, iniciarCountdown, matchmaking]
  );

  useEffect(() => {
    registerDueloHandler(iniciarDuelo);
    return () => registerDueloHandler(null);
  }, [iniciarDuelo, registerDueloHandler]);

  useEffect(() => {
    const pending = consumePendingDuelo();
    if (pending) void iniciarDuelo(pending);
  }, [consumePendingDuelo, iniciarDuelo]);

  useEffect(() => {
    if (matchmaking.salaAtiva && (fase === "menu" || fase === "fim")) {
      void iniciarDuelo(matchmaking.salaAtiva);
    }
  }, [matchmaking.salaAtiva, fase, iniciarDuelo]);

  useDueloWait(
    salaDueloId,
    oponenteDueloNome,
    aguardandoOponente,
    (result) => {
      setAguardandoOponente(false);
      setResultadoDuelo({
        ...result,
        oponente_id: oponenteDueloId ?? result.oponente_id,
      });
    }
  );

  const handleCountdownComplete = useCallback(() => {
    questaoInicioRef.current = Date.now();
    setTimerRunning(true);
    setFase("jogando");
  }, []);

  async function submitDueloAnswer(
    resposta: {
      alternativaId?: string;
      texto?: string;
      ordemIds?: string[];
      alternativaIds?: string[];
    },
    isTimeout = false
  ) {
    if (showResultRef.current || loadingRef.current || submitInFlightRef.current || !salaDueloId) {
      return;
    }
    submitInFlightRef.current = true;
    setTimerRunning(false);

    const q = questoesComp[index];
    const tempoMs = Date.now() - questaoInicioRef.current;
    const rpcParams = isTimeout
      ? buildTimeoutRpcParams(q, tempoMs)
      : buildArenaRpcParams(q, resposta, tempoMs);

    if (resposta.alternativaId) setSelectedId(resposta.alternativaId);
    setLoading(true);

    const { data, error } = await supabase.rpc("responder_duelo", {
      p_sala_id: salaDueloId,
      p_ordem: q.ordem,
      ...rpcParams,
    });
    setLoading(false);
    submitInFlightRef.current = false;

    if (error) {
      const msg = error.message?.toLowerCase() ?? "";
      if (msg.includes("já respondida") || msg.includes("ja respondida")) {
        setShowResult(true);
        return;
      }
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

    historicoRef.current = [
      ...historicoRef.current,
      {
        ordem: q.ordem,
        enunciado: q.enunciado,
        correta: res.correta,
        respostaCorreta: res.resposta_correta ?? null,
        explicacao: res.explicacao,
      },
    ];

    setFeedbackCorreta(res.correta);
    setFeedbackExplicacao(
      res.timeout
        ? `Tempo esgotado — ${res.pontos} pts nesta questão.`
        : res.explicacao
    );
    setUltimosPontos(res.pontos);
    if (res.correta) {
      acertosRef.current += 1;
    }
    setPontosRodada((p) => p + res.pontos);
    setShowResult(true);

    if (timeoutAdvanceRef.current) clearTimeout(timeoutAdvanceRef.current);
    timeoutAdvanceRef.current = setTimeout(() => {
      void proximaDuelo();
    }, isTimeout ? 1200 : 1600);
  }

  async function selecionarDuelo(altId: string) {
    await submitDueloAnswer({ alternativaId: altId });
  }

  async function responderEstruturadoDuelo(payload: QuizAnswerPayload) {
    if (payload.kind === "lacuna") {
      await submitDueloAnswer({
        alternativaId: payload.alternativaId,
        texto: payload.texto,
      });
    } else if (payload.kind === "ordenacao") {
      await submitDueloAnswer({ ordemIds: payload.ordemIds });
    } else if (payload.kind === "selecao") {
      await submitDueloAnswer({ alternativaIds: payload.alternativaIds });
    }
  }

  async function proximaDuelo() {
    if (advancingRef.current) return;
    advancingRef.current = true;
    if (timeoutAdvanceRef.current) {
      clearTimeout(timeoutAdvanceRef.current);
      timeoutAdvanceRef.current = null;
    }
    try {
      const total = questoesComp.length;
      if (index < total - 1) {
        setIndex((i) => i + 1);
        setSelectedId(null);
        setShowResult(false);
        questaoInicioRef.current = Date.now();
        setTimerRunning(true);
        return;
      }

      if (!salaDueloId) return;
      setHistoricoRodada([...historicoRef.current]);
      setFase("fim");
      setLoading(true);

      const { data, error } = await supabase.rpc("finalizar_duelo", {
        p_sala_id: salaDueloId,
      });
      setLoading(false);

      if (!error && data) {
        const res = data as DueloResultData & {
          aguardando?: boolean;
          cancelado?: boolean;
        };
        if (res.aguardando) {
          setAguardandoOponente(true);
          setDueloWaitStats({
            meusPontos: res.meus_pontos ?? pontosRodada,
            acertos: res.acertos ?? acertosRef.current,
            total: res.total ?? total,
          });
          return;
        }
        setResultadoDuelo({
          ...res,
          oponente_nome: oponenteDueloNome,
          oponente_id: oponenteDueloId ?? undefined,
        });
      } else {
        setSaveWarning(
          "Não foi possível salvar o resultado do duelo. Toque em tentar de novo."
        );
        setAguardandoOponente(false);
        setResultadoDuelo(null);
        setErro("Falha ao finalizar o duelo. Tente novamente.");
      }
    } finally {
      advancingRef.current = false;
    }
  }

  function handleTimerExpire() {
    if (
      showResultRef.current ||
      loadingRef.current ||
      submitInFlightRef.current ||
      faseRef.current !== "jogando"
    ) {
      return;
    }
    void submitDueloAnswer({}, true);
  }

  const sairDoDuelo = useCallback(async () => {
    if (!salaDueloId || saindo) return;
    setSaindo(true);
    setErro("");

    const { error } = await supabase.rpc("abandonar_duelo", {
      p_sala_id: salaDueloId,
    });
    setSaindo(false);

    if (error) {
      setErro("Não foi possível encerrar o duelo.");
      return;
    }

    setFase("menu");
    setResultadoDuelo(null);
    setSaveWarning("");
    setAguardandoOponente(false);
    resetJogo();
    matchmaking.limparSala();
    router.refresh();
  }, [salaDueloId, saindo, supabase, resetJogo, matchmaking, router]);

  useEffect(() => {
    const abandonarSeNecessario = () => {
      const id = salaDueloIdRef.current;
      const f = faseRef.current;
      if (!id || saindoRef.current) return;
      if (f === "countdown" || f === "jogando" || aguardandoOponenteRef.current) {
        void supabase.rpc("abandonar_duelo", { p_sala_id: id });
      }
    };

    const handlePageHide = () => abandonarSeNecessario();
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [supabase]);

  useArenaFocusSession(focusActive, sairDoDuelo);

  function voltarMenu() {
    setFase("menu");
    setResultadoDuelo(null);
    setSaveWarning("");
    resetJogo();
    salaCustom.reset();
    matchmaking.limparSala();
    matchmaking.limparConvite();
    router.refresh();
  }

  function pedirRevanche(
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro
  ) {
    if (!oponenteDueloId) return;
    void (async () => {
      const res = await matchmaking.enviarConvite(
        oponenteDueloId,
        oponenteDueloNome,
        slug,
        nome,
        dificuldade,
        { revanche: true }
      );
      if (!res.success) {
        setErro(res.error);
      }
    })();
  }

  if (fase === "sala_lobby" && salaCustom.sala) {
    return (
      <div className="space-y-4">
        <ArenaBackLink
          label="Sair do lobby"
          onLeave={async () => {
            await salaCustom.sair();
            setFase("menu");
          }}
          leaving={salaCustom.loading}
        />
        <h1 className="text-xl font-bold">Lobby da sala</h1>
        <SalaCustomLobby
          sala={salaCustom.sala}
          senhaVisivel={salaCustom.senhaVisivel}
          loading={salaCustom.loading}
          erro={salaCustom.erro}
          onIniciar={async () => {
            const payload = await salaCustom.iniciar();
            if (payload?.status === "ativo") setFase("sala_jogo");
          }}
          onSair={async () => {
            await salaCustom.sair();
            setFase("menu");
          }}
          onTrocarTime={(time) => salaCustom.trocarTime(time)}
        />
      </div>
    );
  }

  if (fase === "sala_jogo" && salaCustom.sala) {
    return (
      <SalaCustomGame
        sala={salaCustom.sala}
        onResponder={salaCustom.responder}
        onFinalizar={salaCustom.finalizar}
        onAbandonar={async () => {
          await salaCustom.sair();
          setFase("menu");
        }}
        onVoltar={voltarMenu}
        refreshSala={async () => {
          if (!salaCustom.sala) return null;
          return salaCustom.refresh(salaCustom.sala.sala_id);
        }}
      />
    );
  }

  if (fase === "countdown") {
    return (
      <ArenaFocusShell active>
        <div className="space-y-4">
          <ArenaBackLink
            label="Cancelar duelo"
            onLeave={sairDoDuelo}
            leaving={saindo}
            confirmLeave
            confirmMessage="Cancelar o duelo agora? Seu oponente ficará sem adversário."
          />
          <ArenaDueloCountdown
            oponenteNome={oponenteDueloNome}
            onComplete={handleCountdownComplete}
          />
        </div>
      </ArenaFocusShell>
    );
  }

  if (fase === "fim" && aguardandoOponente) {
    return (
      <ArenaDueloWaiting
        oponenteNome={oponenteDueloNome}
        meusPontos={dueloWaitStats.meusPontos}
        acertos={dueloWaitStats.acertos}
        total={dueloWaitStats.total}
        onSair={sairDoDuelo}
        saindo={saindo}
        mensagem={erro || null}
      />
    );
  }

  if (fase === "fim" && resultadoDuelo) {
    return (
      <div className="space-y-3">
        <ArenaBackLink />
        {saveWarning && (
          <p className="text-center text-xs text-yellow-400">{saveWarning}</p>
        )}
        <ArenaDueloResult
          result={resultadoDuelo}
          onContinue={voltarMenu}
          onRevanche={pedirRevanche}
          review={historicoRodada}
          conviteEnviado={
            matchmaking.conviteEnviado?.para_id === oponenteDueloId &&
            matchmaking.conviteEnviado?.revanche === true
          }
          onCancelarConvite={matchmaking.cancelarConviteEnviado}
          conviteRecusado={matchmaking.conviteRecusado}
          conviteRecusadoNome={matchmaking.conviteRecusadoNome}
        />
      </div>
    );
  }

  if (fase === "fim" && saveWarning) {
    return (
      <div className="space-y-4 py-8 text-center">
        <ArenaBackLink />
        <p className="text-sm text-yellow-400">{saveWarning}</p>
        {erro ? <p className="text-sm text-red-400">{erro}</p> : null}
        <Button
          type="button"
          onClick={() => {
            setErro("");
            setSaveWarning("");
            void proximaDuelo();
          }}
          disabled={loading}
        >
          {loading ? "Tentando…" : "Tentar finalizar de novo"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => void sairDoDuelo()}>
          Sair do duelo
        </Button>
      </div>
    );
  }

  if (fase === "jogando") {
    const qComp = questoesComp[index];
    const total = questoesComp.length;
    const progress = ((index + 1) / total) * 100;

    if (qComp) {
      const previewPontos = calcDueloPontos(qComp.dificuldade, true, {
        tempoMaxSeg:
          qComp.tempo_max_seg ??
          arenaTempoMaxSeg(
            qComp.dificuldade,
            qComp.tipo,
            qComp.enunciado,
            Boolean(qComp.imagem_url)
          ),
      });

      return (
        <ArenaFocusShell active>
          <div className="space-y-6">
            <ArenaBackLink
              label="Sair do duelo"
              onLeave={sairDoDuelo}
              leaving={saindo}
              confirmLeave
              confirmMessage="Sair do duelo agora? Você perderá o progresso desta partida."
            />
            {erro && <p className="text-sm text-red-400 text-center">{erro}</p>}
          <p className="text-center text-sm text-muted">
            Duelo vs{" "}
            <span className="font-semibold text-foreground">{oponenteDueloNome}</span>
          </p>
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
            resetKey={index}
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
                onSelectAlternativa={selecionarDuelo}
                onStructuredAnswer={responderEstruturadoDuelo}
                showResult={showResult}
                resultCorrect={showResult ? feedbackCorreta : undefined}
                disabled={loading}
              />
            </motion.div>
          </AnimatePresence>

          {!showResult && (
            <p className="text-center text-xs text-muted">
              Até {previewPontos} pts se acertar rápido
              <span className="block text-[10px] text-muted/80">
                Base da questão + bônus por tempo
              </span>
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
                    {feedbackCorreta ? (
                      <span className="block text-[10px] font-medium text-muted">
                        Inclui bônus por velocidade
                      </span>
                    ) : null}
                  </p>
                )}
                <Button
                  fullWidth
                  size="lg"
                  variant="duolingo"
                  onClick={proximaDuelo}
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
          <Swords className="text-fuchsia-400" size={22} /> Duelo
        </h1>
        <p className="text-sm text-muted mt-1">
          Desafie amigos em tempo real — convites expiram em 30 segundos.
        </p>
      </div>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <SalaCustomPanel
        loading={salaCustom.loading}
        erro={salaCustom.erro}
        onCriar={async (formato, trilha, senha, dificuldade) => {
          const payload = await salaCustom.criar(
            formato,
            trilha,
            senha,
            dificuldade
          );
          if (payload) setFase("sala_lobby");
        }}
        onEntrar={async (codigo, senha) => {
          const payload = await salaCustom.entrar(codigo, senha);
          if (payload) setFase("sala_lobby");
        }}
      />

      <ArenaSocialArea matchmaking={matchmaking} />

      {loading && (
        <p className="text-center text-muted">Preparando duelo...</p>
      )}
    </div>
  );
}
