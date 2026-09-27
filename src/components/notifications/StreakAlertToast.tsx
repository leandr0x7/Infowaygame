"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CrossMark, Flame } from "@/lib/icons/game";
import { elasticPopIn } from "@/lib/motion/presets";

interface StreakAlertToastProps {
  visible: boolean;
  streak: number;
  onDismiss: () => void;
}

export function StreakAlertToast({
  visible,
  streak,
  onDismiss,
}: StreakAlertToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          variants={elasticPopIn}
          initial="hidden"
          animate="visible"
          exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.2 } }}
          className="fixed left-4 right-4 top-[calc(var(--top-stats-bar-height)+env(safe-area-inset-top,0px)+0.5rem)] z-50 mx-auto max-w-lg"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-orange-500/40 bg-gradient-to-r from-orange-500/20 to-red-500/10 px-4 py-3 shadow-lg backdrop-blur-sm">
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, -8, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Flame size={22} className="text-orange-400" fill="currentColor" />
            </motion.div>
            <div className="flex-1">
              <p className="text-sm font-bold text-orange-300">
                Ofensiva em risco!
              </p>
              <p className="text-xs text-muted">
                Complete uma lição hoje para manter sua ofensiva de{" "}
                {streak} {streak === 1 ? "dia" : "dias"}.
              </p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-lg p-1 text-muted hover:text-foreground"
              aria-label="Fechar"
            >
              <CrossMark size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
