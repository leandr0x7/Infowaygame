"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Zap, Target, Hash } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/rewards/Confetti";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { PatenteBadge } from "@/components/gamification/PatenteBadge";
import { getPatente } from "@/lib/gamification/patentes";
import { useSounds } from "@/contexts/SoundsContext";

export interface ArenaCompetitiveResultData {
  pontos_rodada: number;
  acertos: number;
  total: number;
  pontos_temporada: number;
  posicao_cohort?: number;
  contou_ranking?: boolean;
}

interface ArenaCompetitiveResultProps {
  result: ArenaCompetitiveResultData;
  isTop3Global?: boolean;
  onContinue: () => void;
}

export function ArenaCompetitiveResult({
  result,
  isTop3Global = false,
  onContinue,
}: ArenaCompetitiveResultProps) {
  const { playComplete, playStreak } = useSounds();
  const percent =
    result.total > 0
      ? Math.round((result.acertos / result.total) * 100)
      : 0;

  const patente = getPatente(result.pontos_temporada, isTop3Global);

  useEffect(() => {
    playComplete(percent === 100);
    if (isTop3Global || percent === 100) {
      playStreak();
    }
  }, [playComplete, playStreak, percent, isTop3Global]);

  return (
    <div className="relative flex flex-col items-center gap-6 py-8 text-center">
      {percent >= 70 && <Confetti count={48} />}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`flex h-24 w-24 items-center justify-center rounded-full border-2 ${patente.borderClass} ${patente.cardClass}`}
      >
        <Trophy size={48} className={patente.iconClass} />
      </motion.div>

      <div>
        <h2 className="text-2xl font-bold mb-2">Rodada concluída!</h2>
        <PatenteBadge
          pontos={result.pontos_temporada}
          isTop3Global={isTop3Global}
          size="md"
        />
        {!result.contou_ranking && (
          <p className="text-xs text-yellow-400 mt-2">
            Pontuação não superou sua melhor de hoje — ranking mantido.
          </p>
        )}
      </div>

      <div className="flex w-full max-w-sm justify-center gap-3">
        <div className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4">
          <Zap size={20} className="mx-auto mb-1 text-accent" />
          <div className="text-xl font-black text-accent">
            +<AnimatedCounter value={result.pontos_rodada} />
          </div>
          <div className="text-[10px] uppercase text-muted">Pontos</div>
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
          {result.pontos_temporada.toLocaleString("pt-BR")} pts
        </span>
      </div>

      <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
        Jogar de novo
      </Button>
    </div>
  );
}
