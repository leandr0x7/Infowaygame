"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ClipboardCheck } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Confetti } from "@/components/rewards/Confetti";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";
import { useSounds } from "@/contexts/SoundsContext";

interface AtividadeResultScreenProps {
  titulo: string;
  moduloLabel: string;
  respostaPreview: string;
  onContinue: () => void;
}

export function AtividadeResultScreen({
  titulo,
  moduloLabel,
  respostaPreview,
  onContinue,
}: AtividadeResultScreenProps) {
  const { playComplete } = useSounds();

  useEffect(() => {
    playComplete();
  }, [playComplete]);

  const preview =
    respostaPreview.length > 120
      ? `${respostaPreview.slice(0, 120).trim()}…`
      : respostaPreview;

  return (
    <div className="relative flex flex-col items-center gap-6 py-8 text-center">
      <Confetti count={40} />

      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-500/30 to-accent/20 shadow-lg shadow-accent/20"
      >
        <CheckCircle2 size={48} className="text-[#58cc02]" strokeWidth={2.5} />
      </motion.div>

      <div>
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="text-2xl font-bold mb-1"
        >
          Tarefa enviada!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="text-sm text-muted"
        >
          {moduloLabel} · {titulo}
        </motion.p>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-sm space-y-3"
      >
        <motion.div
          variants={bounceIn}
          className="rounded-2xl border border-surface-border bg-surface-elevated p-4 text-left"
        >
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            <ClipboardCheck size={14} />
            Prévia das respostas
          </div>
          <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
            {preview}
          </p>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="w-full"
      >
        <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
          Voltar às atividades
        </Button>
      </motion.div>
    </div>
  );
}
