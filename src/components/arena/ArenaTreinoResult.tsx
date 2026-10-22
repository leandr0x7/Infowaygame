"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Target, CheckCircle2 } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { useSounds } from "@/contexts/SoundsContext";
import {
  ArenaRoundReview,
  type ArenaReviewItem,
} from "@/components/arena/ArenaRoundReview";

interface ArenaTreinoResultProps {
  acertos: number;
  total: number;
  review?: ArenaReviewItem[];
  onContinue: () => void;
}

export function ArenaTreinoResult({
  acertos,
  total,
  review = [],
  onContinue,
}: ArenaTreinoResultProps) {
  const { playComplete } = useSounds();
  const percent =
    total > 0 ? Math.round((acertos / total) * 100) : 0;

  useEffect(() => {
    playComplete(percent === 100);
  }, [playComplete, percent]);

  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center md:mx-auto md:max-w-xl">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-accent/30 to-violet-400/20"
      >
        <CheckCircle2 size={48} className="text-accent" />
      </motion.div>

      <div>
        <h2 className="text-2xl font-bold mb-1">Treino concluído!</h2>
        <p className="text-sm text-muted">
          {acertos}/{total} acertos neste treino.
        </p>
      </div>

      <div className="flex w-full max-w-xs justify-center">
        <div className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4">
          <Target size={20} className="mx-auto mb-1 text-[#58cc02]" />
          <div className="text-xl font-black">
            {acertos}/{total}
          </div>
          <div className="text-[10px] uppercase text-muted">Acertos ({percent}%)</div>
        </div>
      </div>

      {review.length > 0 && <ArenaRoundReview items={review} />}

      <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
        Voltar à Arena
      </Button>
    </div>
  );
}
