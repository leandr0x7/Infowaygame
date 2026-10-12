"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Flame, Lock, Play, Trophy } from "@/lib/icons/game";
import { TrilhaIcone, temaTrilha } from "@/components/learn/TrilhaVisual";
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
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-game texto-jogo text-3xl uppercase italic leading-none">Trilhas</h1>
          <p className="mt-1 text-sm text-muted">Escolha uma trilha e siga o caminho de lições</p>
        </div>
        <span className="shrink-0 rounded-full bg-surface-elevated px-3 py-1 text-xs font-bold text-muted ring-1 ring-surface-border">
          <b className="text-foreground">{essenciais.filter((t) => t.percentual >= 100).length}</b>/{essenciais.length} completas
        </span>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-3"
      >
        {essenciais.map((t) => {
          const done = t.percentual >= 100;
          const tema = temaTrilha(t.slug);
          return (
            <motion.div key={t.id} variants={bounceIn}>
              <motion.button
                type="button"
                {...scaleTap}
                onClick={() => onSelect(t.slug)}
                className="group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border-2 border-b-[6px] p-4 text-left transition-transform hover:-translate-y-0.5"
                style={{
                  borderColor: `rgba(${tema.rgb},0.45)`,
                  borderBottomColor: `rgba(${tema.rgb},0.8)`,
                  background: `linear-gradient(135deg, rgba(${tema.rgb},0.24) 0%, rgba(${tema.rgb},0.06) 55%, var(--surface-elevated) 100%)`,
                }}
              >
                <span
                  className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full blur-2xl"
                  style={{ background: `rgba(${tema.rgb},0.25)` }}
                  aria-hidden
                />
                <TrilhaIcone slug={t.slug} size={60} />
                <div className="relative min-w-0 flex-1">
                  <p className="font-game text-xl leading-tight">{t.nome}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-muted tabular-nums">
                    {t.licoes_concluidas}/{t.total_licoes} lições
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-black/30 ring-1 ring-white/10">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: done ? "linear-gradient(90deg,#4ade80,#16a34a)" : `linear-gradient(90deg, ${tema.de}, ${tema.ate})`,
                          boxShadow: `0 0 8px rgba(${done ? "74,222,128" : tema.rgb},0.7)`,
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(t.percentual, 2)}%` }}
                        transition={{ duration: 0.7 }}
                      />
                    </div>
                    <span className="font-game w-10 text-right text-sm tabular-nums">{t.percentual}%</span>
                  </div>
                </div>
                {done ? (
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-500 text-white shadow-[0_0_12px_rgba(74,222,128,0.7)]">
                    <Check size={20} />
                  </span>
                ) : (
                  <span
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-b-[3px] text-white transition-transform group-active:translate-y-0.5"
                    style={{ background: `linear-gradient(180deg, ${tema.de}, ${tema.ate})`, borderBottomColor: tema.ate }}
                  >
                    <Play size={16} fill="currentColor" />
                  </span>
                )}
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
              <span className="relative shrink-0 trilha-avancada-icon-glow">
                <TrilhaIcone slug={avancadaUnlocked.slug} size={60} />
              </span>
              <div className="relative flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-game text-xl leading-tight text-red-100">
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
              <span className="relative shrink-0">
                <TrilhaIcone slug={avancadaLocked.slug} size={60} apagado />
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
