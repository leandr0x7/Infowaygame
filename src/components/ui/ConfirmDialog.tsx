"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { feedbackSpring } from "@/lib/motion/presets";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  loadingLabel?: string;
}

export function ConfirmDialog({
  open,
  title = "Tem certeza?",
  message,
  confirmLabel = "Sair",
  cancelLabel = "Continuar",
  onConfirm,
  onCancel,
  loading,
  loadingLabel = "Saindo…",
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/60"
            onClick={loading ? undefined : onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={feedbackSpring}
            className="fixed left-1/2 top-1/2 z-[81] w-[min(100%-2rem,22rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-surface-border bg-surface-elevated p-5 shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <h2 id="confirm-dialog-title" className="text-lg font-bold">
              {title}
            </h2>
            <p className="mt-2 text-sm text-muted leading-snug">{message}</p>
            <div className="mt-5 flex gap-3">
              <Button
                type="button"
                variant="ghost"
                fullWidth
                onClick={onCancel}
                disabled={loading}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={onConfirm}
                disabled={loading}
                className="border-red-500/40 text-red-300 hover:bg-red-500/10"
              >
                {loading ? loadingLabel : confirmLabel}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
