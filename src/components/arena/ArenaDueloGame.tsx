"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFocoProxima } from "@/hooks/useFocoProxima";
import { BARRA_ACAO_FOCO, BARRA_FEEDBACK, FOCO_BOTAO } from "@/lib/ui/barra-acao";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { calcDueloPontos, arenaTempoMaxSeg, safeArenaTempoMax } from "@/lib/gamification/arena-scoring";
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
import { ArenaDueloReconnect } from "@/components/arena/ArenaDueloReconnect";
import { ArenaDueloCountdown } from "@/components/arena/ArenaDueloCountdown";
import { ArenaSocialArea } from "@/components/arena/social/ArenaSocialArea";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { ArenaFocusShell } from "@/components/arena/ArenaFocusShell";
import { useArenaFocusSession } from "@/contexts/ArenaFocusContext";
import { SalaCustomPanel } from "@/components/arena/sala-custom/SalaCustomPanel";
import { CodigoSalaInput, VoltarCampeonato } from "@/components/arena/social/CodigoSalaInput";
import { ArteDuelo, ModoHero } from "@/components/arena/ArenaArte";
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

type DueloRetomada = {
  sala_id: string;
  questoes?: QuestaoCompetitiva[];
  proxima_ordem?: number;
  decorrido_ms?: number;
  pontos_rodada?: number;
  acertos?: number;
  oponente_id?: string;
  oponente_nome?: string;
  countdown?: boolean;
  eu_pronto?: boolean;
  oponente_pronto?: boolean;
};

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
  const faseRef = useRef<FaseDueloUi>("menu");
  const showResultRef = useRef(false);
  const loadingRef = useRef(false);

  const [fase, setFase] = useState<FaseDueloUi>("menu");
  const [questoesComp, setQuestoesComp] = useState<QuestaoCompetitiva[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const proximaRef = useRef<HTMLButtonElement>(null);
  useFocoProxima(proximaRef, showResult);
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
  const [esperandoReconnect, setEsperandoReconnect] = useState(false);
  const [oponentePausado, setOponentePausado] = useState(false);
  const [timerElapsedMs, setTimerElapsedMs] = useState(0);

  const salaDueloIdRef = useRef<string | null>(null);
  const pausedByHideRef = useRef(false);
  const autoResumeRef = useRef(false);
  const accessTokenRef = useRef<string | null>(null);
  const saindoRef = useRef(false);
  const esperandoReconnectRef = useRef(false);
  const encerrandoRef = useRef(false);

  const focusActive = fase === "countdown" || fase === "jogando";

  useEffect(() => {
    faseRef.current = fase;
  }, [fase]);

  useEffect(() => {
    showResultRef.current = showResult;
  }, [showResult]);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    salaDueloIdRef.current = salaDueloId;
  }, [salaDueloId]);

  useEffect(() => {
    saindoRef.current = saindo;
  }, [saindo]);

  useEffect(() => {
    esperandoReconnectRef.current = esperandoReconnect;
  }, [esperandoReconnect]);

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
    void supabase.auth.getSession().then(({ data }) => {
      accessTokenRef.current = data.session?.access_token ?? null;
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      accessTokenRef.current = session?.access_token ?? null;
    });
    return () => subscription.unsubscribe();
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
    setEsperandoReconnect(false);
    setOponentePausado(false);
    setTimerElapsedMs(0);
    encerrandoRef.current = false;
  }, []);

  const aplicarRetomada = useCallback((payload: DueloRetomada) => {
    const questoes = payload.questoes ?? [];
    const ordem = Math.max(1, payload.proxima_ordem ?? 1);
    const idx = Math.min(Math.max(0, ordem - 1), Math.max(0, questoes.length - 1));
    acertosRef.current = payload.acertos ?? 0;
    historicoRef.current = [];
    setHistoricoRodada([]);
    setSalaDueloId(payload.sala_id);
    setOponenteDueloId(payload.oponente_id ?? null);
    setOponenteDueloNome(payload.oponente_nome || "Oponente");
    setQuestoesComp(questoes);
    setIndex(idx);
    setPontosRodada(payload.pontos_rodada ?? 0);
    setTimerElapsedMs(payload.decorrido_ms ?? 0);
    setSelectedId(null);
    setShowResult(false);
    setFeedbackCorreta(false);
    setFeedbackExplicacao(null);
    setTimerRunning(false);
    setEsperandoReconnect(false);
    setOponentePausado(false);

    if (payload.eu_pronto || ordem > 8 || !payload.countdown) {
      setDueloWaitStats({
        meusPontos: payload.pontos_rodada ?? 0,
        acertos: payload.acertos ?? 0,
        total: questoes.length || 8,
      });
      setAguardandoOponente(true);
      setFase("fim");
      return;
    }
    setFase("countdown");
  }, []);

  const { matchmaking, registerDueloHandler, consumePendingDuelo } =
    useArenaMatchmakingContext();

  const handleCountdownComplete = useCallback(() => {
    questaoInicioRef.current = Date.now() - timerElapsedMs;
    setTimerRunning(!esperandoReconnectRef.current);
    setFase("jogando");
  }, [timerElapsedMs]);

  const pausarDueloAcidental = useCallback(() => {
    const id = salaDueloIdRef.current;
    const faseAtual = faseRef.current;
    if (!id || saindoRef.current) return;
    if (faseAtual !== "countdown" && faseAtual !== "jogando" && faseAtual !== "fim") {
      return;
    }

    setTimerRunning(false);
    pausedByHideRef.current = true;

    const token = accessTokenRef.current;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key && token) {
      void fetch(`${url}/rest/v1/rpc/pausar_duelo`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ p_sala_id: id }),
        keepalive: true,
      });
      return;
    }
    void supabase.rpc("pausar_duelo", { p_sala_id: id });
  }, [supabase]);

  const retomarDueloPendente = useCallback(
    async (salaId?: string) => {
      const id = salaId ?? salaDueloIdRef.current;
      if (!id || saindoRef.current) return false;

      const { data, error } = await supabase.rpc("retomar_duelo", {
        p_sala_id: id,
      });
      const payload = data as DueloRetomada | null;
      if (error || !payload?.sala_id) {
        return false;
      }
      aplicarRetomada(payload);
      pausedByHideRef.current = false;
      return true;
    },
    [aplicarRetomada, supabase]
  );

  const aplicarEncerramento = useCallback(async () => {
    const id = salaDueloIdRef.current;
    if (!id || encerrandoRef.current || saindoRef.current) return;
    encerrandoRef.current = true;
    const { data, error } = await supabase.rpc("finalizar_duelo", {
      p_sala_id: id,
    });
    const res = data as (DueloResultData & { aguardando?: boolean }) | null;
    if (error || !res || res.aguardando) {
      encerrandoRef.current = false;
      return;
    }
    setEsperandoReconnect(false);
    setAguardandoOponente(false);
    setTimerRunning(false);
    setErro("");
    setHistoricoRodada([...historicoRef.current]);
    setFase("fim");
    setResultadoDuelo({
      ...res,
      oponente_nome: oponenteDueloNome,
      oponente_id: oponenteDueloId ?? undefined,
    });
  }, [oponenteDueloId, oponenteDueloNome, supabase]);

  const iniciarDuelo = useCallback(
    async (sala: DueloAceitoPayload) => {
      setErro("");
      setSaveWarning("");
      setLoading(true);
      matchmaking.limparSala();
      matchmaking.limparConvite();
      const ok = await retomarDueloPendente(sala.sala_id);
      setLoading(false);
      if (!ok) {
        setErro("Não foi possível carregar o duelo.");
      }
    },
    [matchmaking, retomarDueloPendente]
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
    aguardandoOponente && !esperandoReconnect,
    (result) => {
      setAguardandoOponente(false);
      setResultadoDuelo({
        ...result,
        oponente_id: oponenteDueloId ?? result.oponente_id,
      });
    }
  );

  useEffect(() => {
    if (!userId || fase !== "menu" || autoResumeRef.current) return;
    autoResumeRef.current = true;
    void (async () => {
      const { data } = await supabase.rpc("obter_duelo_pendente");
      const pendente = data as { sala_id?: string } | null;
      if (!pendente?.sala_id) return;
      setLoading(true);
      const ok = await retomarDueloPendente(pendente.sala_id);
      setLoading(false);
      if (!ok) {
        setErro("Não foi possível retomar o duelo. Tente de novo.");
      }
    })();
  }, [userId, fase, retomarDueloPendente, supabase]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        pausarDueloAcidental();
        return;
      }
      if (document.visibilityState === "visible" && pausedByHideRef.current) {
        void retomarDueloPendente();
      }
    };
    const onPageHide = () => {
      pausarDueloAcidental();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pausarDueloAcidental, retomarDueloPendente]);

  useEffect(() => {
    if (!salaDueloId) return;
    const acompanha =
      fase === "countdown" ||
      fase === "jogando" ||
      (fase === "fim" && aguardandoOponente);
    if (!acompanha) return;

    let cancelled = false;
    const tick = async () => {
      const { data } = await supabase.rpc("obter_duelo_conexao", {
        p_sala_id: salaDueloId,
      });
      if (cancelled || !data) return;
      const c = data as {
        oponente_pausado?: boolean;
        eu_pausado?: boolean;
        status?: string;
        encerrado?: boolean;
        decorrido_ms?: number;
      };
      if (c.encerrado || (c.status && c.status !== "ativo")) {
        void aplicarEncerramento();
        return;
      }
      const opOff = Boolean(c.oponente_pausado);
      setOponentePausado(opOff);
      if (faseRef.current === "fim") return;
      if (opOff || c.eu_pausado) {
        setTimerRunning(false);
        setEsperandoReconnect(true);
        return;
      }
      if (esperandoReconnectRef.current) {
        setTimerElapsedMs(c.decorrido_ms ?? 0);
        setEsperandoReconnect(false);
        setFase("countdown");
      }
    };

    void tick();
    const id = window.setInterval(() => void tick(), 1500);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [salaDueloId, fase, aguardandoOponente, supabase, aplicarEncerramento]);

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

    if (isTimeout) {
      setSelectedId(null);
    } else if (resposta.alternativaId) {
      setSelectedId(resposta.alternativaId);
    }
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
      if (msg.includes("reconectar") || msg.includes("pausado")) {
        setEsperandoReconnect(true);
        setTimerRunning(false);
        return;
      }
      if (
        msg.includes("não está ativo") ||
        msg.includes("nao esta ativo") ||
        msg.includes("encerrado")
      ) {
        void aplicarEncerramento();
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
      encerrado?: boolean;
    };

    if (res.encerrado) {
      void aplicarEncerramento();
      return;
    }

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
        ? `Tempo esgotado — ${res.pontos} pts nesta questão.`
        : res.explicacao
    );
    setUltimosPontos(res.pontos);
    if (!esgotou && res.correta) {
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
        setTimerElapsedMs(0);
        questaoInicioRef.current = Date.now();
        setTimerRunning(!esperandoReconnectRef.current);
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
            confirmMessage="Sair do duelo agora? O outro jogador vence."
          />
          {esperandoReconnect ? (
            <ArenaDueloReconnect oponenteNome={oponenteDueloNome} />
          ) : (
            <ArenaDueloCountdown
              oponenteNome={oponenteDueloNome}
              onComplete={handleCountdownComplete}
            />
          )}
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
        oponenteDesconectado={oponentePausado}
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

    if (qComp && esperandoReconnect) {
      return (
        <ArenaFocusShell active>
          <div className="space-y-4">
            <ArenaBackLink
              label="Sair do duelo"
              onLeave={sairDoDuelo}
              leaving={saindo}
              confirmLeave
              confirmMessage="Sair do duelo agora? O outro jogador vence."
            />
            <ArenaDueloReconnect oponenteNome={oponenteDueloNome} />
          </div>
        </ArenaFocusShell>
      );
    }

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
              confirmMessage="Sair do duelo agora? O outro jogador vence."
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
            running={timerRunning && !showResult && !esperandoReconnect}
            onExpire={handleTimerExpire}
            resetKey={index}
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
                onSelectAlternativa={selecionarDuelo}
                onStructuredAnswer={responderEstruturadoDuelo}
                showResult={showResult}
                resultCorrect={showResult ? feedbackCorreta : undefined}
                disabled={loading}
                largo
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
                className={BARRA_ACAO_FOCO}
              >
                <div className={BARRA_FEEDBACK}>
                  <FeedbackCard
                    isCorrect={feedbackCorreta}
                    explicacao={feedbackExplicacao}
                  />
                </div>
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
                  ref={proximaRef}
                  className={FOCO_BOTAO}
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
    <div className="space-y-5">
      <ArenaBackLink />

      <ModoHero
        arte={<ArteDuelo direita />}
        titulo="Duelo"
        subtitulo="Desafie amigos em tempo real · entre em dinâmicas, campeonatos e salas"
        borda="border-fuchsia-400/60"
        sombra="shadow-[0_10px_26px_-10px_rgba(217,70,239,0.7)]"
      />

      <VoltarCampeonato />

      <div className="rounded-2xl border-2 border-fuchsia-400/40 bg-gradient-to-br from-fuchsia-500/15 via-violet-600/10 to-surface-elevated p-4">
        <CodigoSalaInput
          onEntrarSala={async (codigo, senha) => {
            const payload = await salaCustom.entrar(codigo, senha);
            if (payload) setFase("sala_lobby");
          }}
        />
      </div>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <Link
        href="/pratica/dinamica"
        className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border-2 border-amber-300/60 border-b-[6px] border-b-amber-700 bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 p-4 text-white shadow-[0_10px_26px_-10px_rgba(245,158,11,0.7)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <span className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/20 blur-2xl" aria-hidden />
        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-black/25 text-3xl ring-2 ring-white/30" aria-hidden>
          🏆
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="font-game texto-jogo block text-2xl uppercase italic leading-none">Dinâmica da turma</span>
          <span className="mt-1 block text-xs font-semibold text-white/85">Quiz ao vivo e campeonatos com chave</span>
        </span>
        <span className="botao-jogar relative shrink-0 !px-3 !py-1.5 !text-sm">▶</span>
      </Link>

      <SalaCustomPanel
        loading={salaCustom.loading}
        erro={salaCustom.erro}
        onCriar={async (formato, trilhas, senha, dificuldade, total, tempoSeg) => {
          const payload = await salaCustom.criar(
            formato,
            trilhas,
            senha,
            dificuldade,
            total,
            tempoSeg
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
        <p className="text-center text-muted">
          {autoResumeRef.current ? "Retomando duelo..." : "Preparando duelo..."}
        </p>
      )}
    </div>
  );
}
