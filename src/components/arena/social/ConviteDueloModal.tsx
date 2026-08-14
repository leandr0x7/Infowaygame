"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { feedbackSpring } from "@/lib/motion/presets";
import { labelDueloDificuldade } from "@/types/arena-duelo";
import type { ConvitePayload } from "@/types/arena-duelo";

interface ConviteDueloModalProps {
  convite: ConvitePayload | null;
  onAceitar: () => void;
  onRecusar: () => void;
  loading?: boolean;
}

export function ConviteDueloModal({
  convite,
  onAceitar,
  onRecusar,
  loading,
}: ConviteDueloModalProps) {
  const [segundos, setSegundos] = useState(30);

  useEffect(() => {
    if (!convite) return;
    const tick = () => {
      const restante = Math.max(0, Math.ceil((convite.expira_em - Date.now()) / 1000));
      setSegundos(restante);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [convite]);

  return (
    <AnimatePresence>
      {convite && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bottom-sheet-backdrop bg-black/50 z-[70]"
            onClick={onRecusar}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={feedbackSpring}
            className="bottom-sheet z-[71] mx-auto max-w-lg rounded-t-3xl border border-surface-border bg-surface-elevated p-6 pb-10 shadow-2xl"
          >
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-surface-border" />
            <div className="flex flex-col items-center gap-3 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={feedbackSpring}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/20"
              >
                <Swords className="text-accent" size={32} />
              </motion.div>
              <h2 className="text-xl font-bold">
                {convite.revanche ? "Pedido de revanche!" : "Você foi desafiado!"}
              </h2>
              <p className="text-sm text-muted">
                <span className="font-semibold text-foreground">{convite.de_nome}</span>{" "}
                {convite.revanche ? "quer revanche em" : "quer duelar em"}{" "}
                <span className="font-semibold text-accent">{convite.trilha_nome}</span>
                {convite.dificuldade ? (
                  <>
                    {" "}
                    ·{" "}
                    <span className="font-semibold text-foreground">
                      {labelDueloDificuldade(convite.dificuldade)}
                    </span>
                  </>
                ) : null}
              </p>
              <p className="text-xs text-muted tabular-nums">
                Expira em {segundos}s
              </p>
              <div className="mt-2 flex w-full gap-3">
                <Button
                  fullWidth
                  variant="ghost"
                  onClick={onRecusar}
                  disabled={loading}
                >
                  Recusar
                </Button>
                <Button
                  fullWidth
                  variant="duolingo"
                  onClick={onAceitar}
                  disabled={loading || segundos <= 0}
                >
                  {loading
                    ? "Preparando..."
                    : convite.revanche
                      ? "Aceitar revanche"
                      : "Aceitar duelo"}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
