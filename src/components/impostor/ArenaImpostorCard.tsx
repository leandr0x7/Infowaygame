"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { VenetianMask } from "lucide-react";
import { useAreasApp } from "@/hooks/useAreasApp";
import { springBounce } from "@/lib/motion/presets";

/** Card do Jogo do Impostor no hub da Arena (some se a área "impostor" estiver bloqueada no painel). */
export function ArenaImpostorCard() {
  const { map, loading } = useAreasApp();
  if (loading || map.impostor) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, ...springBounce }}>
      <Link
        href="/pratica/impostor"
        className="relative block w-full overflow-hidden rounded-2xl border-2 border-red-400/60 bg-gradient-to-br from-red-600/40 via-violet-700/30 to-surface-elevated p-4 text-left shadow-[0_8px_28px_-8px_rgba(239,68,68,0.55)] transition-all duration-300 hover:border-red-300/80"
        aria-label="Jogo do Impostor — jogar"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.14) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "arena-shimmer 3s ease-in-out infinite",
          }}
        />
        <div className="relative flex items-center gap-4">
          <motion.div
            animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-red-950/70 text-red-300 ring-2 ring-red-400/60 shadow-[0_0_18px_rgba(239,68,68,0.45)]"
          >
            <VenetianMask size={38} strokeWidth={2} />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-black tracking-tight text-foreground">Quem é o Impostor?</span>
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white">Jogar</span>
            </div>
            <p className="mt-0.5 text-xs leading-snug text-foreground/70">
              Descubra o impostor entre seus amigos · no mesmo celular ou online
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
