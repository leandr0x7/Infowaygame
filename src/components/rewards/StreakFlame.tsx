"use client";

import { motion } from "framer-motion";
import { ChamaOfensiva } from "./ChamaOfensiva";
import { streakFlameState } from "@/lib/gamification/streak";

interface StreakFlameProps {
  streak?: number;
  ultimoDiaAtivo?: string | null;
  ultimoGapDias?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showMessage?: boolean;
  showCounts?: boolean;
}

export function StreakFlame({
  streak = 0,
  ultimoDiaAtivo = null,
  ultimoGapDias = 0,
  size = "lg",
  className = "",
  showMessage = true,
  showCounts = true,
}: StreakFlameProps) {
  const {
    orangeScale,
    blueScale,
    diasSemEntrar,
    message,
    showOrange,
    showBlue,
  } = streakFlameState(streak, ultimoDiaAtivo, ultimoGapDias);

  const iconSize = size === "lg" ? 56 : size === "md" ? 40 : 24;
  const smallIcon = size === "lg" ? 36 : size === "md" ? 28 : 16;

  const countClass =
    size === "lg"
      ? "text-xs font-bold leading-none"
      : "text-[10px] font-bold leading-none min-w-[0.75rem] text-center";

  return (
    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
      <div className="relative inline-flex items-end justify-center gap-2">
        {(showOrange || !showBlue) && (
          <div className="flex flex-col items-center gap-0.5">
            <div className="relative flex items-center justify-center">
              {showOrange && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-orange-500/25 blur-xl"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.45] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
              )}
              <ChamaOfensiva
                tom={showOrange ? "laranja" : "apagada"}
                size={Math.round(iconSize * (showOrange ? orangeScale : 0.5))}
                className="relative"
              />
            </div>
            {showCounts && showOrange && (
              <motion.span
                initial={size === "lg" ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                className={`${countClass} text-orange-300`}
              >
                {streak}
              </motion.span>
            )}
          </div>
        )}

        {showBlue && (
          <div className="flex flex-col items-center gap-0.5">
            <div className="relative flex items-center justify-center">
              <motion.div
                className="absolute inset-0 rounded-full bg-sky-500/25 blur-lg"
                animate={{ scale: [1, 1.3, 1.1], opacity: [0.45, 0.75, 0.5] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
              <ChamaOfensiva
                tom="azul"
                size={Math.round(smallIcon * blueScale)}
                className="relative"
              />
            </div>
            {showCounts && (
              <motion.span
                initial={size === "lg" ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                className={`${countClass} text-sky-300`}
              >
                {diasSemEntrar}
              </motion.span>
            )}
          </div>
        )}
      </div>

      {showMessage && size === "lg" && message && (
        <p className="mt-2 max-w-[220px] text-center text-[11px] text-muted leading-snug">
          {message}
        </p>
      )}
    </div>
  );
}
