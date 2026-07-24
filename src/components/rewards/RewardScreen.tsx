"use client";

import { useState, useEffect } from "react";
import { useSounds } from "@/contexts/SoundsContext";
import { motion, AnimatePresence } from "framer-motion";
import { Timer, Zap } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Confetti } from "./Confetti";
import { TreasureChest } from "./TreasureChest";
import { StreakFlame } from "./StreakFlame";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";
import {
  formatQuizTempo,
  getSpeedMessage,
  type SpeedMessage,
} from "@/lib/quiz/speed-messages";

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
  /** Duração da sessão em ms (trilha). */
  tempoMs?: number;
}

function mensagem(
  percent: number,
  revisao: boolean
): { titulo: string; sub: string; tone: "perfect" | "good" | "ok" | "low" | "review" } {
  if (revisao) {
    return {
      titulo: "Revisão concluída",
      sub: "Bom reforçar a memória — desta vez sem XP novo.",
      tone: "review",
    };
  }
  if (percent === 100)
    return {
      titulo: "Gabaritou!",
      sub: "Todas as respostas certas. Trilha dominada.",
      tone: "perfect",
    };
  if (percent >= 70)
    return {
      titulo: "Mandou bem",
      sub: "Você está dominando o conteúdo.",
      tone: "good",
    };
  if (percent >= 40)
    return {
      titulo: "Bom esforço",
      sub: "Continue praticando para melhorar.",
      tone: "ok",
    };
  return {
    titulo: "Quase lá",
    sub: "Revise e tente de novo — você consegue.",
    tone: "low",
  };
}

/** Selo de resultado — substitui o troféu genérico no círculo. */
function ResultSeal({
  tone,
  percent,
}: {
  tone: ReturnType<typeof mensagem>["tone"];
  percent: number;
}) {
  if (tone === "perfect") {
    return (
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 14 }}
        className="relative flex h-32 w-32 items-center justify-center"
      >
        <motion.div
          aria-hidden
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, #58cc02, #f0c14a, #58cc02, #9d8df1, #58cc02)",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4px))",
            WebkitMask:
              "radial-gradient(farthest-side, transparent calc(100% - 5px), #000 calc(100% - 4px))",
          }}
        />
        <div className="relative flex h-[6.5rem] w-[6.5rem] flex-col items-center justify-center rounded-full border-2 border-[#58cc02]/50 bg-gradient-to-br from-[#1a2e12] via-[#243818] to-[#1a2e12] shadow-[0_0_28px_rgba(88,204,2,0.35)]">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#58cc02]/90">
            100%
          </span>
          <span className="mt-0.5 text-lg font-black leading-none text-[#b8f06a]">
            GABARITO
          </span>
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.span
            key={i}
            aria-hidden
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 0.4] }}
            transition={{
              duration: 1.6,
              delay: 0.25 + i * 0.12,
              repeat: Infinity,
              repeatDelay: 0.8,
            }}
            className="absolute h-1.5 w-1.5 rounded-full bg-[#f0c14a]"
            style={{
              top: `${50 + Math.sin((i / 6) * Math.PI * 2) * 48}%`,
              left: `${50 + Math.cos((i / 6) * Math.PI * 2) * 48}%`,
            }}
          />
        ))}
      </motion.div>
    );
  }

  const ring =
    tone === "good"
      ? "from-[#58cc02]/40 to-accent/20 border-[#58cc02]/40"
      : tone === "ok"
        ? "from-amber-400/25 to-accent/15 border-amber-400/30"
        : "from-surface-elevated to-surface border-surface-border";

  return (
    <motion.div
      initial={{ scale: 0, rotate: -16 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 16 }}
      className={`flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 bg-gradient-to-br shadow-lg ${ring}`}
    >
      <span className="text-3xl font-black tabular-nums text-foreground">
        {percent}
        <span className="text-base text-muted">%</span>
      </span>
      <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
        acertos
      </span>
    </motion.div>
  );
}

function SpeedBanner({ speed }: { speed: SpeedMessage }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -28, scale: 0.7, rotate: -6 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 16, delay: 0.2 }}
        className={`relative flex w-full max-w-xs flex-col items-center gap-0.5 overflow-hidden rounded-2xl border px-4 py-3 ${speed.accentClass}`}
      >
        <motion.span
          aria-hidden
          initial={{ x: "-120%" }}
          animate={{ x: "120%" }}
          transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
          className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-white/15"
        />
        <div className="flex items-center gap-1.5">
          <Zap size={16} className="shrink-0" />
          <span className="text-sm font-black uppercase tracking-wide">
            {speed.label}
          </span>
        </div>
        <p className="text-xs font-medium opacity-90">{speed.frase}</p>
      </motion.div>
    </AnimatePresence>
  );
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
  tempoMs,
}: RewardScreenProps) {
  const { playComplete } = useSounds();
  const [chestOpened, setChestOpened] = useState(false);
  const percent = total > 0 ? Math.round((acertos / total) * 100) : 0;
  const tempo = tempoMs != null && tempoMs > 0 ? tempoMs : null;
  const speed =
    !revisao && tempo != null
      ? getSpeedMessage(tempo, total, percent)
      : null;

  useEffect(() => {
    playComplete(percent === 100 && !revisao);
  }, [playComplete, percent, revisao]);

  const msg = mensagem(percent, revisao);
  const showConfetti = !revisao && percent >= 70;
  const celebrateStreak = showFlame && streak !== undefined && streak > 0;

  if (!chestOpened) {
    return (
      <div className="relative flex flex-col items-center">
        {showConfetti && <Confetti count={52} />}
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
      {showConfetti && <Confetti count={36} />}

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

      <ResultSeal tone={msg.tone} percent={percent} />

      <div>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, type: "spring" }}
          className="mb-1 text-2xl font-bold"
        >
          {msg.titulo}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
          className="text-muted"
        >
          {msg.sub}
        </motion.p>
      </div>

      {speed ? <SpeedBanner speed={speed} /> : null}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex w-full max-w-sm justify-center gap-3"
      >
        <motion.div
          variants={bounceIn}
          className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4"
        >
          <Zap size={20} className="mx-auto mb-1 text-amber-300" />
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
          <div className="text-xl font-black tabular-nums">{percent}%</div>
          <div className="text-[10px] uppercase text-muted">Acertos</div>
        </motion.div>
        {tempo != null ? (
          <motion.div
            variants={bounceIn}
            className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4"
          >
            <Timer size={20} className="mx-auto mb-1 text-sky-300" />
            <div className="text-xl font-black tabular-nums">
              {formatQuizTempo(tempo)}
            </div>
            <div className="text-[10px] uppercase text-muted">Tempo</div>
          </motion.div>
        ) : null}
        {celebrateStreak ? (
          <motion.div
            variants={bounceIn}
            className="flex-1 rounded-2xl border border-surface-border bg-surface-elevated py-4"
          >
            <div className="mb-1 flex justify-center">
              <StreakFlame streak={streak} size="sm" showMessage={false} />
            </div>
            <div className="text-[10px] uppercase text-muted">Ofensiva</div>
          </motion.div>
        ) : null}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="w-full"
      >
        <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
          {continueLabel}
        </Button>
      </motion.div>
    </div>
  );
}
