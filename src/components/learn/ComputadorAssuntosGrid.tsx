"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { staggerContainer, bounceIn, scaleTap } from "@/lib/motion/presets";
import type { ModoComputadorAssunto } from "@/lib/data/modo-computador";

interface ComputadorAssuntosGridProps {
  assuntos: ModoComputadorAssunto[];
}

export function ComputadorAssuntosGrid({ assuntos }: ComputadorAssuntosGridProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-3"
    >
      {assuntos.map((a) => {
        const emBreve = a.total_sessoes === 0;
        const done = a.percentual >= 100 && !emBreve;

        return (
          <motion.div key={a.id} variants={bounceIn}>
            {emBreve ? (
              <div
                className="flex w-full items-center gap-4 rounded-2xl border border-surface-border/60 bg-surface-elevated/50 p-4 opacity-60"
                aria-disabled
              >
                <span className="text-4xl leading-none shrink-0 grayscale">{a.icone}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold leading-tight">{a.nome}</p>
                  <p className="mt-1 text-xs text-muted">Em breve</p>
                </div>
              </div>
            ) : (
              <motion.div {...scaleTap}>
                <Link
                  href={`/aprender/computador/${a.trilha_slug}`}
                  className="flex w-full items-center gap-4 rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-950/20 via-surface-elevated to-indigo-950/10 p-4 transition-colors hover:border-sky-400/50"
                >
                  <span className="text-4xl leading-none shrink-0">{a.icone}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold leading-tight text-sky-50">{a.nome}</p>
                      {done && (
                        <span className="text-xs font-bold text-green-400 shrink-0">
                          ✓ Completo
                        </span>
                      )}
                    </div>
                    {a.descricao && (
                      <p className="mt-1 text-xs text-sky-200/60 line-clamp-2">{a.descricao}</p>
                    )}
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-sky-950/40">
                      <motion.div
                        className={`h-full rounded-full ${done ? "bg-green-500" : "bg-gradient-to-r from-sky-500 to-indigo-400"}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${a.percentual}%` }}
                        transition={{ duration: 0.6 }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-sky-300/60">
                      {a.sessoes_concluidas}/{a.total_sessoes} sessões · {a.percentual}%
                    </p>
                  </div>
                  <ChevronRight size={20} className="text-sky-400 shrink-0" />
                </Link>
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
}
