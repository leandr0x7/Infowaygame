"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSounds } from "@/contexts/SoundsContext";
import { shakeError } from "@/lib/motion/presets";
import { validateQuestaoResposta } from "@/lib/quiz/validate-answer";
import { QuestaoImagem } from "@/components/quiz/QuestaoImagem";
import type { Questao } from "@/types/database";

interface RespostaDigitadaCardProps {
  questao: Questao;
  showResult?: boolean;
  resultCorrect?: boolean;
  disabled?: boolean;
  onAnswer: (correta: boolean, payload: { texto: string }) => void;
}

/** Digitar sem chips/alternativas na tela — só conteúdo básico. */
export function RespostaDigitadaCard({
  questao,
  showResult,
  resultCorrect,
  disabled,
  onAnswer,
}: RespostaDigitadaCardProps) {
  const { playCorrect, playIncorrect } = useSounds();
  const resultPlayedRef = useRef(false);
  const [texto, setTexto] = useState("");

  const localCorreta = validateQuestaoResposta(questao, { texto });
  const isCorrect =
    resultCorrect !== undefined ? resultCorrect : localCorreta;
  const hasCorrect = Boolean(showResult && isCorrect);
  const hasWrong = Boolean(showResult && !isCorrect && texto.length > 0);

  useEffect(() => {
    setTexto("");
    resultPlayedRef.current = false;
  }, [questao.id]);

  useEffect(() => {
    if (!showResult) {
      resultPlayedRef.current = false;
      return;
    }
    if (resultPlayedRef.current) return;
    resultPlayedRef.current = true;
    if (isCorrect) playCorrect();
    else playIncorrect();
  }, [showResult, isCorrect, playCorrect, playIncorrect]);

  function confirmar() {
    if (disabled || showResult || !texto.trim()) return;
    const ok = validateQuestaoResposta(questao, { texto });
    onAnswer(ok, { texto });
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

        <div className="space-y-2">
          <label
            className="text-xs font-medium text-muted"
            htmlFor={`digitar-${questao.id}`}
          >
            Digite a resposta
          </label>
          <input
            id={`digitar-${questao.id}`}
            type="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={texto}
            disabled={disabled || showResult}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                confirmar();
              }
            }}
            className={`w-full rounded-xl border-2 bg-surface-elevated px-4 py-3 text-base focus:outline-none ${
              showResult
                ? isCorrect
                  ? "border-[#58cc02] text-[#58cc02]"
                  : "border-red-500 text-red-400"
                : "border-surface-border focus:border-accent"
            }`}
            placeholder="Escreva aqui"
          />
        </div>

        {!showResult && (
          <Button className="quiz-confirmar-flutuante"
            fullWidth
            variant="duolingo"
            disabled={!texto.trim() || disabled}
            onClick={confirmar}
          >
            Confirmar
          </Button>
        )}
      </Card>
    </motion.div>
  );
}
