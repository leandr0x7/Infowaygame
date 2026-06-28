"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Flame, Info, Shield, X } from "lucide-react";
import { PATENTES, type Patente } from "@/lib/gamification/patentes";
import { feedbackSpring } from "@/lib/motion/presets";

function PatenteTableIcon({ patente }: { patente: Patente }) {
  const px = 16;
  const cls = patente.iconClass;
  if (patente.slug === "desafiante") return <Crown size={px} className={cls} />;
  if (patente.slug === "mestre" || patente.slug === "elite") {
    return <Flame size={px} className={cls} />;
  }
  return <Shield size={px} className={cls} />;
}

function pontosPara(patente: Patente, index: number): string {
  const ranked = PATENTES.filter((p) => p.slug !== "desafiante");
  const next = ranked[index + 1];
  if (patente.slug === "desafiante") {
    return "Top 3 global · 10.000+ PA";
  }
  if (!next || next.slug === "desafiante") {
    return `${patente.minPontos.toLocaleString("pt-BR")}+ PA`;
  }
  return `${patente.minPontos.toLocaleString("pt-BR")} PA`;
}

export function PatentesInfoModal() {
  const [open, setOpen] = useState(false);
  const ranked = PATENTES.filter((p) => p.slug !== "desafiante");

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
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={feedbackSpring}
              className="fixed left-1/2 top-1/2 z-50 w-[min(100%-2rem,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-surface-border bg-surface-elevated p-4 shadow-2xl"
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
              <p className="mb-3 text-xs text-muted">
                Pontos de Arena (PA) acumulados na temporada mensal.
              </p>
              <div className="max-h-72 overflow-y-auto rounded-xl border border-surface-border">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-surface-elevated text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Patente</th>
                      <th className="px-2 py-2 font-semibold">Sigla</th>
                      <th className="px-3 py-2 font-semibold text-right">PA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map((p, i) => (
                      <tr
                        key={p.slug}
                        className={`border-t border-surface-border/60 ${p.cardClass}`}
                      >
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-2 font-medium">
                            <PatenteTableIcon patente={p} />
                            <span className={p.textClass}>{p.nome}</span>
                          </span>
                        </td>
                        <td className="px-2 py-2 font-mono text-xs text-muted">
                          {p.sigla}
                        </td>
                        <td className="px-3 py-2 text-right text-xs tabular-nums text-muted">
                          {pontosPara(p, i)}
                        </td>
                      </tr>
                    ))}
                    <tr className={`border-t border-surface-border/60 ${PATENTES.find((p) => p.slug === "desafiante")!.cardClass}`}>
                      <td className="px-3 py-2">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <PatenteTableIcon patente={PATENTES.find((p) => p.slug === "desafiante")!} />
                          <span className={PATENTES.find((p) => p.slug === "desafiante")!.textClass}>
                            Desafiante
                          </span>
                        </span>
                      </td>
                      <td className="px-2 py-2 font-mono text-xs text-muted">DS</td>
                      <td className="px-3 py-2 text-right text-xs text-muted">
                        Top 3 · 10.000+ PA
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
