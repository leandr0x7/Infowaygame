"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GraduationCap, Lock, Monitor, type AppIcon } from "@/lib/icons/game";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { springBounce } from "@/lib/motion/presets";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

export type ModoAprender = "trilhas" | "computador";

interface ModoConfig {
  key: ModoAprender;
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
  locked?: boolean;
  /** Destaque forte no hub (ação principal disponível) */
  featured?: boolean;
}

const MODOS: ModoConfig[] = [
  {
    key: "trilhas",
    href: "/aprender/trilhas",
    label: "Trilhas essenciais",
    subtitle: "7 trilhas + Informática Avançada · progresso sequencial",
    icon: GraduationCap,
    glowClass: "arena-mode-glow-green",
    gradient: "from-[#58cc02]/35 via-emerald-500/15 to-surface-elevated",
    iconRing: "bg-[#58cc02]/25 ring-2 ring-[#58cc02]/60",
    iconColor: "text-[#58cc02]",
    dotActive: "bg-[#58cc02] shadow-[0_0_10px_rgba(88,204,2,0.8)]",
    featured: true,
  },
  {
    key: "computador",
    href: "/aprender/computador",
    label: "Computador Online",
    subtitle: "Atividades no simulador e Word Online",
    icon: Monitor,
    glowClass: "arena-mode-glow-duel",
    gradient: "from-sky-500/25 via-indigo-600/10 to-surface-elevated",
    iconRing: "bg-sky-500/25 ring-2 ring-sky-400/50",
    iconColor: "text-sky-300",
    dotActive: "bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]",
  },
];

interface AprenderModeSelectorProps {
  activeModo?: ModoAprender | null;
}

export function AprenderModeSelector({ activeModo = null }: AprenderModeSelectorProps) {
  const pathname = usePathname();
  const onHub = pathname === "/aprender";
  const computadorBloqueado = useAreaBloqueada("computador_online");

  return (
    <div className="space-y-3">
      {MODOS.map((m, i) => {
        const locked = m.key === "computador" ? computadorBloqueado : Boolean(m.locked);
        const badge = locked ? "Em breve" : m.badge;
        const Icon = m.icon;
        const active =
          !locked &&
          (activeModo === m.key ||
            pathname === m.href ||
            pathname.startsWith(`${m.href}/`));
        const featured = Boolean(m.featured && !locked && (active || onHub));

        const cardClass = `relative block w-full overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-300 bg-gradient-to-br ${m.gradient} ${
          locked
            ? "border-dashed border-surface-border/50 opacity-50 grayscale-[0.35] cursor-not-allowed"
            : featured
              ? `border-[#58cc02]/70 ${m.glowClass} shadow-[0_8px_28px_-8px_rgba(88,204,2,0.55)] scale-[1.01]`
              : active
                ? `border-transparent ${m.glowClass} scale-[1.02]`
                : "border-surface-border hover:border-[#58cc02]/40 hover:shadow-md"
        }`;

        const content = (
          <div className="relative flex items-center gap-4">
            <motion.div
              animate={
                featured
                  ? { scale: [1, 1.07, 1] }
                  : active
                    ? { scale: [1, 1.06, 1] }
                    : { scale: 1 }
              }
              transition={
                featured || active
                  ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${m.iconRing}`}
            >
              {locked ? (
                <Lock size={28} className="text-muted" strokeWidth={2.25} />
              ) : (
                <Icon size={32} className={m.iconColor} strokeWidth={2.25} />
              )}
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-lg font-bold tracking-tight ${
                    featured ? "text-foreground" : locked ? "text-muted" : ""
                  }`}
                >
                  {m.label}
                </span>
                {featured && (
                  <span className="rounded-full bg-[#58cc02] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#0f1a08]">
                    Abrir
                  </span>
                )}
                {badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      locked
                        ? "bg-surface-border/50 text-muted"
                        : active
                          ? "bg-white/15 text-foreground"
                          : "bg-surface-border/60 text-muted"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </div>
              <p
                className={`mt-0.5 text-xs leading-snug ${
                  featured ? "text-foreground/70" : "text-muted"
                }`}
              >
                {m.subtitle}
              </p>
            </div>

            <div
              className={`h-3 w-3 shrink-0 rounded-full transition-all ${
                featured || active ? m.dotActive : "bg-surface-border"
              }`}
            />
          </div>
        );

        return (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, ...springBounce }}
          >
            {locked ? (
              <div
                className={cardClass}
                aria-disabled="true"
                title="Computador Online temporariamente bloqueado"
              >
                {content}
              </div>
            ) : (
              <Link href={m.href} className={cardClass}>
                {content}
              </Link>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

export function AprenderBackLink({
  label = "Voltar ao Aprender",
  href = "/aprender",
  confirmLeave = false,
  confirmMessage = "Sair da lição agora? Seu progresso parcial fica salvo para retomar depois.",
}: {
  label?: string;
  href?: string;
  confirmLeave?: boolean;
  confirmMessage?: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const className =
    "inline-flex items-center gap-1.5 min-w-[10rem] py-3 pr-8 text-sm text-muted hover:text-accent transition-colors";

  if (confirmLeave) {
    return (
      <>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className={className}
        >
          ← {label}
        </button>
        <ConfirmDialog
          open={confirmOpen}
          message={confirmMessage}
          confirmLabel="Sair"
          cancelLabel="Continuar lição"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            router.push(href);
          }}
        />
      </>
    );
  }

  return (
    <Link href={href} className={className}>
      ← {label}
    </Link>
  );
}
