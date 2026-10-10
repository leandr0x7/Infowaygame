"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSounds } from "@/contexts/SoundsContext";
import { shakeError } from "@/lib/motion/presets";
import { shuffleAlternativas } from "@/lib/quiz/shuffle-alternativas";
import { validateQuestaoResposta } from "@/lib/quiz/validate-answer";
import { QuestaoImagem } from "@/components/quiz/QuestaoImagem";
import type { Questao } from "@/types/database";

interface MultiplaSelecaoCardProps {
  questao: Questao;
  showResult?: boolean;
  resultCorrect?: boolean;
  disabled?: boolean;
  onAnswer: (correta: boolean, payload: { alternativaIds: string[] }) => void;
}

const gumButtonBase =
  "border-b-4 transition-all duration-75 active:border-b-0 active:translate-y-1";

export function MultiplaSelecaoCard({
  questao,
  showResult,
  resultCorrect,
  disabled,
  onAnswer,
}: MultiplaSelecaoCardProps) {
  const { playCorrect, playIncorrect, playTap } = useSounds();
  const resultPlayedRef = useRef(false);

  const alternativas = useMemo(
    () => shuffleAlternativas(questao.alternativas ?? []),
    [questao.id, questao.alternativas]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const localCorreta = validateQuestaoResposta(questao, {
    alternativaIds: selectedIds,
  });

  const isCorrect =
    resultCorrect !== undefined ? resultCorrect : localCorreta;

  const hasCorrect = Boolean(showResult && isCorrect);
  const hasWrong = Boolean(showResult && !isCorrect && selectedIds.length > 0);

  useEffect(() => {
    setSelectedIds([]);
  }, [questao.id]);

  useEffect(() => {
    if (!showResult || selectedIds.length === 0) {
      resultPlayedRef.current = false;
      return;
    }
    if (resultPlayedRef.current) return;
    resultPlayedRef.current = true;
    if (isCorrect) playCorrect();
    else playIncorrect();
  }, [showResult, selectedIds.length, isCorrect, playCorrect, playIncorrect]);

  function toggle(id: string) {
    if (disabled || showResult) return;
    playTap();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function confirmar() {
    if (disabled || showResult || selectedIds.length === 0) return;
    const ok = validateQuestaoResposta(questao, {
      alternativaIds: selectedIds,
    });
    onAnswer(ok, { alternativaIds: selectedIds });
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
        <QuestaoImagem src={questao.imagem_url} legenda={questao.imagem_legenda} />
        <p className="text-xs text-muted">
          Marque todas as opções corretas e toque em Enviar
          {selectedIds.length > 0 ? ` (${selectedIds.length} marcada${selectedIds.length > 1 ? "s" : ""})` : ""}
        </p>

        <div className="flex flex-col gap-2">
          {alternativas.map((alt, i) => {
            const isSelected = selectedIds.includes(alt.id);
            let style =
              "border-surface-border hover:border-accent/50 bg-surface-elevated border-b-surface-border/60";

            if (showResult) {
              if (resultCorrect !== undefined) {
                // Arena: alternativas vêm sem flag `correta` — só destaca a seleção pelo resultado do servidor
                if (isSelected) {
                  style = isCorrect
                    ? "border-[#58cc02] border-b-[#46a302] bg-[#58cc02]/10"
                    : "border-red-500 border-b-red-700 bg-red-500/10";
                }
              } else if (alt.correta) {
                style = "border-[#58cc02] border-b-[#46a302] bg-[#58cc02]/10";
              } else if (isSelected) {
                style = "border-red-500 border-b-red-700 bg-red-500/10";
              }
            } else if (isSelected) {
              style = "border-accent border-b-accent-hover bg-accent/10";
            }

            return (
              <motion.button
                key={alt.id}
                type="button"
                disabled={disabled || showResult}
                onClick={() => toggle(alt.id)}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={!showResult && !disabled ? { scale: 1.01 } : undefined}
                className={`flex w-full items-start gap-3 text-left px-4 py-3 rounded-2xl border-2 font-medium translate-y-[4px] ${gumButtonBase} ${style}`}
              >
                <span
                  className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 ${
                    isSelected
                      ? "border-accent bg-accent text-white"
                      : "border-muted/50 bg-background"
                  }`}
                  aria-hidden
                >
                  {isSelected ? <Check size={14} strokeWidth={3} /> : null}
                </span>
                <span className="flex-1 leading-snug">{alt.texto}</span>
              </motion.button>
            );
          })}
        </div>

        {!showResult && (
          <Button className="quiz-confirmar-flutuante"
            type="button"
            fullWidth
            disabled={disabled || selectedIds.length === 0}
            onClick={confirmar}
          >
            Enviar
          </Button>
        )}
      </Card>
    </motion.div>
  );
}
