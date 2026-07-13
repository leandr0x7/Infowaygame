"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "@/lib/icons/game";
import { ChevronRight } from "lucide-react";
import { staggerContainer, bounceIn, scaleTap } from "@/lib/motion/presets";
import type { ModoComputadorSessao } from "@/lib/data/modo-computador";

interface ComputadorSessoesListProps {
  sessoes: ModoComputadorSessao[];
  assuntoNome: string;
}

export function ComputadorSessoesList({
  sessoes,
  assuntoNome,
}: ComputadorSessoesListProps) {
  if (sessoes.length === 0) {
    return (
      <div className="rounded-2xl border border-surface-border bg-surface-elevated p-8 text-center">
        <p className="text-muted">Nenhuma sessão disponível em {assuntoNome} ainda.</p>
        <p className="mt-2 text-xs text-muted">Em breve!</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-3"
    >
      {sessoes.map((s) => {
        const semConteudo = s.total_questoes === 0;
        const concluida = s.status === "completed";

        if (semConteudo) {
          return (
            <motion.div key={s.id} variants={bounceIn}>
              <div className="flex items-center gap-4 rounded-2xl border border-surface-border/60 bg-surface-elevated/50 p-4 opacity-60">
                <span className="text-3xl">{s.ilustracao ?? "⌨️"}</span>
                <div className="flex-1">
                  <p className="font-bold">{s.titulo}</p>
                  <p className="text-xs text-muted mt-1">Em breve</p>
                </div>
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div key={s.id} variants={bounceIn}>
            <motion.div {...scaleTap}>
              <Link
                href={`/aprender/computador/sessao/${s.id}`}
                className={`flex items-center gap-4 rounded-2xl border p-4 transition-colors ${
                  concluida
                    ? "border-green-500/30 bg-green-950/10 hover:border-green-400/50"
                    : "border-sky-500/30 bg-surface-elevated hover:border-sky-400/50"
                }`}
              >
                <span className="text-3xl shrink-0">{s.ilustracao ?? "🖥️"}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold leading-tight">{s.titulo}</p>
                    {concluida && (
                      <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                    )}
                  </div>
                  {s.subtitulo && (
                    <p className="mt-1 text-xs text-muted line-clamp-2">{s.subtitulo}</p>
                  )}
                  <p className="mt-1.5 text-xs text-muted">
                    {s.total_questoes} prática{s.total_questoes !== 1 ? "s" : ""} ·{" "}
                    {s.xp_base} XP base
                    {concluida && s.melhor_nota != null && (
                      <> · melhor: {Math.round(s.melhor_nota)}%</>
                    )}
                  </p>
                </div>
                <ChevronRight size={20} className="text-muted shrink-0" />
              </Link>
            </motion.div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
