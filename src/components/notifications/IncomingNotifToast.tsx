"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CrossMark } from "@/lib/icons/game";
import { NotificacaoTypeIcon } from "@/components/notifications/NotificacaoTypeIcon";
import type { Notificacao } from "@/types/database";

interface IncomingNotifToastProps {
  notificacao: Notificacao | null;
  href?: string;
  onDismiss: () => void;
  onOpen?: () => void;
}

const AUTO_DISMISS_MS = 4500;

export function IncomingNotifToast({
  notificacao,
  href,
  onDismiss,
  onOpen,
}: IncomingNotifToastProps) {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const toastKey = notificacao
    ? `${notificacao.id}:${notificacao.created_at}:${notificacao.mensagem}`
    : "";

  useEffect(() => {
    if (!notificacao) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const id = window.setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(id);
  }, [notificacao, toastKey, onDismiss]);

  return (
    <AnimatePresence>
      {visible && notificacao && (
        <motion.div
          key={toastKey}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="pointer-events-auto mx-auto mb-2 flex w-full max-w-lg items-center gap-3 rounded-2xl border border-accent/40 bg-[#12122a]/95 px-3.5 py-3 shadow-2xl shadow-black/40 backdrop-blur-md"
        >
          <NotificacaoTypeIcon tipo={notificacao.tipo} size={22} />
          <div className="min-w-0 flex-1 leading-snug">
            <p className="truncate text-sm font-bold text-foreground">
              {notificacao.titulo}
            </p>
            <p className="truncate text-xs text-muted">{notificacao.mensagem}</p>
          </div>
          {href ? (
            <button
              type="button"
              className="shrink-0 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-white"
              onClick={() => {
                setVisible(false);
                onOpen?.();
                onDismiss();
                router.push(href);
              }}
            >
              Ver
            </button>
          ) : null}
          <button
            type="button"
            aria-label="Fechar"
            className="shrink-0 rounded-full p-1 text-muted hover:text-foreground"
            onClick={() => {
              setVisible(false);
              onDismiss();
            }}
          >
            <CrossMark size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
