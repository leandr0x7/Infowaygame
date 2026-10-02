"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { feedbackSpring } from "@/lib/motion/presets";
import {
  TOUR_SKIP_LOCK_SEC,
  type TourArea,
} from "@/lib/onboarding/tour-areas";

interface AreaTourModalProps {
  area: TourArea;
  open: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function AreaTourModal({
  area,
  open,
  onComplete,
  onSkip,
}: AreaTourModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [skipUnlockIn, setSkipUnlockIn] = useState(TOUR_SKIP_LOCK_SEC);

  useEffect(() => {
    if (!open) return;
    setStepIndex(0);
    setSkipUnlockIn(TOUR_SKIP_LOCK_SEC);
  }, [open, area.id]);

  useEffect(() => {
    if (!open || skipUnlockIn <= 0) return;
    const id = window.setTimeout(() => {
      setSkipUnlockIn((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [open, skipUnlockIn]);

  const step = area.steps[stepIndex];
  const isLast = stepIndex >= area.steps.length - 1;
  const canSkip = skipUnlockIn <= 0;

  if (!step) return null;

  function handleAdvance() {
    if (isLast) {
      onComplete();
      return;
    }
    setStepIndex((i) => i + 1);
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/65"
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={feedbackSpring}
            className="fixed left-1/2 top-1/2 z-[91] w-[min(100%-1.5rem,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-surface-border bg-surface-elevated p-5 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="area-tour-title"
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
              Guia · {area.nome}
            </p>
            <h2
              id="area-tour-title"
              className="mt-1 text-lg font-bold text-foreground"
            >
              {step.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>

            {area.steps.length > 1 && (
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex gap-1.5" aria-label="Progresso do guia">
                {area.steps.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${
                      i === stepIndex
                        ? "bg-accent"
                        : i < stepIndex
                          ? "bg-accent/50"
                          : "bg-surface-border"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs tabular-nums text-muted">
                {stepIndex + 1}/{area.steps.length}
              </span>
            </div>
            )}

            {!canSkip && area.steps.length > 1 && (
              <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-snug text-amber-100/90">
                Recomendamos não pular o tutorial para não ficar perdido. O botão
                Pular libera em{" "}
                <span className="font-bold tabular-nums">{skipUnlockIn}s</span>.
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <Button
                type="button"
                variant="duolingo"
                fullWidth
                size="lg"
                onClick={handleAdvance}
              >
                {isLast ? "Entendi" : "Avançar"}
              </Button>
              {area.steps.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                fullWidth
                size="sm"
                disabled={!canSkip}
                onClick={onSkip}
              >
                {canSkip
                  ? "Pular tutorial"
                  : `Pular em ${skipUnlockIn}s`}
              </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
