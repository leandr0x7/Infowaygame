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
      className={`relative mx-4 my-4 rounded-2xl border p-4 overflow-hidden ${
        isCurrent
          ? "border-accent/50 bg-gradient-to-br from-accent/20 to-surface-elevated shadow-md shadow-accent/10"
          : isDone
            ? "border-green-500/30 bg-green-500/5"
            : "border-surface-border bg-surface-elevated/60 opacity-70"
      }`}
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
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-sm ${
            isDone
              ? "bg-green-500/20 text-green-400"
              : isCurrent
                ? "bg-accent/25 text-accent"
                : "bg-surface-border text-muted"
          }`}
        >
          {isDone ? <Check size={20} /> : isLocked ? <Lock size={18} /> : index + 1}
        </div>
        <div className="flex-1 min-w-0 pr-8">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
            Módulo {index + 1}
          </p>
          <h3 className="font-bold text-sm leading-tight mt-0.5">{modulo.titulo}</h3>
          {modulo.subtitulo && (
            <p className="text-xs text-muted mt-1 line-clamp-2">{modulo.subtitulo}</p>
          )}
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-border">
            <motion.div
              className={`h-full rounded-full ${
                isDone ? "bg-green-500" : "bg-accent"
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${modulo.progressPercent}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <p className="text-[10px] text-muted mt-1">
            {modulo.licoesConcluidas}/{modulo.totalLicoes} lições
          </p>
        </div>
      </div>
    </motion.div>
  );
}
