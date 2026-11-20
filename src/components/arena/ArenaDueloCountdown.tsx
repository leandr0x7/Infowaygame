"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, Trophy } from "@/lib/icons/game";
import { feedbackSpring } from "@/lib/motion/presets";

export type ArenaCountdownVariant = "duelo" | "competicao";

interface ArenaDueloCountdownProps {
  onComplete: () => void;
  variant?: ArenaCountdownVariant;
  /** Obrigatório no modo duelo */
  oponenteNome?: string;
}

const STEPS = ["3", "2", "1", "Go!"] as const;

export function ArenaDueloCountdown({
  oponenteNome = "",
  onComplete,
  variant = "duelo",
}: ArenaDueloCountdownProps) {
  const [step, setStep] = useState(0);
  const isCompeticao = variant === "competicao";

  useEffect(() => {
    if (step >= STEPS.length) {
      onComplete();
      return;
    }
    const delay = step === STEPS.length - 1 ? 800 : 1000;
    const id = setTimeout(() => setStep((s) => s + 1), delay);
    return () => clearTimeout(id);
  }, [step, onComplete]);

  const label = STEPS[Math.min(step, STEPS.length - 1)];

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-6 py-12 text-center">
      {isCompeticao ? (
        <p className="text-sm text-muted">
          Rodada competitiva —{" "}
          <span className="font-semibold text-foreground">valendo pontos!</span>
        </p>
      ) : (
        <p className="text-sm text-muted">
          Duelo vs{" "}
          <span className="font-semibold text-foreground">{oponenteNome}</span>
        </p>
      )}
      <div
        className={`flex h-24 w-24 items-center justify-center rounded-full ring-2 ${
          isCompeticao
            ? "bg-yellow-400/20 ring-yellow-400/40"
            : "bg-fuchsia-500/20 ring-fuchsia-400/40"
        }`}
      >
        {isCompeticao ? (
          <Trophy className="text-yellow-400" size={36} />
        ) : (
          <Swords className="text-fuchsia-400" size={36} />
        )}
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={label}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.4, opacity: 0 }}
          transition={feedbackSpring}
          className={`font-black tabular-nums ${
            label === "Go!" ? "text-4xl text-[var(--jogo)]" : "text-7xl text-accent"
          }`}
        >
          {label}
        </motion.p>
      </AnimatePresence>
      <p className="text-xs text-muted">
        {isCompeticao ? "Respire fundo e capriche!" : "Prepare-se…"}
      </p>
    </div>
  );
}
