"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Lock, Trophy } from "@/lib/icons/game";
import { ChevronRight } from "lucide-react";
import { staggerContainer, bounceIn, scaleTap } from "@/lib/motion/presets";
import {
  FASE1_TRILHA_SLUGS,
  INFORMATICA_AVANCADA_SLUG,
} from "@/lib/quiz/fase1-slugs";
import type { TrilhaResumo } from "@/lib/data/learn-core";
import { PedidoLiberacaoConcurso } from "@/components/learn/PedidoLiberacaoConcurso";

interface TrilhaListProps {
  trilhas: TrilhaResumo[];
  onSelect: (slug: string) => void;
  /** Veio do aviso (?foco=concurso): desce até a Informática Concurso e destaca. */
  focoConcurso?: boolean;
}

function isAvancada(t: TrilhaResumo) {
  return t.slug === INFORMATICA_AVANCADA_SLUG;
}

export function TrilhaList({ trilhas, onSelect, focoConcurso }: TrilhaListProps) {
  const concursoRef = useRef<HTMLDivElement>(null);
  const [destaque, setDestaque] = useState(false);

  useEffect(() => {
    if (!focoConcurso) return;
    // Espera a lista entrar (animação) e desce suave até o cartão
    const t1 = setTimeout(() => {
      concursoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setDestaque(true);
    }, 650);
    const t2 = setTimeout(() => setDestaque(false), 4500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [focoConcurso]);
  const anel = destaque ? "rounded-2xl ring-4 ring-amber-300/80 ring-offset-2 ring-offset-background animate-pulse" : "";
  const essenciais = trilhas.filter((t) => !t.locked && !isAvancada(t));
  const avancadaUnlocked = trilhas.find((t) => !t.locked && isAvancada(t));
  const avancadaLocked = trilhas.find((t) => t.locked && isAvancada(t));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Trilhas essenciais</h1>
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
        {essenciais.map((t) => {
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
                  <p className="mt-1.5 text-xs text-muted tabular-nums">
                    {t.percentual}%
                  </p>
                </div>
                <ChevronRight size={20} className="text-muted shrink-0" />
              </motion.button>
            </motion.div>
          );
        })}

        {avancadaUnlocked && (
          <motion.div key={avancadaUnlocked.id} variants={bounceIn} ref={concursoRef} className={anel}>
            <motion.button
              type="button"
              {...scaleTap}
              onClick={() => onSelect(avancadaUnlocked.slug)}
              className="trilha-avancada-unlocked relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border-2 border-red-500/70 bg-gradient-to-br from-red-950/50 via-surface-elevated to-orange-950/40 p-4 text-left"
            >
              <div className="trilha-avancada-shimmer pointer-events-none absolute inset-0 opacity-30" />
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-3xl leading-none trilha-avancada-icon-glow">
                {avancadaUnlocked.ilustracao ?? "🔥"}
              </span>
              <div className="relative flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold leading-tight text-red-100">
                    {avancadaUnlocked.nome}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-300 ring-1 ring-red-400/40">
                    <Trophy size={10} />
                    Desbloqueado
                  </span>
                </div>
                {avancadaUnlocked.descricao && (
                  <p className="mt-1.5 text-xs leading-relaxed text-red-200/80 line-clamp-2">
                    {avancadaUnlocked.descricao}
                  </p>
                )}
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-red-950/60">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${avancadaUnlocked.percentual}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-red-300/70 tabular-nums">
                  {avancadaUnlocked.percentual}%
                </p>
              </div>
              <Flame
                size={22}
                className="relative shrink-0 text-red-400 trilha-avancada-icon-glow"
              />
            </motion.button>
          </motion.div>
        )}

        {avancadaLocked && (
          <motion.div key={avancadaLocked.id} variants={bounceIn} ref={concursoRef} className={anel}>
            <div
              className="trilha-avancada-locked relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border-2 border-red-500/40 bg-gradient-to-br from-red-950/30 via-surface-elevated/80 to-surface-elevated/60 p-4 text-left"
              aria-disabled
            >
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-3xl leading-none grayscale-[30%]">
                {avancadaLocked.ilustracao ?? "🔥"}
              </span>
              <div className="relative flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-bold leading-tight text-red-200/90">
                    {avancadaLocked.nome}
                  </p>
                  <Lock size={14} className="text-red-400/70 shrink-0" />
                </div>
                {avancadaLocked.descricao && (
                  <p className="mt-1.5 text-xs leading-relaxed text-red-200/60 line-clamp-3">
                    {avancadaLocked.descricao}
                  </p>
                )}
                <p className="mt-2 text-xs text-muted leading-relaxed">
                  Conclua 100% das {FASE1_TRILHA_SLUGS.length} trilhas essenciais
                  (IPD, Windows, Segurança, Word, Excel, PowerPoint e Workspace)
                  para desbloquear.
                </p>
                <PedidoLiberacaoConcurso />
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
