"use client";

import { useTrilhasArena } from "@/hooks/useTrilhasArena";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, Trophy, Minus, RotateCcw } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { feedbackSpring } from "@/lib/motion/presets";
import {
  AVISO_CONCURSO_SEM_BASICO,
  concursoSemBasico,
  DUELO_NIVEIS,
  type DueloNivelFiltro,
  type TrilhaDueloOption,
} from "@/types/arena-duelo";
import { textoResultadoAposta } from "@/lib/gamification/duelo-aposta";
import type { DueloResultData, TrilhaDueloSlug } from "@/types/arena-duelo";
import {
  ArenaRoundReview,
  type ArenaReviewItem,
} from "@/components/arena/ArenaRoundReview";

interface ArenaDueloResultProps {
  result: DueloResultData;
  onContinue: () => void;
  onRevanche?: (
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro
  ) => void;
  review?: ArenaReviewItem[];
  conviteEnviado?: boolean;
  onCancelarConvite?: () => void | Promise<void>;
  conviteRecusado?: boolean;
  conviteRecusadoNome?: string | null;
}

export function ArenaDueloResult({
  result,
  onContinue,
  onRevanche,
  review = [],
  conviteEnviado,
  onCancelarConvite,
  conviteRecusado,
  conviteRecusadoNome,
}: ArenaDueloResultProps) {
  const [passo, setPasso] = useState<"idle" | "assunto" | "nivel">("idle");
  const [avisoBasico, setAvisoBasico] = useState(false);
  const [trilhaSel, setTrilhaSel] = useState<TrilhaDueloOption | null>(null);
  const { trilhas } = useTrilhasArena();
  const podeRevanche = Boolean(onRevanche && result.oponente_id);
  const aposta = textoResultadoAposta({
    apostaPa: result.aposta_pa ?? 0,
    apostaDelta: result.aposta_delta ?? 0,
    empate: result.empate,
    cancelado: result.cancelado,
  });
  const apostaTomClass =
    aposta.tom === "ganho"
      ? "text-base font-bold text-[#58cc02]"
      : aposta.tom === "perda"
        ? "text-base font-bold text-red-400"
        : "text-xs text-muted";

  const titulo = result.sou_vencedor
    ? "Você venceu!"
    : result.oponente_abandonou || result.cancelado
      ? "Oponente saiu"
      : result.empate
        ? "Empate!"
        : "Duelo encerrado";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={feedbackSpring}
      className="space-y-6 py-4"
    >
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={feedbackSpring}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent/20"
        >
          {result.empate ? (
            <Minus className="text-muted" size={40} />
          ) : result.sou_vencedor ? (
            <Trophy className="text-yellow-400" size={40} />
          ) : (
            <Swords className="text-muted" size={40} />
          )}
        </motion.div>
        <h2 className="text-2xl font-bold">{titulo}</h2>
        {result.oponente_nome && (
          <p className="text-sm text-muted">vs {result.oponente_nome}</p>
        )}
        {result.oponente_abandonou && result.sou_vencedor ? (
          <p className="text-sm text-muted">O outro jogador saiu do duelo.</p>
        ) : null}
      </div>

      <Card className="grid grid-cols-2 gap-4 text-center py-6">
        <div>
          <p className="text-xs text-muted mb-1">Você</p>
          <p className="text-2xl font-black text-accent tabular-nums">
            {result.meus_pontos}
          </p>
          <p className="text-xs text-muted">
            {result.acertos}/{result.total} acertos
          </p>
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Oponente</p>
          <p className="text-2xl font-black tabular-nums">{result.oponente_pontos}</p>
        </div>
      </Card>

      <p className={`text-center ${apostaTomClass}`}>{aposta.texto}</p>

      {conviteEnviado && (
        <Card className="space-y-3 border-accent/30 bg-accent/5 py-3 text-center">
          <p className="text-sm font-medium text-accent">
            Revanche enviada
            {result.oponente_nome ? ` para ${result.oponente_nome}` : ""}!
          </p>
          <p className="text-xs text-muted">
            Aguardando o oponente aceitar (30s)…
          </p>
          {onCancelarConvite && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void onCancelarConvite()}
            >
              Cancelar envio
            </Button>
          )}
        </Card>
      )}

      {conviteRecusado && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          className="mx-auto flex max-w-sm items-center justify-center gap-2 rounded-xl border border-red-500/50 bg-red-600 px-4 py-3 shadow-lg shadow-red-900/30"
        >
          <span className="text-center text-sm font-bold text-white">
            {conviteRecusadoNome
              ? `${conviteRecusadoNome} recusou a revanche`
              : "Revanche recusada"}
          </span>
        </motion.div>
      )}

      <AnimatePresence>
        {passo !== "idle" && podeRevanche && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="space-y-2 p-3">
              <p className="px-1 text-xs font-medium text-muted">
                {passo === "assunto"
                  ? "Escolha o módulo da revanche"
                  : `Nível · ${trilhaSel?.nome ?? ""}`}
              </p>
              {passo === "assunto" ? (
                <div className="grid max-h-52 grid-cols-1 gap-1 overflow-y-auto">
                  {trilhas.map((t) => (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => {
                        setTrilhaSel(t);
                        setPasso("nivel");
                      }}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-accent/10"
                    >
                      <span>{t.icone}</span>
                      <span className="font-medium">{t.nome}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setPasso("assunto")}
                    className="px-1 text-left text-xs font-medium text-accent"
                  >
                    ← Trocar módulo
                  </button>
                  {DUELO_NIVEIS.map((n) => (
                    <button
                      key={n.key}
                      type="button"
                      onClick={() => {
                        if (!trilhaSel) return;
                        if (n.key === "basico" && concursoSemBasico(trilhaSel.slug)) return setAvisoBasico(true);
                        setAvisoBasico(false);
                        onRevanche?.(trilhaSel.slug, trilhaSel.nome, n.key);
                        setPasso("idle");
                        setTrilhaSel(null);
                      }}
                      className={`flex flex-col items-start rounded-lg px-3 py-2.5 text-left hover:bg-accent/10 ${
                        n.key === "basico" && concursoSemBasico(trilhaSel?.slug) ? "opacity-40" : ""
                      }`}
                    >
                      <span className="text-sm font-medium">{n.label}</span>
                      <span className="text-xs text-muted">{n.desc}</span>
                    </button>
                  ))}
                  {avisoBasico && <p className="px-3 text-xs text-amber-300">{AVISO_CONCURSO_SEM_BASICO}</p>}
                </div>
              )}
              <Button
                fullWidth
                size="sm"
                variant="ghost"
                onClick={() => {
                  setPasso("idle");
                  setTrilhaSel(null);
                }}
              >
                Cancelar
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {review.length > 0 && <ArenaRoundReview items={review} />}

      <div className="flex flex-col gap-3">
        {podeRevanche && passo === "idle" && (
          <Button
            fullWidth
            size="lg"
            variant="duolingo"
            disabled={conviteEnviado}
            onClick={() => setPasso("assunto")}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <RotateCcw size={18} />
              {conviteEnviado ? "Aguardando…" : "Revanche"}
            </span>
          </Button>
        )}
        <Button
          fullWidth
          size="lg"
          variant={podeRevanche ? "outline" : "duolingo"}
          onClick={onContinue}
        >
          Voltar à Arena
        </Button>
      </div>
    </motion.div>
  );
}
