"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSounds } from "@/contexts/SoundsContext";
import { shakeError } from "@/lib/motion/presets";
import { shuffleAlternativas } from "@/lib/quiz/shuffle-alternativas";
import { validateQuestaoResposta } from "@/lib/quiz/validate-answer";
import type { Alternativa, Questao } from "@/types/database";

interface OrdenacaoBlocosCardProps {
  questao: Questao;
  showResult?: boolean;
  resultCorrect?: boolean;
  disabled?: boolean;
  onAnswer: (correta: boolean, payload: { ordemIds: string[] }) => void;
}

export function OrdenacaoBlocosCard({
  questao,
  showResult,
  resultCorrect,
  disabled,
  onAnswer,
}: OrdenacaoBlocosCardProps) {
  const { playCorrect, playIncorrect, playTap } = useSounds();
  const resultPlayedRef = useRef(false);

  const pool = useMemo(
    () => shuffleAlternativas(questao.alternativas ?? []),
    [questao.id, questao.alternativas]
  );

  const [ordenados, setOrdenados] = useState<Alternativa[]>([]);
  const disponiveis = pool.filter((a) => !ordenados.some((o) => o.id === a.id));

  const localCorreta = validateQuestaoResposta(questao, {
    ordemIds: ordenados.map((a) => a.id),
  });

  const isCorrect =
    resultCorrect !== undefined ? resultCorrect : localCorreta;

  const hasCorrect = Boolean(showResult && isCorrect);
  const hasWrong = Boolean(showResult && !isCorrect && ordenados.length > 0);

  useEffect(() => {
    setOrdenados([]);
  }, [questao.id]);

  useEffect(() => {
    if (!showResult || ordenados.length === 0) {
      resultPlayedRef.current = false;
      return;
    }
    if (resultPlayedRef.current) return;
    resultPlayedRef.current = true;
    if (isCorrect) playCorrect();
    else playIncorrect();
  }, [showResult, ordenados.length, isCorrect, playCorrect, playIncorrect]);

  function adicionar(alt: Alternativa) {
    if (disabled || showResult) return;
    playTap();
    setOrdenados((prev) => [...prev, alt]);
  }

  function remover(index: number) {
    if (disabled || showResult) return;
    setOrdenados((prev) => prev.filter((_, i) => i !== index));
  }

  function confirmar() {
    if (disabled || showResult || ordenados.length !== pool.length) return;
    const ok = validateQuestaoResposta(questao, {
      ordemIds: ordenados.map((a) => a.id),
    });
    onAnswer(ok, { ordemIds: ordenados.map((a) => a.id) });
  }

  return (
    <motion.div variants={shakeError} animate={hasWrong ? "shake" : undefined}>
      <Card
        className={`space-y-4 transition-colors duration-300 ${
          hasCorrect
            ? "ring-2 ring-[#58cc02]/50 bg-[#58cc02]/5"
            : hasWrong
              ? "ring-2 ring-red-500/50 bg-red-500/5"
              : ""
        }`}
      >
        <p className="text-lg font-semibold leading-snug">{questao.enunciado}</p>
        <p className="text-xs text-muted">
          Toque nos blocos na ordem correta ({ordenados.length}/{pool.length})
        </p>

        <div className="min-h-[3rem] rounded-xl border-2 border-dashed border-accent/40 bg-accent/5 p-3 space-y-2">
          {ordenados.length === 0 ? (
            <p className="text-center text-sm text-muted py-2">
              Sua sequência aparece aqui
            </p>
          ) : (
            ordenados.map((alt, i) => (
              <button
                key={`${alt.id}-${i}`}
                type="button"
                disabled={disabled || showResult}
                onClick={() => remover(i)}
                className="flex w-full items-center gap-2 rounded-lg border border-accent/30 bg-surface-elevated px-3 py-2 text-left text-sm font-medium"
              >
                <span className="text-xs font-bold text-accent w-5">{i + 1}.</span>
                <span className="flex-1">{alt.texto}</span>
              </button>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {disponiveis.map((alt) => (
            <button
              key={alt.id}
              type="button"
              disabled={disabled || showResult}
              onClick={() => adicionar(alt)}
              className="rounded-xl border-2 border-surface-border bg-surface-elevated px-3 py-2 text-sm font-medium hover:border-accent/40"
            >
              {alt.texto}
            </button>
          ))}
        </div>

        {!showResult && (
          <Button
            fullWidth
            variant="duolingo"
            disabled={ordenados.length !== pool.length || disabled}
            onClick={confirmar}
          >
            Confirmar ordem
          </Button>
        )}
      </Card>
    </motion.div>
  );
}
