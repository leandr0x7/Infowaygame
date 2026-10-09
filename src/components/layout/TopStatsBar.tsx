"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Store, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Coins, Flame, Lock, LogOut, Volume2, VolumeX } from "@/lib/icons/game";
import { useSounds } from "@/contexts/SoundsContext";
import { signOutAndGoLogin } from "@/lib/auth/sign-out-client";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { nivelConta } from "@/lib/gamification/xp";
import { NivelXpButton } from "@/components/gamification/NivelXpButton";
import { streakFlameState } from "@/lib/gamification/streak";
import { getPatente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { ChatGeralButton } from "@/components/chat/ChatGeralButton";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ProfessorPanelLink } from "@/components/layout/ProfessorPanelLink";
import { MoedaInfoBadge } from "@/components/gamification/MoedaInfoBadge";
import { useNotifications } from "@/hooks/useNotifications";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import { feedbackSpring } from "@/lib/motion/presets";
import { scheduleIdle } from "@/lib/idle";

interface TopStatsBarProps {
  xp: number;
  moedas?: number;
  streak: number;
  role?: string | null;
  ultimoDiaAtivo?: string | null;
  ultimoGapDias?: number;
  pontosArena?: number;
  posicaoArena?: number | null;
}

function StreakChip({
  streak,
  role,
  ultimoDiaAtivo,
  ultimoGapDias,
}: {
  streak: number;
  role?: string | null;
  ultimoDiaAtivo: string | null;
  ultimoGapDias: number;
}) {
  const flames = streakFlameState(
    streak,
    ultimoDiaAtivo,
    ultimoGapDias,
    new Date(),
    role
  );
  const orangeLit = flames.showOrange;
  const blueLit = flames.showBlue;

  return (
    <div
      className="flex shrink-0 items-center gap-1 rounded-full border border-surface-border bg-surface-elevated px-2 py-1"
      title={flames.message}
    >
      {blueLit ? (
        <>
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
        </>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}

export function TopStatsBar({
  xp,
  moedas = 0,
  streak,
  role = null,
  ultimoDiaAtivo = null,
  ultimoGapDias = 0,
  pontosArena = 0,
  posicaoArena = null,
}: TopStatsBarProps) {
  const { enabled, toggle } = useSounds();
  const [notifsOn, setNotifsOn] = useState(false);
  const { unread } = useNotifications({ enabled: notifsOn });
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const lojaBloqueada = useAreaBloqueada("loja");
  const patente = getPatente(pontosArena, posicaoArena);

  useEffect(() => scheduleIdle(() => setNotifsOn(true), 1800), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-1.5 px-3 py-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-2 sm:px-4 sm:py-3">
        {/* Stats — always visible, compact on mobile */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
          <NivelXpButton
            xp={xp}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-surface-border bg-surface-elevated px-2 py-1 sm:gap-1.5 sm:px-2.5 sm:py-1.5"
          >
            <span className="text-[10px] font-black tracking-wide text-accent">
              NV
            </span>
            <AnimatedCounter
              value={nivelConta(xp)}
              className="text-sm font-bold tabular-nums"
              pulseOnChange
            />
          </NivelXpButton>

          <MoedaInfoBadge
            className="shrink-0 rounded-full border border-yellow-400/35 bg-yellow-400/10 px-2 py-1 sm:px-2.5 sm:py-1.5"
            labelSide="bottom"
          >
            <Coins size={16} className="shrink-0" />
            <AnimatedCounter
              value={moedas}
              className="text-sm font-bold text-yellow-300 tabular-nums"
              pulseOnChange
            />
          </MoedaInfoBadge>

          <StreakChip
            streak={streak}
            role={role}
            ultimoDiaAtivo={ultimoDiaAtivo}
            ultimoGapDias={ultimoGapDias}
          />
        </div>

        <div className="flex items-center justify-center gap-1.5 px-0.5 sm:gap-2">
          <span className="inline-flex -translate-x-1.5 sm:-translate-x-2">
            <ChatGeralButton />
          </span>
          <PatenteTrigger
            patente={patente}
            pontosAtuais={pontosArena}
            className="inline-flex shrink-0 items-center justify-center rounded-full p-0.5 hover:bg-surface-elevated"
          >
            <PatenteIcon patente={patente} size="md" />
          </PatenteTrigger>
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center justify-end gap-2 sm:flex">
          <Link
            href="/loja"
            className={
              lojaBloqueada
                ? "relative inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-muted/70 opacity-70 transition-colors hover:bg-surface-elevated"
                : "inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-yellow-300 transition-colors hover:bg-yellow-400/10 hover:text-yellow-200"
            }
            title={lojaBloqueada ? "Loja temporariamente indisponível" : "Loja"}
            aria-label={
              lojaBloqueada ? "Loja temporariamente indisponível" : "Abrir loja"
            }
          >
            <span className="relative inline-flex">
              <Store size={18} strokeWidth={2.25} />
              {lojaBloqueada && (
                <Lock
                  size={10}
                  className="absolute -bottom-0.5 -right-0.5 text-muted"
                  aria-hidden
                />
              )}
            </span>
            <span className="text-xs font-bold">Loja</span>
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
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            aria-label="Sair da conta"
            title="Sair da conta"
            className="rounded-full p-2 text-muted transition-colors hover:bg-surface-elevated hover:text-foreground"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Mobile overflow */}
        <div className="flex items-center justify-end sm:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Mais opções"
            aria-expanded={menuOpen}
            className="relative flex size-9 items-center justify-center rounded-full border border-surface-border bg-surface-elevated text-muted transition-colors hover:text-foreground"
          >
            <MoreHorizontal size={18} strokeWidth={2.5} />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-red-500 px-0.5 text-[9px] font-bold text-white">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Fechar menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bottom-sheet-backdrop bg-black/50 sm:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Menu rápido"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={feedbackSpring}
              className="bottom-sheet mx-auto max-w-lg rounded-t-3xl border border-surface-border bg-surface-elevated p-4 pb-6 shadow-2xl sm:hidden"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-sm font-bold">Menu</p>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full p-1.5 text-muted hover:bg-background hover:text-foreground"
                  aria-label="Fechar"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1">
                <Link
                  href="/notificacoes"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-background"
                >
                  <span className="relative flex size-9 items-center justify-center rounded-full bg-surface-border">
                    <Bell
                      size={18}
                      className={unread > 0 ? "text-accent" : "text-muted"}
                    />
                    {unread > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                        {unread > 9 ? "9+" : unread}
                      </span>
                    )}
                  </span>
                  <span className="flex-1">Notificações</span>
                </Link>

                <Link
                  href="/loja"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-background"
                >
                  <span
                    className={`relative flex size-9 items-center justify-center rounded-full ${
                      lojaBloqueada
                        ? "bg-surface-border text-muted"
                        : "bg-yellow-400/15 text-yellow-300"
                    }`}
                  >
                    <Store size={18} />
                    {lojaBloqueada && (
                      <Lock
                        size={10}
                        className="absolute bottom-1 right-1 text-muted"
                      />
                    )}
                  </span>
                  <span className="flex-1">
                    Loja
                    {lojaBloqueada && (
                      <span className="mt-0.5 block text-[11px] font-normal text-muted">
                        Temporariamente indisponível
                      </span>
                    )}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={toggle}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-background"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-surface-border text-muted">
                    {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  </span>
                  <span className="flex-1">
                    {enabled ? "Sons ligados" : "Sons desligados"}
                  </span>
                  <span className="text-[11px] text-muted">
                    {enabled ? "Toque para silenciar" : "Toque para ativar"}
                  </span>
                </button>

                <ProfessorPanelLink
                  variant="menu"
                  onNavigate={() => setMenuOpen(false)}
                />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setLogoutOpen(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-300 transition-colors hover:bg-background"
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-red-500/15 text-red-300">
                    <LogOut size={18} />
                  </span>
                  <span className="flex-1">Sair da conta</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={logoutOpen}
        title="Sair da conta?"
        message="Tem certeza que deseja sair? Você precisará fazer login novamente para continuar."
        confirmLabel="Sair"
        cancelLabel="Continuar"
        loading={loggingOut}
        onCancel={() => {
          if (!loggingOut) setLogoutOpen(false);
        }}
        onConfirm={() => {
          setLoggingOut(true);
          void signOutAndGoLogin();
        }}
      />
    </>
  );
}
