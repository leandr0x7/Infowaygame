"use client";

import { useEffect, useMemo, useRef } from "react";
import { useSounds } from "@/contexts/SoundsContext";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { shakeError } from "@/lib/motion/presets";
import { shuffleAlternativas } from "@/lib/quiz/shuffle-alternativas";
import { QuestaoImagem } from "@/components/quiz/QuestaoImagem";
import type { Questao, Alternativa } from "@/types/database";


interface QuestionCardProps {

  questao: Questao;

  selectedId: string | null;

  onSelect: (alternativaId: string) => void;

  showResult?: boolean;

  /** Quando o servidor valida (Arena comp/duelo), informa se a escolha foi correta. */
  resultCorrect?: boolean;

  disabled?: boolean;

}



const gumButtonBase =

  "border-b-4 transition-all duration-75 active:border-b-0 active:translate-y-1";



export function QuestionCard({

  questao,

  selectedId,

  onSelect,

  showResult,

  resultCorrect,

  disabled,

}: QuestionCardProps) {
  const { playCorrect, playIncorrect, playTap } = useSounds();
  const resultPlayedRef = useRef(false);

  const alternativas = useMemo(
    () => shuffleAlternativas(questao.alternativas ?? []),
    [questao.id, questao.alternativas]
  );

  const selectedAlt = alternativas.find((a) => a.id === selectedId);
  const selectionIsCorrect =

    resultCorrect !== undefined

      ? resultCorrect

      : (selectedAlt?.correta ?? false);

  const hasWrong = showResult && selectedId && !selectionIsCorrect;

  const hasCorrect = showResult && selectedId && selectionIsCorrect;

  useEffect(() => {
    if (!showResult || !selectedId) {
      resultPlayedRef.current = false;
      return;
    }
    if (resultPlayedRef.current) return;
    resultPlayedRef.current = true;
    if (selectionIsCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }
  }, [showResult, selectedId, selectionIsCorrect, playCorrect, playIncorrect]);

  return (

    <motion.div

      variants={shakeError}

      animate={hasWrong ? "shake" : undefined}

    >

      <Card

        className={`space-y-4 transition-colors duration-300 ${

          hasCorrect

            ? "ring-2 ring-[#58cc02]/50 bg-[#58cc02]/5"

            : hasWrong

              ? "ring-2 ring-red-500/50 bg-red-500/5"

              : ""

        }`}

      >

        <motion.p

          initial={{ opacity: 0, y: 8 }}

          animate={{ opacity: 1, y: 0 }}

          className="text-lg font-semibold leading-snug"

        >

          {questao.enunciado}

        </motion.p>

        <QuestaoImagem src={questao.imagem_url} legenda={questao.imagem_legenda} />

        <div className="flex flex-col gap-2">

          {alternativas.map((alt: Alternativa, i: number) => {
            const isSelected = selectedId === alt.id;

            let style =

              "border-surface-border hover:border-accent/50 bg-surface-elevated border-b-surface-border/60";

            if (showResult) {

              if (alt.correta)

                style = "border-[#58cc02] border-b-[#46a302] bg-[#58cc02]/10";

              else if (isSelected && selectionIsCorrect)

                style = "border-[#58cc02] border-b-[#46a302] bg-[#58cc02]/10";

              else if (isSelected && !selectionIsCorrect)

                style = "border-red-500 border-b-red-700 bg-red-500/10";

            } else if (isSelected) {

              style = "border-accent border-b-accent-hover bg-accent/10";

            }



            return (

              <motion.button

                key={alt.id}

                type="button"

                disabled={disabled || showResult}

                onClick={() => {
                  playTap();
                  onSelect(alt.id);
                }}

                initial={{ opacity: 0, x: -12 }}

                animate={{ opacity: 1, x: 0 }}

                transition={{ delay: i * 0.05 }}

                whileHover={!showResult && !disabled ? { scale: 1.02 } : undefined}

                whileTap={

                  !showResult

                    ? { scaleX: 1.03, scaleY: 0.97, translateY: 4 }

                    : undefined

                }

                className={`w-full text-left px-4 py-3 rounded-2xl border-2 font-medium translate-y-[4px] ${gumButtonBase} ${style}`}

              >

                {alt.texto}

              </motion.button>

            );

          })}

        </div>

      </Card>

    </motion.div>

  );

}


