"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus } from "@/lib/icons/game";
import { X } from "lucide-react";
import type { Notificacao } from "@/types/database";

interface PedidoAmizadeToastProps {
  notificacao: Notificacao | null;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 5000;

export function PedidoAmizadeToast({
  notificacao,
  onDismiss,
}: PedidoAmizadeToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!notificacao) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const id = setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, AUTO_DISMISS_MS);
    return () => clearTimeout(id);
  }, [notificacao, onDismiss]);

  return (
    <AnimatePresence>
      {visible && notificacao && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="pointer-events-auto mx-auto mb-2 flex max-w-lg items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-950/90 px-3 py-2 shadow-lg backdrop-blur-sm"
        >
          <UserPlus size={16} className="shrink-0 text-sky-400" />
          <div className="min-w-0 flex-1 text-xs leading-snug">
            <p className="font-semibold text-sky-100 truncate">
              {notificacao.titulo}
            </p>
            <p className="text-muted truncate">{notificacao.mensagem}</p>
          </div>
          <Link
            href="/notificacoes"
            className="shrink-0 rounded-lg bg-sky-500/20 px-2 py-1 text-[10px] font-bold text-sky-200"
            onClick={() => {
              setVisible(false);
              onDismiss();
            }}
          >
            Ver
          </Link>
          <button
            type="button"
            aria-label="Fechar"
            className="shrink-0 rounded-full p-1 text-muted hover:text-foreground"
            onClick={() => {
              setVisible(false);
              onDismiss();
            }}
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
