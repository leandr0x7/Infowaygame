"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { feedbackSpring } from "@/lib/motion/presets";
import { labelDueloDificuldade } from "@/types/arena-duelo";
import type { ConvitePayload } from "@/types/arena-duelo";
import { createClient } from "@/lib/supabase/client";
import {
  avisoApostaInsuficiente,
  parseDueloApostaSaldo,
} from "@/lib/gamification/duelo-aposta";

interface ConviteDueloModalProps {
  convite: ConvitePayload | null;
  onAceitar: () => void;
  onRecusar: () => void;
  loading?: boolean;
  erro?: string;
}

export function ConviteDueloModal({
  convite,
  onAceitar,
  onRecusar,
  loading,
  erro,
}: ConviteDueloModalProps) {
  const [segundos, setSegundos] = useState(30);
  const [avisoSaldo, setAvisoSaldo] = useState("");
  const aposta = Math.max(0, convite?.aposta_pa ?? 0);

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

  useEffect(() => {
    if (!convite || aposta <= 0) {
      setAvisoSaldo("");
      return;
    }
    let cancelled = false;
    const supabase = createClient();
    void supabase
      .rpc("obter_duelo_aposta_saldo", { p_oponente_id: convite.de_id })
      .then(({ data }) => {
        if (cancelled) return;
        const aviso = avisoApostaInsuficiente(
          aposta,
          parseDueloApostaSaldo(data),
          "aceitar"
        );
        setAvisoSaldo(aviso ?? "");
      });
    return () => {
      cancelled = true;
    };
  }, [convite, aposta]);

  const bloqueadoPorSaldo = avisoSaldo.length > 0;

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
              {aposta > 0 ? (
                <div className="w-full rounded-xl border-2 border-amber-400/70 bg-amber-500/15 px-3 py-3">
                  <p className="text-base font-black tracking-wide text-amber-300">
                    VALENDO {aposta} PA
                  </p>
                  <p className="mt-0.5 text-xs text-amber-100/90">
                    Quem ganhar leva esses pontos do amigo no ranking.
                  </p>
                </div>
              ) : null}
              {avisoSaldo ? (
                <p className="w-full rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400">
                  {avisoSaldo}
                </p>
              ) : null}
              {erro && !avisoSaldo ? (
                <p className="w-full rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400">
                  {erro}
                </p>
              ) : null}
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
                  disabled={loading || segundos <= 0 || bloqueadoPorSaldo}
                >
                  {loading
                    ? "Preparando..."
                    : bloqueadoPorSaldo
                      ? "Sem PA suficiente"
                      : aposta > 0
                        ? `Aceitar valendo ${aposta} PA`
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
