"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ListOrdered } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSounds } from "@/contexts/SoundsContext";
import { shakeError } from "@/lib/motion/presets";
import { shuffleAlternativas } from "@/lib/quiz/shuffle-alternativas";
import { validateQuestaoResposta } from "@/lib/quiz/validate-answer";
import { QuestaoImagem } from "@/components/quiz/QuestaoImagem";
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
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-accent">
            <ListOrdered size={14} aria-hidden />
            Ordenar
          </span>
          <span className="text-xs text-muted">
            A sequência importa — do 1º ao último
          </span>
        </div>

        <p className="text-lg font-semibold leading-snug whitespace-pre-wrap">
          {questao.enunciado}
        </p>

        <QuestaoImagem src={questao.imagem_url} legenda={questao.imagem_legenda} />

        <div className="rounded-xl border border-surface-border bg-surface-elevated/60 px-3 py-2 space-y-1">
          <p className="text-sm font-medium text-foreground">
            Monte a ordem correta
          </p>
          <p className="text-xs text-muted leading-relaxed">
            Toque nos blocos abaixo na ordem certa (passo 1 → 2 → 3…). Toque de
            novo na sequência para remover. ({ordenados.length}/{pool.length})
          </p>
        </div>

        <div className="min-h-[3rem] rounded-xl border-2 border-dashed border-accent/40 bg-accent/5 p-3 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-accent/80">
            Sua ordem
          </p>
          {ordenados.length === 0 ? (
            <p className="text-center text-sm text-muted py-2">
              1º · 2º · 3º… — toque nos blocos para montar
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
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent/15 text-xs font-bold text-accent">
                  {i + 1}º
                </span>
                <span className="flex-1">{alt.texto}</span>
              </button>
            ))
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Blocos para ordenar
          </p>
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
        </div>

        {!showResult && (
          <Button className="quiz-confirmar-flutuante"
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
