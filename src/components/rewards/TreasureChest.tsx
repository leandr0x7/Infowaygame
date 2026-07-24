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

type Phase = "idle" | "shake" | "opening" | "burst" | "done";

export function TreasureChest({
  xpGanho,
  acertos,
  total,
  onOpenComplete,
}: TreasureChestProps) {
  const [phase, setPhase] = useState<Phase>("idle");

  function handleTap() {
    if (phase !== "idle") return;
    setPhase("shake");
    window.setTimeout(() => setPhase("opening"), 380);
    window.setTimeout(() => setPhase("burst"), 720);
    window.setTimeout(() => {
      setPhase("done");
      onOpenComplete();
    }, 1650);
  }

  const lidOpen = phase === "opening" || phase === "burst" || phase === "done";
  const showBurst = phase === "burst" || phase === "done";

  return (
    <div className="relative flex min-h-[280px] flex-col items-center justify-center gap-5 py-8">
      {/* Aura / raios */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <motion.div
          animate={
            phase === "idle"
              ? { rotate: 360, opacity: 0.35 }
              : lidOpen
                ? { rotate: 360, opacity: 0.55, scale: [1, 1.15, 1] }
                : { opacity: 0.4 }
          }
          transition={{
            rotate: { duration: 10, repeat: Infinity, ease: "linear" },
            scale: { duration: 0.9, repeat: Infinity },
          }}
          className="absolute h-72 w-72"
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute left-1/2 top-1/2 h-36 w-[3px] origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-gradient-to-t from-amber-400/90 via-yellow-200/40 to-transparent"
              style={{ transform: `rotate(${i * 30}deg) translateY(-8%)` }}
            />
          ))}
        </motion.div>
        <motion.div
          animate={{
            scale: phase === "idle" ? [1, 1.08, 1] : [1, 1.25, 1.1],
            opacity: phase === "idle" ? [0.25, 0.4, 0.25] : [0.35, 0.6, 0.4],
          }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute h-40 w-40 rounded-full bg-amber-400/20 blur-2xl"
        />
      </div>

      <motion.button
        type="button"
        onClick={handleTap}
        disabled={phase !== "idle"}
        className="relative z-10 cursor-pointer disabled:cursor-default"
        aria-label="Abrir baú de recompensas"
        whileTap={phase === "idle" ? { scale: 0.96 } : undefined}
      >
        <motion.div
          variants={chestWiggle}
          animate={
            phase === "idle"
              ? "wiggle"
              : phase === "shake"
                ? { rotate: [0, -12, 12, -10, 10, -6, 6, 0], y: [0, -4, 0] }
                : undefined
          }
          transition={
            phase === "shake"
              ? { duration: 0.38, ease: "easeInOut" }
              : undefined
          }
          className="relative"
          style={{ perspective: 600 }}
        >
          {/* Corpo do baú */}
          <motion.div
            animate={
              lidOpen
                ? { scale: [1, 1.08, 1.02], y: [0, -6, 0] }
                : { scale: 1, y: 0 }
            }
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative h-[7.25rem] w-[9.5rem]"
          >
            {/* Base madeira */}
            <div className="absolute inset-x-0 bottom-0 h-[4.75rem] overflow-hidden rounded-b-[1.1rem] border-[3px] border-[#6b3e12] bg-gradient-to-b from-[#c8792a] via-[#a85c18] to-[#7a4210] shadow-[0_12px_28px_rgba(168,92,24,0.45),inset_0_2px_0_rgba(255,220,150,0.35)]">
              {/* ripas */}
              <div className="absolute inset-x-3 top-2 h-[2px] rounded bg-[#6b3e12]/50" />
              <div className="absolute inset-x-3 top-5 h-[2px] rounded bg-[#6b3e12]/40" />
              <div className="absolute inset-x-3 bottom-4 h-[2px] rounded bg-[#f0c14a]/25" />
              {/* faixa metálica */}
              <div className="absolute inset-x-0 top-[42%] h-3 border-y border-[#8a6a20] bg-gradient-to-b from-[#f0d878] via-[#d4a017] to-[#a67c00]" />
              {/* cantos */}
              <div className="absolute bottom-2 left-2 h-3 w-3 rounded-sm border border-[#8a6a20]/80 bg-[#d4a017]/80" />
              <div className="absolute bottom-2 right-2 h-3 w-3 rounded-sm border border-[#8a6a20]/80 bg-[#d4a017]/80" />
            </div>

            {/* Fecho / cadeado */}
            <AnimatePresence>
              {phase === "idle" || phase === "shake" ? (
                <motion.div
                  key="lock"
                  exit={{ opacity: 0, scale: 0, y: 8 }}
                  className="absolute left-1/2 top-[3.35rem] z-20 flex h-7 w-6 -translate-x-1/2 flex-col items-center"
                >
                  <div className="h-3 w-3 rounded-t-full border-2 border-[#5c3d0a] bg-gradient-to-b from-[#ffe566] to-[#d4a017]" />
                  <div className="relative -mt-0.5 flex h-4 w-5 items-center justify-center rounded-sm border-2 border-[#5c3d0a] bg-gradient-to-b from-[#ffd54a] to-[#b8860b] shadow-md">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#5c3d0a]/80" />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Tampa */}
            <motion.div
              animate={
                lidOpen
                  ? { rotateX: -118, y: -10, z: 20 }
                  : { rotateX: 0, y: 0, z: 0 }
              }
              transition={{ type: "spring", stiffness: 160, damping: 12 }}
              style={{ transformOrigin: "bottom center", transformStyle: "preserve-3d" }}
              className="absolute left-0 right-0 top-0 h-10 overflow-hidden rounded-t-[1.15rem] border-[3px] border-[#6b3e12] bg-gradient-to-b from-[#e8a045] via-[#c8792a] to-[#a85c18] shadow-[inset_0_2px_0_rgba(255,230,180,0.45)]"
            >
              <div className="absolute inset-x-0 bottom-0 h-2.5 border-t border-[#8a6a20] bg-gradient-to-b from-[#f0d878] to-[#d4a017]" />
              <div className="absolute left-1/2 top-1.5 h-2 w-8 -translate-x-1/2 rounded-full bg-[#f0c14a]/50" />
            </motion.div>

            {/* Brilho interno */}
            <AnimatePresence>
              {lidOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: [0.4, 1, 0.7], scale: [0.8, 1.2, 1] }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-x-3 bottom-3 top-10 rounded-xl bg-gradient-to-t from-yellow-200/80 via-amber-300/50 to-transparent blur-[2px]"
                />
              )}
            </AnimatePresence>

            {/* Flash ao abrir */}
            <AnimatePresence>
              {phase === "opening" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.9, 0] }}
                  transition={{ duration: 0.45 }}
                  className="pointer-events-none absolute -inset-6 rounded-full bg-yellow-100/50 blur-xl"
                />
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {phase === "idle" && (
          <motion.p
            animate={{ opacity: [0.55, 1, 0.55], y: [0, -2, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="mt-4 text-sm font-bold tracking-wide text-amber-300"
          >
            Toque para abrir o baú
          </motion.p>
        )}
      </motion.button>

      {/* Partículas + recompensas voando */}
      <AnimatePresence>
        {showBurst && (
          <>
            {Array.from({ length: 10 }).map((_, i) => {
              const angle = (i / 10) * Math.PI * 2;
              const dist = 70 + (i % 3) * 28;
              return (
                <motion.span
                  key={`spark-${i}`}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist - 40,
                    scale: 0,
                  }}
                  transition={{ duration: 0.7, delay: 0.05 * i, ease: "easeOut" }}
                  className="pointer-events-none absolute z-20 h-2 w-2 rounded-sm bg-amber-300 shadow-[0_0_8px_#fbbf24]"
                />
              );
            })}
            <motion.div
              initial={{ opacity: 1, y: 10, x: -24, scale: 0.8 }}
              animate={{ opacity: 0, y: -160, x: -70, scale: 1.1 }}
              transition={{ duration: 0.95, ease: "easeOut", delay: 0.08 }}
              className="pointer-events-none absolute z-20 flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-surface-elevated/95 px-3.5 py-1.5 text-sm font-black text-amber-300 shadow-lg backdrop-blur-sm"
            >
              <Zap size={14} />+{xpGanho} XP
            </motion.div>
            <motion.div
              initial={{ opacity: 1, y: 10, x: 24, scale: 0.8 }}
              animate={{ opacity: 0, y: -175, x: 55, scale: 1.1 }}
              transition={{ duration: 0.95, ease: "easeOut", delay: 0.18 }}
              className="pointer-events-none absolute z-20 flex items-center gap-1.5 rounded-full border border-[#58cc02]/40 bg-surface-elevated/95 px-3.5 py-1.5 text-sm font-black text-[#58cc02] shadow-lg backdrop-blur-sm"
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
