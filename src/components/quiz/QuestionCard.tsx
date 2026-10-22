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

  /** Desktop/TV: texto maior, alternativas em colunas e atalhos 1-9 / A-I. O celular não muda. */
  largo?: boolean;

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

  largo,

}: QuestionCardProps) {
  const { playCorrect, playIncorrect, playTap } = useSounds();
  const resultPlayedRef = useRef(false);

  const alternativas = useMemo(
    () => shuffleAlternativas(questao.alternativas ?? []),
    [questao.id, questao.alternativas]
  );

  // Atalhos de teclado (só desktop/TV): 1-9 ou A-I escolhem a alternativa na ordem exibida
  useEffect(() => {
    if (!largo || showResult || disabled) return;
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const k = e.key.toLowerCase();
      const i = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-i]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
      const alt = i >= 0 ? alternativas[i] : undefined;
      if (alt) {
        e.preventDefault();
        playTap();
        onSelect(alt.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [largo, showResult, disabled, alternativas, onSelect, playTap]);

  // Desktop/TV: alternativas curtas em 2 colunas; se alguma for longa, todas ficam uma embaixo da outra
  const emColunas = alternativas.length >= 3 && alternativas.every((a) => a.texto.length <= 38);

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

          className={`text-lg font-semibold leading-snug ${largo ? "md:text-2xl lg:text-3xl" : ""}`}

        >

          {questao.enunciado}

        </motion.p>

        <QuestaoImagem src={questao.imagem_url} legenda={questao.imagem_legenda} />

        <div
          className={`flex flex-col gap-2 ${
            largo ? (emColunas ? "md:grid md:grid-cols-2 md:gap-3" : "md:gap-3") : ""
          }`}
        >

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

                className={`w-full text-left px-4 py-3 rounded-2xl border-2 font-medium translate-y-[4px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/70 ${
                  largo ? "md:flex md:items-center md:gap-3 md:py-4 md:text-lg lg:text-xl" : ""
                } ${gumButtonBase} ${style}`}

              >

                {largo && (
                  <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/25 text-sm font-black md:flex">
                    {String.fromCharCode(65 + i)}
                  </span>
                )}

                {largo ? <span className="min-w-0 flex-1">{alt.texto}</span> : alt.texto}

              </motion.button>

            );

          })}

        </div>

      </Card>

    </motion.div>

  );

}


