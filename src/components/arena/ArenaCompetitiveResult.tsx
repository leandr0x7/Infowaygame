"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Target, Hash } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/rewards/Confetti";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { PatenteBadge } from "@/components/gamification/PatenteBadge";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { getPatente } from "@/lib/gamification/patentes";
import { useSounds } from "@/contexts/SoundsContext";
import {
  ArenaRoundReview,
  type ArenaReviewItem,
} from "@/components/arena/ArenaRoundReview";

export interface ArenaCompetitiveResultData {
  pontos_rodada: number;
  pontos_questoes?: number;
  bonus_gabarito?: number;
  acertos: number;
  total: number;
  pontos_temporada: number;
  posicao_cohort?: number;
  contou_ranking?: boolean;
  abandonou?: boolean;
  penalidade_abandono?: number;
}

interface ArenaCompetitiveResultProps {
  result: ArenaCompetitiveResultData;
  isTop3Global?: boolean;
  review?: ArenaReviewItem[];
  semLimiteDiario?: boolean;
  onContinue: () => void;
}

export function ArenaCompetitiveResult({
  result,
  isTop3Global = false,
  review = [],
  semLimiteDiario = false,
  onContinue,
}: ArenaCompetitiveResultProps) {
  const { playComplete, playStreak } = useSounds();
  const percent =
    result.total > 0
      ? Math.round((result.acertos / result.total) * 100)
      : 0;

  const patente = getPatente(result.pontos_temporada, isTop3Global);
  const abandoned = Boolean(result.abandonou);
  const pontosNegativos = result.pontos_rodada < 0;

  useEffect(() => {
    if (abandoned) return;
    playComplete(percent === 100);
    if (isTop3Global || percent === 100) {
      playStreak();
    }
  }, [playComplete, playStreak, percent, isTop3Global, abandoned]);

  return (
    <div className="relative flex flex-col items-center gap-6 py-8 text-center">
      {!abandoned && percent >= 70 && <Confetti count={48} />}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`flex h-24 w-24 items-center justify-center rounded-full border-2 ${patente.borderClass} ${patente.cardClass}`}
      >
        <PatenteIcon patente={patente} size="xl" />
      </motion.div>

      <div>
        <h2 className="text-2xl font-bold mb-2">
          {abandoned ? "Você saiu da rodada" : "Rodada concluída!"}
        </h2>
        <PatenteBadge
          pontos={result.pontos_temporada}
          isTop3Global={isTop3Global}
          size="md"
        />
        {abandoned ? (
          <p className="text-xs text-red-400 mt-2">
            Você saiu antes de terminar e perdeu{" "}
            {result.penalidade_abandono ?? Math.abs(result.pontos_rodada)} pontos.
            Essa tentativa conta no ranking
            {semLimiteDiario
              ? " (sem limite diário)."
              : " e como uma das suas 3 rodadas de hoje."}
          </p>
        ) : (
          <p className="text-xs text-muted mt-2">
            Os pontos desta rodada foram somados ao ranking da temporada.
            {(result.bonus_gabarito ?? 0) > 0 && (
              <span className="block text-[#58cc02] mt-0.5">
                Bônus de gabarito: +{result.bonus_gabarito} PA
              </span>
            )}
          </p>
        )}
      </div>

      <div className="flex w-full max-w-sm justify-center gap-3">
        <div className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4">
          <Zap size={20} className="mx-auto mb-1 text-accent" />
          <div
            className={`text-xl font-black ${
              pontosNegativos ? "text-red-400" : "text-accent"
            }`}
          >
            {pontosNegativos ? (
              <AnimatedCounter value={result.pontos_rodada} />
            ) : (
              <>
                +<AnimatedCounter value={result.pontos_rodada} />
              </>
            )}
          </div>
          <div className="text-[10px] uppercase text-muted">Pontos da rodada</div>
        </div>
        <div className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4">
          <Target size={20} className="mx-auto mb-1 text-[#58cc02]" />
          <div className="text-xl font-black">
            {result.acertos}/{result.total}
          </div>
          <div className="text-[10px] uppercase text-muted">Acertos</div>
        </div>
        {result.posicao_cohort != null && (
          <div className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4">
            <Hash size={20} className="mx-auto mb-1 text-yellow-400" />
            <div className="text-xl font-black">#{result.posicao_cohort}</div>
            <div className="text-[10px] uppercase text-muted">Ranking</div>
          </div>
        )}
      </div>

      <div className="text-sm text-muted">
        Total na temporada:{" "}
        <span className={`font-bold ${patente.textClass}`}>
          {result.pontos_temporada.toLocaleString("pt-BR")} pontos
        </span>
      </div>

      {!abandoned && review.length > 0 && <ArenaRoundReview items={review} />}

      <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
        {abandoned ? "Voltar à competição" : "Jogar outra rodada"}
      </Button>
    </div>
  );
}
