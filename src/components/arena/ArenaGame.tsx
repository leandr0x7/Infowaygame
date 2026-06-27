"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, Flame, Gauge, Trophy, Zap, UserPlus, Play } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { calcArenaPontos } from "@/lib/gamification/arena-scoring";
import { useArenaRanking } from "@/hooks/useArenaRanking";
import { dueloOponente, useArenaMatchmaking } from "@/hooks/useArenaMatchmaking";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { QuestionCard } from "@/components/quiz/QuestionCard";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { ArenaTreinoResult } from "@/components/arena/ArenaTreinoResult";
import { ArenaTimer } from "@/components/arena/ArenaTimer";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import Link from "next/link";
import Image from "next/image";
import {
  ArenaCompetitiveResult,
  type ArenaCompetitiveResultData,
} from "@/components/arena/ArenaCompetitiveResult";
import { ArenaDueloResult } from "@/components/arena/ArenaDueloResult";
import { ArenaDueloWaiting } from "@/components/arena/ArenaDueloWaiting";
import { useDueloWait } from "@/hooks/useDueloWait";
import { ArenaSocialArea } from "@/components/arena/social/ArenaSocialArea";
import { ConviteDueloModal } from "@/components/arena/social/ConviteDueloModal";
import type {
  ArenaQuestao,
  Dificuldade,
  Questao,
} from "@/types/database";
import type { DueloAceitoPayload, DueloResultData } from "@/types/arena-duelo";

type ModoArena = "competicao" | "treino" | "duelo";
type Fase = "menu" | "jogando" | "fim";

interface QuestaoCompetitiva {
  ordem: number;
  id: string;
  enunciado: string;
  tipo: Questao["tipo"];
  explicacao: string | null;
  ilustracao: string | null;
  dificuldade: Dificuldade;
  tempo_max_seg: number;
  alternativas: { id: string; texto: string; ordem: number }[];
}

const NIVEIS: {
  key: Dificuldade | "misto";
  label: string;
  desc: string;
  icon: typeof Gauge;
  cor: string;
}[] = [
  { key: "basico", label: "Básico", desc: "Aquecimento", icon: Gauge, cor: "text-green-400" },
  { key: "intermediario", label: "Intermediário", desc: "Esquenta", icon: Flame, cor: "text-yellow-400" },
  { key: "avancado", label: "Avançado", desc: "Desafio", icon: Swords, cor: "text-red-400" },
  { key: "misto", label: "Misto", desc: "Tudo junto", icon: Trophy, cor: "text-accent" },
];

const TOTAL_QUESTOES_TREINO = 8;

