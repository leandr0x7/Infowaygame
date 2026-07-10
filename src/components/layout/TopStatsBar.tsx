"use client";

import { Flame, Volume2, VolumeX } from "lucide-react";
import { useSounds } from "@/contexts/SoundsContext";
import { motion } from "framer-motion";
import { formatXp } from "@/lib/gamification/xp";
import { streakFlameState } from "@/lib/gamification/streak";
import { getPatente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ProfessorPanelLink } from "@/components/layout/ProfessorPanelLink";

interface TopStatsBarProps {
  xp: number;
  streak: number;
  ultimoDiaAtivo?: string | null;
  ultimoGapDias?: number;
  pontosArena?: number;
  posicaoArena?: number | null;
}

export function TopStatsBar({
  xp,
  streak,
  ultimoDiaAtivo = null,
  ultimoGapDias = 0,
  pontosArena = 0,
  posicaoArena = null,
}: TopStatsBarProps) {
  const { enabled, toggle } = useSounds();
  const flames = streakFlameState(streak, ultimoDiaAtivo, ultimoGapDias);
  const orangeLit = streak > 0 && flames.state !== "inactive";
  const blueLit = flames.diasSemEntrar > 0;
  const isTop3 = posicaoArena !== null && posicaoArena <= 3;
  const patente = getPatente(pontosArena, isTop3);

  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <motion.div className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1.5">
        <span className="text-[10px] font-black tracking-wide text-accent">XP</span>
        <AnimatedCounter value={xp} format={formatXp} className="text-sm font-bold" pulseOnChange />
      </motion.div>

      <div
        className={`flex items-center gap-1 rounded-full border px-2 py-1 ${patente.borderClass} ${patente.badgeClass}`}
        title={`Patente ${patente.nome}`}
      >
        <PatenteIcon patente={patente} size="sm" />
        <span className={`text-[10px] font-bold truncate max-w-[5.5rem] ${patente.textClass}`}>
          {patente.nome}
        </span>
      </div>

      <div
        className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-2.5 py-1.5"
        title={flames.message}
      >
        <div className="flex items-center gap-0.5">
          <motion.div
            animate={
              orangeLit
                ? { scale: [flames.orangeScale, flames.orangeScale * 1.1, flames.orangeScale] }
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
            value={streak}
            className={`text-sm font-bold ${orangeLit ? "text-orange-400" : ""}`}
          />
        </div>
        <div className="flex items-center gap-0.5">
          <motion.div
            animate={
              blueLit
                ? { scale: [flames.blueScale, flames.blueScale * 1.15, flames.blueScale] }
                : { scale: flames.blueScale * 0.85 }
            }
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Flame
              size={11}
              className={blueLit ? "text-sky-400" : "text-muted/40"}
              fill={blueLit ? "#38bdf8" : "none"}
            />
          </motion.div>
          {flames.diasSemEntrar > 0 && (
            <AnimatedCounter
              value={flames.diasSemEntrar}
              className="text-sm font-bold text-sky-400"
            />
          )}
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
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
