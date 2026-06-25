"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { staggerContainer, bounceIn, scaleTap } from "@/lib/motion/presets";
import type { TrilhaResumo } from "@/lib/data/learn-core";

interface TrilhaListProps {
  trilhas: TrilhaResumo[];
  onSelect: (slug: string) => void;
}

export function TrilhaList({ trilhas, onSelect }: TrilhaListProps) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Aprender</h1>
        <p className="text-sm text-muted mt-1">
          Escolha uma trilha para ver o caminho de lições
        </p>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-3"
      >
        {trilhas.map((t) => {
          const done = t.percentual >= 100;
          return (
            <motion.div key={t.id} variants={bounceIn}>
              <motion.button
                type="button"
                {...scaleTap}
                onClick={() => onSelect(t.slug)}
                className="flex w-full items-center gap-4 rounded-2xl border border-surface-border bg-surface-elevated p-4 text-left transition-colors hover:border-accent/50 hover:bg-accent/5"
              >
                <span className="text-4xl leading-none shrink-0">
                  {t.ilustracao ?? "📘"}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold leading-tight">{t.nome}</p>
                    {done && (
                      <span className="text-xs font-bold text-green-400 shrink-0">
                        ✓ Completa
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-border">
                    <motion.div
                      className={`h-full rounded-full ${done ? "bg-green-500" : "bg-accent"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${t.percentual}%` }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    {t.licoes_concluidas}/{t.total_licoes} lições · {t.percentual}%
                  </p>
                </div>
                <ChevronRight size={20} className="text-muted shrink-0" />
              </motion.button>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
