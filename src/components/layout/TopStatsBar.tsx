"use client";



import { Flame, Code2, Volume2, VolumeX } from "lucide-react";
import { useSounds } from "@/contexts/SoundsContext";

import { motion } from "framer-motion";

import { formatXp } from "@/lib/gamification/xp";

import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ProfessorPanelLink } from "@/components/layout/ProfessorPanelLink";



interface TopStatsBarProps {

  xp: number;

  streak: number;

}



export function TopStatsBar({ xp, streak }: TopStatsBarProps) {
  const { enabled, toggle } = useSounds();

  return (

    <div className="flex items-center gap-2 px-4 py-3">

      <motion.div

        className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1.5"

      >

        <Code2 size={16} className="text-accent" />

        <AnimatedCounter

          value={xp}

          format={formatXp}

          className="text-sm font-bold"

          pulseOnChange

        />

      </motion.div>

      <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1.5">

        <motion.div

          animate={

            streak > 0

              ? {

                  scale: [1, 1.25, 1.1, 1.2, 1],

                  rotate: [0, -8, 6, -4, 0],

                }

              : { scale: 1 }

          }

          transition={

            streak > 0

              ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }

              : undefined

          }

        >

          <Flame

            size={16}

            className={streak > 0 ? "text-yellow-400" : "text-muted"}

            fill={streak > 0 ? "#f97316" : "none"}

            style={

              streak > 0

                ? {

                    filter:

                      "drop-shadow(0 0 5px rgba(251, 146, 60, 0.7)) drop-shadow(0 0 2px rgba(253, 224, 71, 0.5))",

                  }

                : undefined

            }

          />

        </motion.div>

        <AnimatedCounter value={streak} className="text-sm font-bold" />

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

