"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { springBounce } from "@/lib/motion/presets";

/** Card retangular no hub da Arena — abre `/pratica/diversao`. */
export function ArenaDiversaoCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, ...springBounce }}
    >
      <Link
        href="/pratica/diversao"
        className="arena-mode-glow-duel relative block w-full scale-[1.01] overflow-hidden rounded-2xl border-2 border-violet-400/70 bg-gradient-to-br from-violet-500/35 via-fuchsia-600/15 to-surface-elevated p-4 text-left shadow-[0_8px_28px_-8px_rgba(167,139,250,0.55)] transition-all duration-300 hover:border-violet-300/80"
        aria-label="Área Diversão — abrir jogos"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            background:
              "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.12) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "arena-shimmer 2.5s ease-in-out infinite",
          }}
        />

        <div className="relative flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-violet-500/25 ring-2 ring-violet-400/60"
          >
            <Gamepad2 size={32} className="text-violet-300" strokeWidth={2.25} />
          </motion.div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-foreground">
                Área Diversão
              </span>
              <span className="rounded-full bg-[#58cc02] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#0f1a08]">
                Abrir
              </span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-foreground">
                Arcade
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-snug text-foreground/70">
              Jogos online para o intervalo · sem XP da Arena
            </p>
          </div>

          <div className="h-3 w-3 shrink-0 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
        </div>
      </Link>
    </motion.div>
  );
}
