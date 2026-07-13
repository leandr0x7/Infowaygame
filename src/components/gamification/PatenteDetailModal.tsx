"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { feedbackSpring } from "@/lib/motion/presets";
import {
  descricaoPatente,
  faixaPontosPatente,
  maxPontosPatente,
  proximaPatente,
  type Patente,
} from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";

interface PatenteDetailModalProps {
  patente: Patente | null;
  open: boolean;
  onClose: () => void;
  /** PA atuais do usuário (opcional — mostra progresso na faixa). */
  pontosAtuais?: number;
}

export function PatenteDetailModal({
  patente,
  open,
  onClose,
  pontosAtuais,
}: PatenteDetailModalProps) {
  const proxima = patente ? proximaPatente(patente) : null;
  const max = patente ? maxPontosPatente(patente) : null;
  const naFaixa =
    patente != null &&
    pontosAtuais != null &&
    pontosAtuais >= patente.minPontos &&
    (max == null || pontosAtuais <= max);

  return (
    <AnimatePresence>
      {open && patente && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/60"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="patente-detail-title"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={feedbackSpring}
            className={`fixed left-1/2 top-1/2 z-[81] w-[min(100%-1.5rem,22rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border bg-background p-5 shadow-2xl ${patente.borderClass} ${patente.cardClass}`}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 rounded-full p-1.5 text-muted hover:bg-surface-elevated hover:text-foreground"
              aria-label="Fechar"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center gap-3 pt-1">
              <div
                className={`flex h-28 w-28 items-center justify-center rounded-2xl border bg-surface-elevated/80 ${patente.borderClass}`}
              >
                <PatenteIcon patente={patente} size="xl" />
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted font-semibold">
                  Patente da Arena
                </p>
                <h2
                  id="patente-detail-title"
                  className={`text-xl font-bold ${patente.textClass}`}
                >
                  {patente.nome}
                </h2>
              </div>

              <div className="w-full rounded-xl border border-surface-border bg-surface-elevated/60 px-4 py-3 text-left space-y-2">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted">PA necessários</span>
                  <span className="font-semibold tabular-nums text-right">
                    {faixaPontosPatente(patente)}
                  </span>
                </div>
                {patente.slug !== "desafiante" && (
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted">Mínimo</span>
                    <span className="font-semibold tabular-nums">
                      {patente.minPontos.toLocaleString("pt-BR")} PA
                    </span>
                  </div>
                )}
                {pontosAtuais != null && (
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted">Seus PA</span>
                    <span
                      className={`font-semibold tabular-nums ${
                        naFaixa ? "text-accent" : ""
                      }`}
                    >
                      {pontosAtuais.toLocaleString("pt-BR")} PA
                      {naFaixa ? " · nesta faixa" : ""}
                    </span>
                  </div>
                )}
                {proxima && (
                  <div className="flex justify-between gap-3 text-sm border-t border-surface-border pt-2">
                    <span className="text-muted">Próxima</span>
                    <span className={`font-semibold ${proxima.textClass}`}>
                      {proxima.nome}
                      <span className="text-muted font-normal">
                        {" "}
                        · {proxima.minPontos.toLocaleString("pt-BR")}+
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {descricaoPatente(patente)}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
