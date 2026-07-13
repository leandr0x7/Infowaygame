"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { chestWiggle } from "@/lib/motion/presets";
import { Zap, Trophy } from "@/lib/icons/game";

interface TreasureChestProps {
  xpGanho: number;
  acertos: number;
  total: number;
  onOpenComplete: () => void;
}

export function TreasureChest({
  xpGanho,
  acertos,
  total,
  onOpenComplete,
}: TreasureChestProps) {
  const [phase, setPhase] = useState<"idle" | "opening" | "done">("idle");

  function handleTap() {
    if (phase !== "idle") return;
    setPhase("opening");
    setTimeout(() => {
      setPhase("done");
      onOpenComplete();
    }, 1200);
  }

  return (
    <div className="relative flex flex-col items-center gap-4 py-6">
      {/* Spinning golden light rays */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="animate-golden-rays absolute h-64 w-64 opacity-30">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 h-32 w-1 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-gradient-to-t from-yellow-400/80 to-transparent"
              style={{ transform: `rotate(${i * 45}deg) translateY(-50%)` }}
            />
          ))}
        </div>
      </div>

      <motion.button
        type="button"
        onClick={handleTap}
        disabled={phase !== "idle"}
        className="relative z-10 cursor-pointer disabled:cursor-default"
        aria-label="Abrir baú de recompensas"
      >
        <motion.div
          variants={chestWiggle}
          animate={phase === "idle" ? "wiggle" : undefined}
          className="relative"
        >
          {/* Chest body */}
          <motion.div
            animate={
              phase === "opening"
                ? { scale: [1, 1.15, 1.05] }
                : phase === "done"
                  ? { scale: 1.05 }
                  : { scale: 1 }
            }
            transition={
              phase === "opening"
                ? { duration: 0.45, ease: "easeOut" }
                : { type: "spring", stiffness: 300, damping: 12 }
            }
            className="relative h-24 w-32 rounded-b-2xl border-4 border-amber-700 bg-gradient-to-b from-amber-500 to-amber-700 shadow-lg shadow-amber-500/40"
          >
            {/* Lock */}
            <AnimatePresence>
              {phase === "idle" && (
                <motion.div
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute left-1/2 top-3 h-5 w-4 -translate-x-1/2 rounded-sm border-2 border-amber-900 bg-yellow-300"
                />
              )}
            </AnimatePresence>

            {/* Lid */}
            <motion.div
              animate={
                phase === "opening" || phase === "done"
                  ? { rotateX: -120, y: -8 }
                  : { rotateX: 0, y: 0 }
              }
              transition={{ type: "spring", stiffness: 200, damping: 14 }}
              style={{ transformOrigin: "bottom center", perspective: 400 }}
              className="absolute -top-6 left-0 h-8 w-full rounded-t-xl border-4 border-amber-700 bg-gradient-to-b from-amber-400 to-amber-600"
            />

            {/* Glow inside when open */}
            <AnimatePresence>
              {(phase === "opening" || phase === "done") && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-2 rounded-b-xl bg-yellow-300/40 blur-sm"
                />
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {phase === "idle" && (
          <motion.p
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mt-3 text-sm font-bold text-yellow-400"
          >
            Toque para abrir!
          </motion.p>
        )}
      </motion.button>

      {/* Flying reward items */}
      <AnimatePresence>
        {phase === "opening" && (
          <>
            <motion.div
              initial={{ opacity: 1, y: 0, x: -20, scale: 1 }}
              animate={{ opacity: 0, y: -180, x: -60, scale: 0.5 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              className="pointer-events-none absolute z-20 flex items-center gap-1 rounded-full bg-surface-elevated px-3 py-1.5 text-sm font-black text-yellow-400 shadow-lg"
            >
              <Zap size={14} />+{xpGanho} XP
            </motion.div>
            <motion.div
              initial={{ opacity: 1, y: 0, x: 20, scale: 1 }}
              animate={{ opacity: 0, y: -200, x: 40, scale: 0.5 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.35 }}
              className="pointer-events-none absolute z-20 flex items-center gap-1 rounded-full bg-surface-elevated px-3 py-1.5 text-sm font-black text-green-400 shadow-lg"
            >
              <Trophy size={14} />
              {acertos}/{total}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
