"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, X } from "lucide-react";
import { Users } from "@/lib/icons/game";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import { useSounds } from "@/contexts/SoundsContext";
import { feedbackSpring } from "@/lib/motion/presets";
import { CLAN_EM_BREVE_MSG } from "@/components/clan/ClanLockedNotice";

export function ClanNavItem() {
  const pathname = usePathname();
  const bloqueado = useAreaBloqueada("clan");
  const { playTap } = useSounds();
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const active = pathname === "/cla" || pathname.startsWith("/cla/");

  if (!bloqueado) {
    return (
      <Link
        href="/cla"
        onClick={() => playTap()}
        className={`relative flex min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 sm:min-w-[60px] sm:px-3 ${
          active ? "text-foreground" : "text-muted hover:text-foreground/80"
        }`}
      >
        <span className="relative flex h-[22px] w-[22px] items-center justify-center">
          <Users size={22} strokeWidth={2.5} className={active ? "text-accent" : ""} />
        </span>
        <span className="text-[10px] font-medium leading-none">Clã</span>
        <span
          className={`absolute bottom-1 h-0.5 w-8 rounded-full bg-accent ${
            active ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden
        />
      </Link>
    );
  }

  const modal =
    mounted &&
    createPortal(
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Fechar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bottom-sheet-backdrop z-[70] bg-black/50"
              onClick={() => setModalOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Clãs em breve"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={feedbackSpring}
              className="bottom-sheet z-[71] mx-auto max-w-lg rounded-t-3xl border border-surface-border bg-surface-elevated p-5 pb-8 shadow-2xl"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-violet-500/15 text-violet-300">
                    <Users size={22} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">Clãs</p>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                      Em breve
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full p-1.5 text-muted hover:bg-background hover:text-foreground"
                  aria-label="Fechar"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-muted">{CLAN_EM_BREVE_MSG}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted/90">
                Pontos do clã: vitórias em duelos contra outros clãs da escola. Duelos
                entre membros do mesmo clã não contam.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="mt-5 w-full rounded-xl bg-accent/15 py-3 text-sm font-bold text-accent hover:bg-accent/25"
              >
                Entendi
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
    );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          playTap();
          setModalOpen(true);
        }}
        className="relative flex min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-muted/80 hover:text-foreground/80 sm:min-w-[60px] sm:px-3"
        aria-label="Clãs — em breve"
      >
        <span className="relative flex h-[22px] w-[22px] items-center justify-center">
          <Users size={22} strokeWidth={2.5} />
          <Lock
            size={10}
            className="absolute -bottom-0.5 -right-1 text-muted"
            aria-hidden
          />
        </span>
        <span className="text-[10px] font-medium leading-none">Clã</span>
      </button>
      {modal}
    </>
  );
}
