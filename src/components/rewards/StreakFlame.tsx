"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";

interface StreakFlameProps {
  streak?: number;
  size?: "sm" | "lg";
  className?: string;
}

export function StreakFlame({
  streak = 0,
  size = "lg",
  className = "",
}: StreakFlameProps) {
  const lit = streak > 0;
  const iconSize = size === "lg" ? 64 : 28;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {lit && (
        <>
          <motion.div
            className="absolute inset-0 rounded-full bg-orange-500/30 blur-xl"
            animate={{ scale: [1, 1.35, 1.1], opacity: [0.5, 0.85, 0.55] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -top-1 left-1/2 h-3 w-1.5 -translate-x-1/2 rounded-full bg-yellow-300"
            animate={{ y: [0, -6, -2], opacity: [0.9, 0.2, 0], scaleY: [1, 1.6, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.div
            className="absolute -top-0.5 left-1/3 h-2 w-1 rounded-full bg-orange-300"
            animate={{ y: [0, -5, 0], opacity: [0.8, 0.1, 0], scaleY: [1, 1.4, 0.5] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut", delay: 0.2 }}
          />
        </>
      )}
      <motion.div
        animate={
          lit
            ? {
                scale: [1, 1.12, 1.05, 1.15, 1],
                rotate: [0, -6, 4, -3, 0],
              }
            : { scale: 1 }
        }
        transition={
          lit ? { duration: 1.3, repeat: Infinity, ease: "easeInOut" } : undefined
        }
      >
        <Flame
          size={iconSize}
          className={lit ? "text-orange-400" : "text-muted"}
          fill={lit ? "#f97316" : "none"}
          style={
            lit
              ? {
                  filter:
                    "drop-shadow(0 0 8px rgba(251, 146, 60, 0.85)) drop-shadow(0 0 3px rgba(253, 224, 71, 0.6))",
                }
              : undefined
          }
        />
      </motion.div>
      {lit && size === "lg" && (
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="absolute -bottom-2 text-xs font-bold text-orange-300"
        >
          {streak} sem.
        </motion.span>
      )}
    </div>
  );
}
