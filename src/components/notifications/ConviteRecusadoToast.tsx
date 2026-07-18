"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { XCircle } from "@/lib/icons/game";

interface ConviteRecusadoToastProps {
  nome: string | null;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 3200;

export function ConviteRecusadoToast({
  nome,
  onDismiss,
}: ConviteRecusadoToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!nome) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const id = setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, AUTO_DISMISS_MS);
    return () => clearTimeout(id);
  }, [nome, onDismiss]);

  return (
    <AnimatePresence>
      {visible && nome && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: -20, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          onClick={() => {
            setVisible(false);
            onDismiss();
          }}
          className="pointer-events-auto mx-auto mb-2 flex max-w-lg items-center gap-2 rounded-xl border border-red-500/50 bg-red-600 px-4 py-3 text-left shadow-lg shadow-red-900/40"
          aria-live="polite"
        >
          <XCircle size={18} className="shrink-0 text-white" />
          <span className="min-w-0 flex-1 text-sm font-bold text-white">
            {nome} recusou seu desafio
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
