"use client";

import { useState, useEffect } from "react";
import { useSounds } from "@/contexts/SoundsContext";
import { motion } from "framer-motion";
import { Trophy, Zap } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Confetti } from "./Confetti";
import { TreasureChest } from "./TreasureChest";
import { StreakFlame } from "./StreakFlame";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";

interface RewardScreenProps {
  acertos: number;
  total: number;
  xpGanho: number;
  onContinue: () => void;
  continueLabel?: string;
  streak?: number;
  /** Só na 1ª jogada do dia que contou ofensiva */
  showFlame?: boolean;
  revisao?: boolean;
}

function mensagem(
  percent: number,
  revisao: boolean
): { titulo: string; sub: string } {
  if (revisao) {
    return {
      titulo: "Revisão concluída!",
      sub: "Bom reforçar a memória — desta vez sem XP novo.",
    };
  }
  if (percent === 100)
    return { titulo: "Perfeito! 🎉", sub: "Você gabaritou! Mandou muito bem." };
  if (percent >= 70)
    return { titulo: "Muito bem! 👏", sub: "Você está dominando o conteúdo." };
  if (percent >= 40)
    return { titulo: "Bom esforço! 💪", sub: "Continue praticando para melhorar." };
  return { titulo: "Não desista! 🚀", sub: "Revise e tente de novo, você consegue!" };
}

export function RewardScreen({
  acertos,
  total,
  xpGanho,
  onContinue,
  continueLabel = "Continuar",
  streak,
  showFlame = false,
  revisao = false,
}: RewardScreenProps) {
  const { playComplete } = useSounds();
  const [chestOpened, setChestOpened] = useState(false);
  const percent = total > 0 ? Math.round((acertos / total) * 100) : 0;

  useEffect(() => {
    playComplete(percent === 100 && !revisao);
  }, [playComplete, percent, revisao]);

  const msg = mensagem(percent, revisao);
  const showConfetti = !revisao && percent >= 70;
  const celebrateStreak = showFlame && streak !== undefined && streak > 0;

  if (!chestOpened) {
    return (
      <div className="relative flex flex-col items-center">
        {showConfetti && <Confetti count={64} />}
        <TreasureChest
          xpGanho={xpGanho}
          acertos={acertos}
          total={total}
          onOpenComplete={() => setChestOpened(true)}
        />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center gap-6 py-8 text-center">
      {showConfetti && <Confetti count={48} />}

      {celebrateStreak ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="mb-2"
        >
          <StreakFlame streak={streak} size="lg" />
        </motion.div>
      ) : null}

      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: [0, -8, 8, 0] }}
        transition={{
          scale: { type: "spring", stiffness: 260, damping: 14 },
          rotate: { delay: 0.4, duration: 0.5 },
        }}
        className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-accent/30 to-yellow-400/20 shadow-lg shadow-accent/20"
      >
        <Trophy size={52} className="text-yellow-400" />
      </motion.div>

      <div>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="text-2xl font-bold mb-1"
        >
          {msg.titulo}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-muted"
        >
          {msg.sub}
        </motion.p>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex w-full max-w-xs justify-center gap-3"
      >
        <motion.div
          variants={bounceIn}
          className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4"
        >
          <Zap size={20} className="mx-auto mb-1 text-yellow-400" />
          <div className="text-xl font-black text-accent">
            {xpGanho > 0 ? (
              <>
                +<AnimatedCounter value={xpGanho} pulseOnChange />
              </>
            ) : (
              <span className="text-muted">0</span>
            )}
          </div>
          <div className="text-[10px] uppercase text-muted">
            {revisao ? "Sem XP" : "XP"}
          </div>
        </motion.div>
        <motion.div
          variants={bounceIn}
          className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4"
        >
          <Trophy size={20} className="mx-auto mb-1 text-[#58cc02]" />
          <div className="text-xl font-black">
            {acertos}/{total}
          </div>
          <div className="text-[10px] uppercase text-muted">Acertos</div>
        </motion.div>
        {celebrateStreak ? (
          <motion.div
            variants={bounceIn}
            className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4"
          >
            <div className="flex justify-center mb-1">
              <StreakFlame streak={streak} size="sm" showMessage={false} />
            </div>
            <div className="text-[10px] uppercase text-muted">Ofensiva</div>
          </motion.div>
        ) : null}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="w-full"
      >
        <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
          {continueLabel}
        </Button>
      </motion.div>
    </div>
  );
}
