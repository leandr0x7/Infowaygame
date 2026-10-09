"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Info } from "@/lib/icons/game";
import { X } from "lucide-react";
import { feedbackSpring } from "@/lib/motion/presets";
import { getPatente } from "@/lib/gamification/patentes";
import { PatentesRankingTable } from "@/components/gamification/PatentesRankingTable";

interface PatentesInfoModalProps {
  pontosAtuais?: number;
  isTop3Global?: number | boolean | null;
}

export function PatentesInfoModal({
  pontosAtuais = 0,
  isTop3Global = false,
}: PatentesInfoModalProps) {
  const [open, setOpen] = useState(false);
  const patenteAtual = getPatente(pontosAtuais, isTop3Global);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Tabela de patentes"
        aria-label="Ver tabela de patentes e pontos"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-surface-border bg-surface-elevated text-muted transition-colors hover:border-accent/40 hover:text-accent"
      >
        <Info size={16} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/60"
              onClick={() => setOpen(false)}
              aria-label="Fechar"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={feedbackSpring}
              className="relative z-10 w-full max-w-[32rem] max-h-[min(90vh,36rem)] overflow-y-auto rounded-2xl border border-surface-border bg-background p-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-bold">Patentes da Arena</h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1 text-muted hover:text-foreground"
                  aria-label="Fechar"
                >
                  <X size={18} />
                </button>
              </div>
              <PatentesRankingTable
                patenteAtual={patenteAtual}
                pontosAtuais={pontosAtuais}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
