"use client";

import { motion } from "framer-motion";
import { Target } from "@/lib/icons/game";

interface MissionToastProps {
  mission: string;
  hint?: string;
}

export function MissionToast({ mission, hint }: MissionToastProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className="pointer-events-none absolute top-2 left-2 right-2 z-30 rounded-xl border border-white/20 bg-black/50 px-3 py-2 backdrop-blur-md"
    >
      <div className="flex items-start gap-2">
        <Target size={16} className="mt-0.5 shrink-0 text-[#58cc02]" />
        <div className="min-w-0">
          <p className="text-xs font-semibold leading-snug text-white">
            {mission}
          </p>
          {hint && (
            <p className="mt-0.5 text-[10px] leading-snug text-white/60">
              {hint}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
