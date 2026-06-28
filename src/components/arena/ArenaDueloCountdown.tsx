"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords } from "lucide-react";
import { feedbackSpring } from "@/lib/motion/presets";

interface ArenaDueloCountdownProps {
  oponenteNome: string;
  onComplete: () => void;
}

const STEPS = ["3", "2", "1", "Go!"] as const;

export function ArenaDueloCountdown({
  oponenteNome,
  onComplete,
}: ArenaDueloCountdownProps) {
  const [step, setStep] = useState(0);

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
      <p className="text-sm text-muted">
        Duelo vs{" "}
        <span className="font-semibold text-foreground">{oponenteNome}</span>
      </p>
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-fuchsia-500/20 ring-2 ring-fuchsia-400/40">
        <Swords className="text-fuchsia-400" size={36} />
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={label}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.4, opacity: 0 }}
          transition={feedbackSpring}
          className={`font-black tabular-nums ${
            label === "Go!" ? "text-4xl text-[#58cc02]" : "text-7xl text-accent"
          }`}
        >
          {label}
        </motion.p>
      </AnimatePresence>
      <p className="text-xs text-muted">Prepare-se…</p>
    </div>
  );
}
