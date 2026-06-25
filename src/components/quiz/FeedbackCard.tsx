"use client";

import { motion } from "framer-motion";
import { feedbackSpring } from "@/lib/motion/presets";
import { SparkleBurst } from "./SparkleBurst";

interface FeedbackCardProps {
  isCorrect: boolean;
  explicacao?: string | null;
}

export function FeedbackCard({ isCorrect, explicacao }: FeedbackCardProps) {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{
        y: 0,
        opacity: 1,
        transition: feedbackSpring,
      }}
      className={`relative p-5 rounded-t-3xl border-t-4 ${
        isCorrect
          ? "bg-[#58cc02]/15 border-[#58cc02]"
          : "bg-red-500/15 border-red-500"
      }`}
    >
      {isCorrect && <SparkleBurst />}
      <h3
        className={`text-xl font-black ${
          isCorrect ? "text-[#58cc02]" : "text-red-400"
        }`}
      >
        {isCorrect ? "🎯 Muito bem!" : "😅 Quase lá..."}
      </h3>
      {explicacao && (
        <p className="mt-2 text-sm text-muted leading-relaxed">{explicacao}</p>
      )}
    </motion.div>
  );
}
