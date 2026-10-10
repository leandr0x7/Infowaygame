"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSounds } from "@/contexts/SoundsContext";
import { shakeError } from "@/lib/motion/presets";
import { shuffleAlternativas } from "@/lib/quiz/shuffle-alternativas";
import { validateQuestaoResposta } from "@/lib/quiz/validate-answer";
import { QuestaoImagem } from "@/components/quiz/QuestaoImagem";
import type { Questao } from "@/types/database";

const LACUNA_MARKER = "_____";

interface CompleteLacunaCardProps {
  questao: Questao;
  showResult?: boolean;
  /** Resultado oficial (pai/servidor) — evita UI vermelha quando o feedback já confirmou acerto. */
  resultCorrect?: boolean;
  disabled?: boolean;
  onAnswer: (correta: boolean, payload: { texto?: string; alternativaId?: string }) => void;
}

export function CompleteLacunaCard({
  questao,
  showResult,
  resultCorrect,
  disabled,
  onAnswer,
}: CompleteLacunaCardProps) {
  const { playCorrect, playIncorrect, playTap } = useSounds();
  const resultPlayedRef = useRef(false);
  const [texto, setTexto] = useState("");
  const [pickedId, setPickedId] = useState<string | null>(null);

  const partes = questao.enunciado.split(LACUNA_MARKER);
  const temLacuna = partes.length > 1;

  const opcoes = useMemo(
    () => shuffleAlternativas(questao.alternativas ?? []),
    [questao.id, questao.alternativas]
  );

  const respostaTexto =
    texto || opcoes.find((o) => o.id === pickedId)?.texto || "";

  const localCorreta = validateQuestaoResposta(questao, {
    texto: respostaTexto,
    alternativaId: pickedId,
  });

  const isCorrect =
    resultCorrect !== undefined ? resultCorrect : localCorreta;

  const hasCorrect = Boolean(showResult && isCorrect);
  const hasWrong = Boolean(showResult && !isCorrect && respostaTexto.length > 0);

  useEffect(() => {
    setTexto("");
    setPickedId(null);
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
    if (disabled || showResult) return;
    const ok = validateQuestaoResposta(questao, {
      texto: respostaTexto,
      alternativaId: pickedId ?? undefined,
    });
    onAnswer(ok, { texto: respostaTexto, alternativaId: pickedId ?? undefined });
  }

  function escolherPalavra(id: string, palavra: string) {
    if (disabled || showResult) return;
    playTap();
    setPickedId(id);
    setTexto(palavra);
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
        <p className="text-lg font-semibold leading-snug">
          {temLacuna ? (
            <>
              {partes[0]}
              <span
                className={`mx-1 inline-block min-w-[5rem] border-b-2 px-1 font-bold ${
                  showResult
                    ? isCorrect
                      ? "border-[#58cc02] text-[#58cc02]"
                      : "border-red-500 text-red-400"
                    : "border-accent text-accent"
                }`}
              >
                {respostaTexto || "?"}
              </span>
              {partes.slice(1).join(LACUNA_MARKER)}
            </>
          ) : (
            questao.enunciado
          )}
        </p>

        <QuestaoImagem src={questao.imagem_url} legenda={questao.imagem_legenda} />

        {opcoes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {opcoes.map((op) => {
              const selected = pickedId === op.id;
              let chip =
                "border-surface-border bg-surface-elevated hover:border-accent/40";
              if (showResult) {
                if (selected && isCorrect) {
                  chip = "border-[#58cc02] bg-[#58cc02]/15 text-[#58cc02]";
                } else if (selected && !isCorrect) {
                  chip = "border-red-500 bg-red-500/10 text-red-400";
                } else if (op.correta) {
                  chip = "border-[#58cc02]/50 bg-[#58cc02]/10 text-[#58cc02]";
                }
              } else if (selected) {
                chip = "border-accent bg-accent/15 text-accent";
              }
              return (
                <button
                  key={op.id}
                  type="button"
                  disabled={disabled || showResult}
                  onClick={() => escolherPalavra(op.id, op.texto)}
                  className={`rounded-xl border-2 px-3 py-2 text-sm font-medium transition-colors ${chip}`}
                >
                  {op.texto}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-2">
          <label
            className="text-xs font-medium text-muted"
            htmlFor={`lacuna-${questao.id}`}
          >
            Ou digite a resposta
          </label>
          <input
            id={`lacuna-${questao.id}`}
            type="text"
            value={texto}
            disabled={disabled || showResult}
            onChange={(e) => {
              setTexto(e.target.value);
              setPickedId(null);
            }}
            className={`w-full rounded-xl border-2 bg-surface-elevated px-4 py-3 text-base focus:outline-none ${
              showResult
                ? isCorrect
                  ? "border-[#58cc02] text-[#58cc02]"
                  : "border-red-500 text-red-400"
                : "border-surface-border focus:border-accent"
            }`}
            placeholder="Digite o termo correto"
          />
        </div>

        {!showResult && (
          <Button className="quiz-confirmar-flutuante"
            fullWidth
            variant="duolingo"
            disabled={!respostaTexto.trim() || disabled}
            onClick={confirmar}
          >
            Confirmar
          </Button>
        )}
      </Card>
    </motion.div>
  );
}
