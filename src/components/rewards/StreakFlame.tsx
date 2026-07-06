"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { streakFlameState } from "@/lib/gamification/streak";

interface StreakFlameProps {
  streak?: number;
  ultimoDiaAtivo?: string | null;
  size?: "sm" | "lg";
  className?: string;
  showMessage?: boolean;
}

function FlameIcon({
  color,
  fill,
  scale,
  iconSize,
  glow,
}: {
  color: string;
  fill: string;
  scale: number;
  iconSize: number;
  glow?: string;
}) {
  return (
    <motion.div
      animate={{ scale: [scale, scale * 1.08, scale] }}
      transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
    >
      <Flame
        size={iconSize}
        className={color}
        fill={fill}
        style={glow ? { filter: glow } : undefined}
      />
    </motion.div>
  );
}

export function StreakFlame({
  streak = 0,
  ultimoDiaAtivo = null,
  size = "lg",
  className = "",
  showMessage = true,
}: StreakFlameProps) {
  const { state, orangeScale, blueScale, diasSemEntrar, message } =
    streakFlameState(streak, ultimoDiaAtivo);

  const iconSize = size === "lg" ? 56 : 24;
  const smallIcon = size === "lg" ? 36 : 16;

  const orangeLit = streak > 0 && state !== "inactive";
  const blueLit = diasSemEntrar > 0 || state === "at_risk";

  return (
    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
      <div className="relative inline-flex items-end justify-center gap-1">
        {orangeLit && (
          <motion.div
            className="absolute inset-0 rounded-full bg-orange-500/25 blur-xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.45] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}
        {blueLit && (
          <motion.div
            className="absolute inset-0 rounded-full bg-sky-500/25 blur-lg"
            animate={{ scale: [1, 1.3, 1.1], opacity: [0.45, 0.75, 0.5] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        )}

        <FlameIcon
          color={orangeLit ? "text-orange-400" : "text-muted/60"}
          fill={orangeLit ? "#f97316" : "none"}
          scale={orangeScale}
          iconSize={Math.round(iconSize * orangeScale)}
          glow={
            orangeLit
              ? "drop-shadow(0 0 8px rgba(251, 146, 60, 0.85))"
              : undefined
          }
        />

        <FlameIcon
          color={blueLit ? "text-sky-400" : "text-muted/50"}
          fill={blueLit ? "#38bdf8" : "none"}
          scale={blueScale}
          iconSize={Math.round(smallIcon * blueScale)}
          glow={
            blueLit
              ? "drop-shadow(0 0 6px rgba(56, 189, 248, 0.8))"
              : undefined
          }
        />
      </div>

      {streak > 0 && size === "lg" && (
        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-xs font-bold text-orange-300"
        >
          {streak} {streak === 1 ? "dia" : "dias"}
        </motion.span>
      )}

      {showMessage && size === "lg" && message && (
        <p className="mt-1 max-w-[220px] text-center text-[11px] text-muted leading-snug">
          {message}
        </p>
      )}
    </div>
  );
}