export function ArenaGame() {
  const supabase = createClient();
  const router = useRouter();
  const { data: ranking, loading: rankingLoading, refresh: refreshRanking } =
    useArenaRanking();

  const acertosRef = useRef(0);
  const questaoInicioRef = useRef(0);
  const timerKeyRef = useRef(0);

  const [modo, setModo] = useState<ModoArena>("competicao");
  const [fase, setFase] = useState<Fase>("menu");
  const [questoesTreino, setQuestoesTreino] = useState<ArenaQuestao[]>([]);
  const [questoesComp, setQuestoesComp] = useState<QuestaoCompetitiva[]>([]);
  const [partidaId, setPartidaId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [acertos, setAcertos] = useState(0);
  const [pontosRodada, setPontosRodada] = useState(0);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultadoTreino, setResultadoTreino] = useState<{
    acertos: number;
    total: number;
  } | null>(null);
  const [resultadoComp, setResultadoComp] =
    useState<ArenaCompetitiveResultData | null>(null);
  const [resultadoDuelo, setResultadoDuelo] = useState<DueloResultData | null>(null);
  const [aguardandoOponente, setAguardandoOponente] = useState(false);
  const [dueloWaitStats, setDueloWaitStats] = useState({
    meusPontos: 0,
    acertos: 0,
    total: 0,
  });
  const [salaDueloId, setSalaDueloId] = useState<string | null>(null);
  const [oponenteDueloNome, setOponenteDueloNome] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [aceitandoConvite, setAceitandoConvite] = useState(false);
  const [saveWarning, setSaveWarning] = useState("");
  const [feedbackCorreta, setFeedbackCorreta] = useState(false);
  const [feedbackExplicacao, setFeedbackExplicacao] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [ultimosPontos, setUltimosPontos] = useState(0);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const uid = data.user?.id ?? null;
      setUserId(uid);
      if (uid) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("display_name")
          .eq("id", uid)
          .single();
        setUserName(profile?.display_name ?? "Aluno");
      }
    });
  }, [supabase]);

  const resetJogo = useCallback(() => {
    acertosRef.current = 0;
    setIndex(0);
    setAcertos(0);
    setPontosRodada(0);
    setSelectedId(null);
    setShowResult(false);
    setPartidaId(null);
    setQuestoesComp([]);
    setQuestoesTreino([]);
    setSalaDueloId(null);
    setOponenteDueloNome("");
    setAguardandoOponente(false);
    setDueloWaitStats({ meusPontos: 0, acertos: 0, total: 0 });
    setFeedbackCorreta(false);
    setFeedbackExplicacao(null);
    setTimerRunning(false);
    setUltimosPontos(0);
  }, []);

  async function iniciarTreino(nivel: Dificuldade | "misto") {
    setErro("");
    setSaveWarning("");
    setLoading(true);
    const { data, error } = await supabase.rpc("arena_questoes", {
      p_dificuldade: nivel === "misto" ? null : nivel,
      p_limit: TOTAL_QUESTOES_TREINO,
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

  async function iniciarCompeticao() {
    setErro("");
    setSaveWarning("");
    setLoading(true);
    const { data, error } = await supabase.rpc("iniciar_arena_competitiva");
    setLoading(false);

    if (error) {
      const raw = error.message ?? "";
      let msg = "Não foi possível iniciar a competição. Tente novamente.";
      if (raw.includes("Limite diário")) {
        msg = "Você já jogou 5 rodadas hoje. Volte amanhã!";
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
    };
    if (!payload?.questoes?.length) {
      setErro("Não há perguntas suficientes para competir.");
      return;
    }

    resetJogo();
    setPartidaId(payload.partida_id);
    setQuestoesComp(payload.questoes);
    timerKeyRef.current += 1;
    questaoInicioRef.current = Date.now();
    setTimerRunning(true);
    setFase("jogando");
  }

  const iniciarDuelo = useCallback(
    async (sala: DueloAceitoPayload) => {
      setErro("");
      setSaveWarning("");
      setLoading(true);

      const oponente = userId ? dueloOponente(sala, userId) : { id: "", nome: "Oponente" };
      setOponenteDueloNome(oponente.nome);

      const { data, error } = await supabase.rpc("obter_duelo", {
        p_sala_id: sala.sala_id,
      });
      setLoading(false);

      if (error || !data) {
        setErro("Não foi possível carregar o duelo.");
        return;
      }

      const payload = data as {
        questoes: QuestaoCompetitiva[];
      };

      if (!payload.questoes?.length) {
        setErro("Não há perguntas para este duelo.");
        return;
      }

      resetJogo();
      setModo("duelo");
      setSalaDueloId(sala.sala_id);
      setQuestoesComp(payload.questoes);
      timerKeyRef.current += 1;
      questaoInicioRef.current = Date.now();
      setTimerRunning(true);
      setFase("jogando");
    },
    [supabase, userId, resetJogo]
  );

  const matchmaking = useArenaMatchmaking(userId, userName, iniciarDuelo);

  useDueloWait(
    salaDueloId,
    oponenteDueloNome,
    aguardandoOponente,
    (result) => {
      setAguardandoOponente(false);
      setResultadoDuelo(result);
    }
  );

  async function handleAceitarConvite() {
    setAceitandoConvite(true);
    await matchmaking.aceitarConvite();
    setAceitandoConvite(false);
  }

  async function selecionarTreino(altId: string) {
    if (showResult) return;
    const q = questoesTreino[index];
    const alt = q?.alternativas?.find((a) => a.id === altId);
    setSelectedId(altId);
    setShowResult(true);
    if (alt?.correta) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
    }
  }

  async function selecionarCompeticao(altId: string) {
    if (showResult || !partidaId) return;
    setTimerRunning(false);

    const q = questoesComp[index];
    const tempoMs = Date.now() - questaoInicioRef.current;

    setSelectedId(altId);
    setLoading(true);

    const { data, error } = await supabase.rpc("responder_arena_competitiva", {
      p_partida_id: partidaId,
      p_ordem: q.ordem,
      p_alternativa_id: altId,
      p_tempo_ms: tempoMs,
    });
    setLoading(false);

    if (error) {
      setErro("Erro ao registrar resposta. Tente novamente.");
      setTimerRunning(true);
      return;
    }

    const res = data as {
      correta: boolean;
      pontos: number;
      explicacao: string | null;
    };

    setFeedbackCorreta(res.correta);
    setFeedbackExplicacao(res.explicacao);
    setUltimosPontos(res.pontos);
    if (res.correta) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
      setPontosRodada((p) => p + res.pontos);
    }
    setShowResult(true);
  }

  async function selecionarDuelo(altId: string) {
    if (showResult || !salaDueloId) return;
    setTimerRunning(false);

    const q = questoesComp[index];
    const tempoMs = Date.now() - questaoInicioRef.current;

    setSelectedId(altId);
    setLoading(true);

    const { data, error } = await supabase.rpc("responder_duelo", {
      p_sala_id: salaDueloId,
      p_ordem: q.ordem,
      p_alternativa_id: altId,
      p_tempo_ms: tempoMs,
    });
    setLoading(false);

    if (error) {
      setErro("Erro ao registrar resposta. Tente novamente.");
      setTimerRunning(true);
      return;
    }

    const res = data as {
      correta: boolean;
      pontos: number;
      explicacao: string | null;
    };

    setFeedbackCorreta(res.correta);
    setFeedbackExplicacao(res.explicacao);
    setUltimosPontos(res.pontos);
    if (res.correta) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
      setPontosRodada((p) => p + res.pontos);
    }
    setShowResult(true);
  }

  function proximaTreino() {
    if (index < questoesTreino.length - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowResult(false);
      return;
    }

    setResultadoTreino({
      acertos: acertosRef.current,
      total: questoesTreino.length,
    });
    setFase("fim");
  }

  async function proximaCompeticao() {
    const total = questoesComp.length;
    if (index < total - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowResult(false);
      timerKeyRef.current += 1;
      questaoInicioRef.current = Date.now();
      setTimerRunning(true);
      return;
    }

    if (!partidaId) return;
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
  }

  async function proximaDuelo() {
    const total = questoesComp.length;
    if (index < total - 1) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setShowResult(false);
      timerKeyRef.current += 1;
      questaoInicioRef.current = Date.now();
      setTimerRunning(true);
      return;
    }

    if (!salaDueloId) return;
    setFase("fim");
    setLoading(true);

    const { data, error } = await supabase.rpc("finalizar_duelo", {
      p_sala_id: salaDueloId,
    });
    setLoading(false);

    if (!error && data) {
      const res = data as DueloResultData & { aguardando?: boolean };
      if (res.aguardando) {
        setAguardandoOponente(true);
        setDueloWaitStats({
          meusPontos: res.meus_pontos ?? pontosRodada,
          acertos: res.acertos ?? acertosRef.current,
          total: res.total ?? total,
        });
        return;
      }
      setResultadoDuelo({ ...res, oponente_nome: oponenteDueloNome });
    } else {
      setSaveWarning("Não foi possível salvar o resultado do duelo.");
      setResultadoDuelo({
        vencedor_id: null,
        empate: pontosRodada === 0,
        meus_pontos: pontosRodada,
        oponente_pontos: 0,
        acertos: acertosRef.current,
        total,
        sou_vencedor: false,
        oponente_nome: oponenteDueloNome,
      });
    }
  }

  function handleTimerExpire() {
    if (showResult || (modo !== "competicao" && modo !== "duelo")) return;
    const q = questoesComp[index];
    if (!q?.alternativas?.length) return;
    if (modo === "duelo") {
      selecionarDuelo(q.alternativas[0].id);
    } else {
      selecionarCompeticao(q.alternativas[0].id);
    }
  }

  function voltarMenu() {
    setFase("menu");
    setResultadoTreino(null);
    setResultadoComp(null);
    setResultadoDuelo(null);
    setSaveWarning("");
    resetJogo();
    refreshRanking();
    router.refresh();
  }

  if (fase === "fim" && modo === "duelo" && aguardandoOponente) {
    return (
      <ArenaDueloWaiting
        oponenteNome={oponenteDueloNome}
        meusPontos={dueloWaitStats.meusPontos}
        acertos={dueloWaitStats.acertos}
        total={dueloWaitStats.total}
      />
    );
  }

  if (fase === "fim" && modo === "duelo" && resultadoDuelo) {
    return (
      <div className="space-y-3">
        {saveWarning && (
          <p className="text-center text-xs text-yellow-400">{saveWarning}</p>
        )}
        <ArenaDueloResult result={resultadoDuelo} onContinue={voltarMenu} />
      </div>
    );
  }

  if (fase === "fim" && modo === "treino" && resultadoTreino) {
    return (
      <div className="space-y-3">
        {saveWarning && (
          <p className="text-center text-xs text-yellow-400">{saveWarning}</p>
        )}
        <ArenaTreinoResult
          acertos={resultadoTreino.acertos}
          total={resultadoTreino.total}
          onContinue={voltarMenu}
        />
      </div>
    );
  }

  if (fase === "fim" && modo === "competicao" && resultadoComp) {
    return (
      <div className="space-y-3">
        {saveWarning && (
          <p className="text-center text-xs text-yellow-400">{saveWarning}</p>
        )}
        <ArenaCompetitiveResult
          result={resultadoComp}
          isTop3Global={(ranking?.posicao ?? 99) <= 3}
          onContinue={voltarMenu}
        />
      </div>
    );
  }

  if (fase === "jogando") {
    const isComp = modo === "competicao";
    const isDuelo = modo === "duelo";
    const qTreino = questoesTreino[index];
    const qComp = questoesComp[index];
    const total = isComp || isDuelo ? questoesComp.length : questoesTreino.length;
    const progress = ((index + 1) / total) * 100;

  if ((isComp || isDuelo) && qComp) {
      const previewPontos = calcArenaPontos(
        qComp.dificuldade,
        Date.now() - questaoInicioRef.current,
        true
      );

      return (
        <div className="space-y-6">
          {isDuelo && (
            <p className="text-center text-sm text-muted">
              Duelo vs <span className="font-semibold text-foreground">{oponenteDueloNome}</span>
            </p>
          )}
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
            maxSeg={qComp.tempo_max_seg}
            running={timerRunning && !showResult}
            onExpire={handleTimerExpire}
            resetKey={timerKeyRef.current}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <QuestionCard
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
                onSelect={isDuelo ? selecionarDuelo : selecionarCompeticao}
                showResult={showResult}
                resultCorrect={showResult ? feedbackCorreta : undefined}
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
                {ultimosPontos > 0 && (
                  <p className="text-center text-accent font-bold">
                    +{ultimosPontos} pontos
                  </p>
                )}
                <Button
                  fullWidth
                  size="lg"
                  variant="duolingo"
                  onClick={isDuelo ? proximaDuelo : proximaCompeticao}
                  disabled={loading}
                >
                  {index === total - 1 ? "Ver resultado" : "Próxima"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    const selectedAlt = qTreino?.alternativas?.find((a) => a.id === selectedId);
    const isCorrect = selectedAlt?.correta ?? false;

    return (
      <div className="space-y-6">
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
              <QuestionCard
                questao={{ ...qTreino, quiz_id: "", ordem: index } as unknown as Questao}
                selectedId={selectedId}
                onSelect={selecionarTreino}
                showResult={showResult}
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
              <FeedbackCard isCorrect={isCorrect} explicacao={qTreino.explicacao} />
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
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Swords className="text-accent" size={22} /> Arena
        </h1>
        <p className="text-sm text-muted mt-1">
          Competição mensal, treino livre ou duelo contra amigos.
        </p>
      </div>

      <div className="flex gap-1 rounded-xl bg-surface-elevated border border-surface-border p-1">
        {(
          [
            { key: "competicao" as const, label: "Competição", icon: Trophy },
            { key: "treino" as const, label: "Treino", icon: Zap },
            { key: "duelo" as const, label: "Duelo", icon: UserPlus },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = modo === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setModo(t.key)}
              className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
                active ? "bg-accent text-white" : "text-muted hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              {t.label}
            </button>
          );
        })}
      </div>

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      {modo === "duelo" ? (
        <ArenaSocialArea matchmaking={matchmaking} />
      ) : modo === "competicao" ? (
        <>
          <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />

          <div className="rounded-2xl border-2 border-[#46a302]/40 bg-gradient-to-br from-[#58cc02]/15 via-accent/10 to-surface-elevated p-5 space-y-4 shadow-lg shadow-[#58cc02]/10">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-yellow-400/20 ring-2 ring-yellow-400/40">
                <Trophy className="text-yellow-400" size={32} />
              </div>
              <h2 className="font-bold text-lg">Rodada competitiva</h2>
              <p className="text-xs text-muted px-2">
                8 questões mistas · cronometradas · pontos por velocidade e
                precisão · máx. 5 rodadas/dia
              </p>
            </div>

            <Button
              type="button"
              variant="duolingo"
              size="lg"
              fullWidth
              disabled={loading}
              onClick={iniciarCompeticao}
              className="gap-2 text-base normal-case tracking-normal"
            >
              <Play size={22} fill="currentColor" className="shrink-0" />
              {loading ? "Preparando rodada…" : "Iniciar rodada"}
            </Button>
            {!loading && (
              <p className="text-center text-xs font-medium text-[#58cc02]">
                Toque no botão verde para começar
              </p>
            )}
          </div>

          <Link href="/ranking">
            <Card className="p-3 hover:border-accent/40 transition-colors">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Ranking da temporada
                </p>
                <span className="text-xs text-accent font-semibold">
                  Ver completo →
                </span>
              </div>
              {rankingLoading ? (
                <p className="text-center text-muted py-3 text-sm">
                  Carregando...
                </p>
              ) : (ranking?.leaderboard?.length ?? 0) === 0 ? (
                <p className="text-center text-sm text-muted py-3">
                  Seja o primeiro a pontuar nesta temporada!
                </p>
              ) : (
                <ul className="space-y-2">
                  {(ranking?.leaderboard ?? []).slice(0, 5).map((e) => {
                    const initial = (e.display_name || e.username)
                      .charAt(0)
                      .toUpperCase();
                    return (
                      <li
                        key={e.profile_id}
                        className={`flex items-center gap-2 text-sm ${
                          e.eu ? "text-accent" : ""
                        }`}
                      >
                        <span className="w-6 text-center font-bold text-muted text-xs">
                          #{e.posicao}
                        </span>
                        {e.avatar_url ? (
                          <div className="relative h-6 w-6 shrink-0 rounded-full overflow-hidden">
                            <Image
                              src={e.avatar_url}
                              alt=""
                              fill
                              className="object-cover"
                              unoptimized={e.avatar_url.includes("dicebear.com")}
                            />
                          </div>
                        ) : (
                          <div className="h-6 w-6 shrink-0 rounded-full bg-accent/30 flex items-center justify-center text-[10px] font-bold">
                            {initial}
                          </div>
                        )}
                        <span className="flex-1 truncate font-medium">
                          {e.display_name || e.username}
                        </span>
                        <span className="font-bold tabular-nums">
                          {e.pontos_temporada} PA
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </Link>

          <Card className="bg-surface-elevated">
            <p className="text-xs text-muted">
              <span className="font-semibold text-foreground">Pontuação:</span>{" "}
              base por dificuldade + bônus por segundos restantes. Erro = 0 pts.
              Só a melhor rodada do dia conta no ranking mensal.
            </p>
          </Card>
        </>
      ) : (
        <>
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
              <span className="text-foreground font-semibold">sem XP</span> e sem
              pontos de ranking. Ideal para aquecer antes da competição.
            </p>
          </Card>
        </>
      )}

      {loading && (
        <p className="text-center text-muted">Preparando rodada...</p>
      )}

      <ConviteDueloModal
        convite={fase === "menu" ? matchmaking.conviteAtivo : null}
        onAceitar={handleAceitarConvite}
        onRecusar={matchmaking.recusarConvite}
        loading={aceitandoConvite}
      />
    </div>
  );
}
