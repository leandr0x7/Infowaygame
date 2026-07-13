"use client";

import { motion } from "framer-motion";
import { Check } from "@/lib/icons/game";
import { Confetti } from "@/components/rewards/Confetti";

interface PracticeSuccessOverlayProps {
  active: boolean;
}

export function PracticeSuccessOverlay({ active }: PracticeSuccessOverlayProps) {
  if (!active) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="flex h-24 w-24 items-center justify-center rounded-full bg-[#58cc02] shadow-lg shadow-[#58cc02]/40"
        >
          <Check size={48} className="text-white" strokeWidth={4} />
        </motion.div>
      </motion.div>
      <Confetti count={40} />
    </>
  );
}
