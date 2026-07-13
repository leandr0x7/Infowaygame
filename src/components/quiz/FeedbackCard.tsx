"use client";

import { motion } from "framer-motion";
import { feedbackSpring } from "@/lib/motion/presets";
import { Check, Shrug } from "@/lib/icons/game";
import { SparkleBurst } from "./SparkleBurst";

interface FeedbackCardProps {
  isCorrect: boolean;
  explicacao?: string | null;
}

export function FeedbackCard({ isCorrect, explicacao }: FeedbackCardProps) {
  const title = isCorrect ? "Muito bem!" : "Quase lá...";
  const Icon = isCorrect ? Check : Shrug;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={isCorrect ? "Resposta correta" : "Resposta incorreta"}
      initial={{ y: 100, opacity: 0 }}
      animate={{
        y: 0,
        opacity: 1,
        transition: feedbackSpring,
      }}
      className={`relative p-5 rounded-t-3xl border-t-4 ${
        isCorrect
          ? "bg-[#58cc02]/15 border-[#58cc02]"
          : "bg-red-500/15 border-red-400"
      }`}
    >
      {isCorrect && <SparkleBurst />}
      <div className="relative flex items-start gap-3">
        <motion.div
          aria-hidden
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.05 }}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-md ${
            isCorrect
              ? "bg-[#58cc02] text-white shadow-[#58cc02]/35"
              : "bg-red-400 text-white shadow-red-500/25"
          }`}
        >
          <Icon size={28} />
        </motion.div>
        <div className="min-w-0 pt-0.5">
          <h3
            className={`text-xl font-black ${
              isCorrect ? "text-[#58cc02]" : "text-red-400"
            }`}
          >
            {title}
          </h3>
          {explicacao && (
            <p className="mt-2 text-sm text-muted leading-relaxed">{explicacao}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
