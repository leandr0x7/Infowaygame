"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { GraduationCap, Monitor, type LucideIcon } from "lucide-react";
import { springBounce } from "@/lib/motion/presets";

export type ModoAprender = "trilhas" | "computador";

interface ModoConfig {
  key: ModoAprender;
  href: string;
  label: string;
  subtitle: string;
  badge?: string;
  icon: LucideIcon;
  glowClass: string;
  gradient: string;
  iconRing: string;
  iconColor: string;
  dotActive: string;
}

const MODOS: ModoConfig[] = [
  {
    key: "trilhas",
    href: "/aprender/trilhas",
    label: "Trilhas essenciais",
    subtitle: "7 trilhas + Informática Avançada · progresso sequencial",
    icon: GraduationCap,
    glowClass: "arena-mode-glow-green",
    gradient: "from-[#58cc02]/25 via-emerald-600/10 to-surface-elevated",
    iconRing: "bg-[#58cc02]/20 ring-2 ring-[#58cc02]/45",
    iconColor: "text-[#58cc02]",
    dotActive: "bg-[#58cc02] shadow-[0_0_10px_rgba(88,204,2,0.8)]",
  },
  {
    key: "computador",
    href: "/aprender/computador",
    label: "Computador Online",
    subtitle: "Simule Windows e teclado no celular · prática por assunto",
    badge: "Simulação",
    icon: Monitor,
    glowClass: "arena-mode-glow-duel",
    gradient: "from-sky-500/25 via-indigo-600/10 to-surface-elevated",
    iconRing: "bg-sky-500/20 ring-2 ring-sky-400/50",
    iconColor: "text-sky-400",
    dotActive: "bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]",
  },
];

interface AprenderModeSelectorProps {
  activeModo?: ModoAprender | null;
}

export function AprenderModeSelector({ activeModo = null }: AprenderModeSelectorProps) {
  const pathname = usePathname();

  return (
    <div className="space-y-3">
      {MODOS.map((m, i) => {
        const Icon = m.icon;
        const active =
          activeModo === m.key ||
          pathname === m.href ||
          pathname.startsWith(`${m.href}/`);

        return (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, ...springBounce }}
          >
            <Link
              href={m.href}
              className={`relative block w-full overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-300 bg-gradient-to-br ${m.gradient} ${
                active
                  ? `border-transparent ${m.glowClass} scale-[1.02]`
                  : "border-surface-border/80 opacity-85 hover:opacity-100 hover:border-surface-border"
              }`}
            >
              <div className="relative flex items-center gap-4">
                <motion.div
                  animate={active ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                  transition={
                    active
                      ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      : undefined
                  }
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${m.iconRing}`}
                >
                  <Icon size={32} className={m.iconColor} strokeWidth={2.25} />
                </motion.div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold tracking-tight">{m.label}</span>
                    {m.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          active
                            ? "bg-white/15 text-foreground"
                            : "bg-surface-border/60 text-muted"
                        }`}
                      >
                        {m.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted leading-snug">{m.subtitle}</p>
                </div>

                <div
                  className={`h-3 w-3 shrink-0 rounded-full transition-all ${
                    active ? m.dotActive : "bg-surface-border"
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

export function AprenderBackLink({ label = "Voltar ao Aprender" }: { label?: string }) {
  return (
    <Link
      href="/aprender"
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors"
    >
      ← {label}
    </Link>
  );
}
