"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Dumbbell, Swords, Trophy, type AppIcon } from "@/lib/icons/game";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { getPatente } from "@/lib/gamification/patentes";
import { springBounce } from "@/lib/motion/presets";
import { useProfile } from "@/hooks/useProfile";

export type ModoArena = "competicao" | "treino" | "duelo";

interface ModoConfig {
  key: ModoArena;
  href: string;
  label: string;
  subtitle: string;
  badge?: string;
  icon: AppIcon;
  glowClass: string;
  gradient: string;
  iconRing: string;
  iconColor: string;
  dotActive: string;
  /** Borda/sombra no modo featured (hub). */
  featuredBorder: string;
  featuredShadow: string;
  /** Usa ícone da patente do jogador no lugar do ícone fixo. */
  usePatenteIcon?: boolean;
}

const MODOS: ModoConfig[] = [
  {
    key: "competicao",
    href: "/pratica/competicao",
    label: "Competição",
    subtitle: "Ranking da temporada · até 3 rodadas por dia",
    badge: "Arena",
    icon: Trophy,
    glowClass: "arena-mode-glow-patente",
    gradient:
      "from-[rgba(var(--arena-patente-rgb),0.35)] via-[rgba(var(--arena-patente-rgb),0.12)] to-surface-elevated",
    iconRing: "bg-yellow-400/25 ring-2 ring-yellow-400/60",
    iconColor: "text-yellow-400",
    dotActive:
      "bg-[rgb(var(--arena-patente-rgb))] shadow-[0_0_10px_rgba(var(--arena-patente-rgb),0.8)]",
    featuredBorder: "border-[rgba(var(--arena-patente-rgb),0.7)]",
    featuredShadow:
      "shadow-[0_8px_28px_-8px_rgba(var(--arena-patente-rgb),0.55)]",
    usePatenteIcon: true,
  },
  {
    key: "treino",
    href: "/pratica/treino",
    label: "Treino",
    subtitle: "Prática livre · aqueça antes de competir",
    badge: "Sem ranking",
    icon: Dumbbell,
    glowClass: "arena-mode-glow-green",
    gradient: "from-[#58cc02]/35 via-emerald-500/15 to-surface-elevated",
    iconRing: "bg-[#58cc02]/25 ring-2 ring-[#58cc02]/60",
    iconColor: "text-[#58cc02]",
    dotActive: "bg-[#58cc02] shadow-[0_0_10px_rgba(88,204,2,0.8)]",
    featuredBorder: "border-[#58cc02]/70",
    featuredShadow: "shadow-[0_8px_28px_-8px_rgba(88,204,2,0.55)]",
  },
  {
    key: "duelo",
    href: "/pratica/duelo",
    label: "Duelo",
    subtitle: "Desafie amigos · PvP em tempo real",
    badge: "Amigos",
    icon: Swords,
    glowClass: "arena-mode-glow-duel",
    gradient: "from-fuchsia-500/35 via-violet-600/15 to-surface-elevated",
    iconRing: "bg-fuchsia-500/25 ring-2 ring-fuchsia-400/60",
    iconColor: "text-fuchsia-400",
    dotActive: "bg-fuchsia-400 shadow-[0_0_10px_rgba(192,132,252,0.8)]",
    featuredBorder: "border-fuchsia-400/70",
    featuredShadow: "shadow-[0_8px_28px_-8px_rgba(192,132,252,0.55)]",
  },
];

interface ArenaModeSelectorProps {
  /** Rota ativa (ex.: na hub, nenhuma) */
  activeModo?: ModoArena | null;
  pontosTemporada?: number;
  isTop3Global?: boolean;
}

export function ArenaModeSelector({
  activeModo = null,
  pontosTemporada = 0,
  isTop3Global = false,
}: ArenaModeSelectorProps) {
  const pathname = usePathname();
  const { profile } = useProfile();
  const semLimite =
    profile?.role === "teacher" || profile?.role === "admin";
  const onHub = pathname === "/pratica";
  const patente = getPatente(pontosTemporada, isTop3Global);

  return (
    <div className="space-y-3">
      {MODOS.map((m, i) => {
        const Icon = m.icon;
        const active =
          activeModo === m.key ||
          pathname === m.href ||
          pathname.startsWith(`${m.href}/`);
        const featured = onHub || active;
        const patenteStyle =
          m.key === "competicao"
            ? ({
                "--arena-patente-rgb": patente.glowRgb,
              } as CSSProperties)
            : undefined;

        return (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, ...springBounce }}
          >
            <Link
              href={m.href}
              style={patenteStyle}
              className={`relative block w-full overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-300 bg-gradient-to-br ${m.gradient} ${
                featured
                  ? `${m.featuredBorder} ${m.glowClass} ${m.featuredShadow} scale-[1.01]`
                  : "border-surface-border hover:border-accent/40 hover:shadow-md"
              }`}
            >
              {featured && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-30"
                  aria-hidden
                  style={{
                    background:
                      "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.12) 50%, transparent 60%)",
                    backgroundSize: "200% 100%",
                    animation: "arena-shimmer 2.5s ease-in-out infinite",
                  }}
                />
              )}

              <div className="relative flex items-center gap-4">
                <motion.div
                  animate={featured ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                  transition={
                    featured
                      ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      : undefined
                  }
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${
                    m.usePatenteIcon
                      ? "border-2 border-[rgba(var(--arena-patente-rgb),0.75)] bg-[rgba(var(--arena-patente-rgb),0.18)] shadow-[0_0_14px_rgba(var(--arena-patente-rgb),0.45)]"
                      : m.iconRing
                  }`}
                >
                  {m.usePatenteIcon ? (
                    <PatenteIcon patente={patente} size="lg" />
                  ) : (
                    <Icon size={32} className={m.iconColor} strokeWidth={2.25} />
                  )}
                </motion.div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold tracking-tight text-foreground">
                      {m.label}
                    </span>
                    {onHub && (
                      <span className="rounded-full bg-[#58cc02] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#0f1a08]">
                        Abrir
                      </span>
                    )}
                    {m.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          featured
                            ? "bg-white/15 text-foreground"
                            : "bg-surface-border/60 text-muted"
                        }`}
                      >
                        {m.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-foreground/70">
                    {m.key === "competicao" && semLimite
                      ? "Ranking da temporada · sem limite de rodadas"
                      : m.subtitle}
                  </p>
                </div>

                <div
                  className={`h-3 w-3 shrink-0 rounded-full transition-all ${
                    featured ? m.dotActive : "bg-surface-border"
                  }`}
                />
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
