"use client";

import { Download, Share } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { feedbackSpring } from "@/lib/motion/presets";

interface InstallAppPromptProps {
  blocked?: boolean;
}

export function InstallAppPrompt({ blocked = false }: InstallAppPromptProps) {
  const {
    shouldShow,
    ios,
    canNativeInstall,
    promptInstall,
    dismissForSession,
  } = usePwaInstall();

  const open = shouldShow && !blocked;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[88] bg-black/65"
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={feedbackSpring}
            className="fixed left-1/2 top-1/2 z-[89] w-[min(100%-1.5rem,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-surface-border bg-surface-elevated p-5 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-app-title"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Download size={22} />
            </div>
            <h2
              id="install-app-title"
              className="text-lg font-black text-foreground"
            >
              Instale o InfoPlay
            </h2>
            <p className="mt-1 text-sm text-muted">
              Com o app na tela inicial, o jogo abre mais rápido e sem a barra
              do navegador.
            </p>

            {ios ? (
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-foreground">
                <li>
                  Toque em{" "}
                  <Share
                    size={14}
                    className="mb-0.5 inline text-accent"
                    aria-hidden
                  />{" "}
                  <strong>Compartilhar</strong>
                </li>
                <li>
                  Escolha <strong>Adicionar à Tela de Início</strong>
                </li>
                <li>
                  Toque em <strong>Adicionar</strong>
                </li>
              </ol>
            ) : canNativeInstall ? (
              <p className="mt-3 text-sm text-foreground">
                Toque em <strong>Instalar</strong> e confirme no celular.
              </p>
            ) : (
              <p className="mt-3 text-sm text-foreground">
                No Chrome, toque em <strong>⋮</strong> e depois em{" "}
                <strong>Instalar app</strong>.
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2">
              {canNativeInstall ? (
                <Button
                  variant="duolingo"
                  fullWidth
                  onClick={() => void promptInstall()}
                >
                  Instalar
                </Button>
              ) : null}
              <Button variant="ghost" fullWidth onClick={dismissForSession}>
                Agora não
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
