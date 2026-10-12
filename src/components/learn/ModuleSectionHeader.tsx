"use client";

import { motion } from "framer-motion";
import { Check, Lock, Rocket } from "@/lib/icons/game";
import type { ModuloPath } from "@/lib/data/learn-core";

interface ModuleSectionHeaderProps {
  modulo: ModuloPath;
  index: number;
}

export function ModuleSectionHeader({ modulo, index }: ModuleSectionHeaderProps) {
  const isCurrent = modulo.status === "in_progress";
  const isDone = modulo.status === "completed";
  const isLocked = modulo.status === "locked";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`relative mx-4 my-4 overflow-hidden rounded-3xl border-2 border-b-[5px] p-4 ${
        isCurrent ? "" : isDone ? "border-green-500/40 bg-green-500/[0.07]" : "border-surface-border bg-surface-elevated/60 opacity-70"
      }`}
      style={
        isCurrent
          ? {
              borderColor: "rgba(var(--trilha-rgb, 88, 204, 2), 0.6)",
              background: "linear-gradient(135deg, rgba(var(--trilha-rgb, 88, 204, 2), 0.28) 0%, rgba(var(--trilha-rgb, 88, 204, 2), 0.08) 60%, var(--surface-elevated) 100%)",
              boxShadow: "0 10px 26px -12px rgba(var(--trilha-rgb, 88, 204, 2), 0.8)",
            }
          : undefined
      }
    >
      {isCurrent && (
        <motion.div
          className="absolute top-3 right-3"
          animate={{ y: [0, -3, 0], rotate: [0, -6, 4, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Rocket size={22} className="text-orange-400" fill="rgba(251,146,60,0.3)" />
        </motion.div>
      )}

      <div className="flex items-start gap-3">
        <div
          className={`font-game flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl ${
            isDone ? "bg-green-500 text-white shadow-[0_0_12px_rgba(74,222,128,0.6)]" : isCurrent ? "text-white" : "bg-surface-border text-muted"
          }`}
          style={isCurrent ? { background: "rgb(var(--trilha-rgb, 88, 204, 2))", boxShadow: "0 0 14px rgba(var(--trilha-rgb, 88, 204, 2), 0.7)" } : undefined}
        >
          {isDone ? <Check size={20} /> : isLocked ? <Lock size={18} /> : index + 1}
        </div>
        <div className="flex-1 min-w-0 pr-8">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
            Módulo {index + 1}
          </p>
          <h3 className="font-game mt-0.5 text-lg leading-tight">{modulo.titulo}</h3>
          {modulo.subtitulo && (
            <p className="text-xs text-muted mt-1 line-clamp-2">{modulo.subtitulo}</p>
          )}
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/30 ring-1 ring-white/10">
            <motion.div
              className={`h-full rounded-full ${isDone ? "bg-green-500" : ""}`}
              style={isDone ? undefined : { background: "rgb(var(--trilha-rgb, 88, 204, 2))" }}
              initial={{ width: 0 }}
              animate={{ width: `${modulo.progressPercent}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <p className="text-[10px] text-muted mt-1 tabular-nums">
            {modulo.progressPercent}%
          </p>
        </div>
      </div>
    </motion.div>
  );
}
