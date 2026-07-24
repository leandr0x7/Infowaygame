"use client";

import Link from "next/link";
import { Store } from "lucide-react";
import { Coins, Flame, Lock, Volume2, VolumeX } from "@/lib/icons/game";
import { useSounds } from "@/contexts/SoundsContext";
import { motion } from "framer-motion";
import { formatXp } from "@/lib/gamification/xp";
import { streakFlameState } from "@/lib/gamification/streak";
import { getPatente } from "@/lib/gamification/patentes";
import { LOJA_BLOQUEADA } from "@/lib/config/features";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ProfessorPanelLink } from "@/components/layout/ProfessorPanelLink";
import { MoedaInfoBadge } from "@/components/gamification/MoedaInfoBadge";

interface TopStatsBarProps {
  xp: number;
  moedas?: number;
  streak: number;
  ultimoDiaAtivo?: string | null;
  ultimoGapDias?: number;
  pontosArena?: number;
  posicaoArena?: number | null;
}

export function TopStatsBar({
  xp,
  moedas = 0,
  streak,
  ultimoDiaAtivo = null,
  ultimoGapDias = 0,
  pontosArena = 0,
  posicaoArena = null,
}: TopStatsBarProps) {
  const { enabled, toggle } = useSounds();
  const flames = streakFlameState(streak, ultimoDiaAtivo, ultimoGapDias);
  const orangeLit = flames.showOrange;
  const blueLit = flames.showBlue;
  const isTop3 = posicaoArena !== null && posicaoArena <= 3;
  const patente = getPatente(pontosArena, isTop3);

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3">
      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto scrollbar-none">
        <motion.div className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-2.5 py-1.5">
          <span className="text-[10px] font-black tracking-wide text-accent">XP</span>
          <AnimatedCounter value={xp} format={formatXp} className="text-sm font-bold" pulseOnChange />
        </motion.div>

        <MoedaInfoBadge
          className="shrink-0 rounded-full border border-yellow-400/35 bg-yellow-400/10 px-2.5 py-1.5"
          labelSide="bottom"
        >
          <Coins size={18} className="shrink-0" />
          <AnimatedCounter
            value={moedas}
            className="text-sm font-bold text-yellow-300 tabular-nums"
            pulseOnChange
          />
        </MoedaInfoBadge>

        <div
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-2.5 py-1.5"
          title={flames.message}
        >
          {blueLit ? (
            <div className="flex items-center gap-0.5">
              <motion.div
                animate={{
                  scale: [flames.blueScale, flames.blueScale * 1.15, flames.blueScale],
                }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Flame size={14} className="text-sky-400" fill="#38bdf8" />
              </motion.div>
              <AnimatedCounter
                value={flames.diasSemEntrar}
                className="text-sm font-bold min-w-[0.75rem] text-sky-400"
              />
            </div>
          ) : (
            <div className="flex items-center gap-0.5">
              <motion.div
                animate={
                  orangeLit
                    ? {
                        scale: [
                          flames.orangeScale,
                          flames.orangeScale * 1.1,
                          flames.orangeScale,
                        ],
                      }
                    : { scale: flames.orangeScale * 0.85 }
                }
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                <Flame
                  size={14}
                  className={orangeLit ? "text-orange-400" : "text-muted/50"}
                  fill={orangeLit ? "#f97316" : "none"}
                />
              </motion.div>
              <AnimatedCounter
                value={orangeLit ? streak : 0}
                className={`text-sm font-bold ${orangeLit ? "text-orange-400" : "text-muted/40"}`}
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center">
        <PatenteTrigger
          patente={patente}
          pontosAtuais={pontosArena}
          className="inline-flex shrink-0 items-center justify-center rounded-full p-0.5 hover:bg-surface-elevated"
        >
          <PatenteIcon patente={patente} size="md" />
        </PatenteTrigger>
      </div>

      <div className="flex items-center justify-end gap-1.5 sm:gap-2">
        <Link
          href="/loja"
          className={
            LOJA_BLOQUEADA
              ? "relative inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-muted/70 opacity-70 transition-colors hover:bg-surface-elevated"
              : "inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-yellow-300 transition-colors hover:bg-yellow-400/10 hover:text-yellow-200"
          }
          title={
            LOJA_BLOQUEADA ? "Loja temporariamente indisponível" : "Loja"
          }
          aria-label={
            LOJA_BLOQUEADA
              ? "Loja temporariamente indisponível"
              : "Abrir loja"
          }
        >
          <span className="relative inline-flex">
            <Store size={18} strokeWidth={2.25} />
            {LOJA_BLOQUEADA && (
              <Lock
                size={10}
                className="absolute -bottom-0.5 -right-0.5 text-muted"
                aria-hidden
              />
            )}
          </span>
          <span className="hidden text-xs font-bold sm:inline">Loja</span>
        </Link>
        <ProfessorPanelLink />
        <button
          type="button"
          onClick={toggle}
          aria-label={enabled ? "Desativar sons" : "Ativar sons"}
          className="rounded-full p-2 text-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
        >
          {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <NotificationBell />
      </div>
    </div>
  );
}
