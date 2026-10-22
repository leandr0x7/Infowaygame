"use client";

import type { Questao } from "@/types/database";
import { QuestionCard } from "@/components/quiz/QuestionCard";
import { CompleteLacunaCard } from "@/components/quiz/CompleteLacunaCard";
import { OrdenacaoBlocosCard } from "@/components/quiz/OrdenacaoBlocosCard";
import { RespostaDigitadaCard } from "@/components/quiz/RespostaDigitadaCard";
import { TrilhaTag } from "@/components/quiz/TrilhaTag";
import { MultiplaSelecaoCard } from "@/components/quiz/MultiplaSelecaoCard";

export type QuizAnswerPayload =
  | { kind: "alternativa"; alternativaId: string; correta: boolean }
  | { kind: "lacuna"; texto?: string; alternativaId?: string; correta: boolean }
  | { kind: "ordenacao"; ordemIds: string[]; correta: boolean }
  | { kind: "selecao"; alternativaIds: string[]; correta: boolean };

interface QuizQuestionRendererProps {
  questao: Questao;
  selectedId: string | null;
  showResult?: boolean;
  resultCorrect?: boolean;
  disabled?: boolean;
  onSelectAlternativa: (alternativaId: string) => void;
  onStructuredAnswer: (payload: QuizAnswerPayload) => void;
  /** Desktop/TV (Treino): layout largo da múltipla escolha. */
  largo?: boolean;
}

export function QuizQuestionRenderer(props: QuizQuestionRendererProps) {
  return (
    <div className="flex flex-col gap-2">
      <TrilhaTag questaoId={props.questao.id} trilhaSlug={props.questao.trilha_slug} />
      <QuestaoPorTipo {...props} />
    </div>
  );
}

function QuestaoPorTipo({
  questao,
  selectedId,
  showResult,
  resultCorrect,
  disabled,
  onSelectAlternativa,
  onStructuredAnswer,
  largo,
}: QuizQuestionRendererProps) {
  switch (questao.tipo) {
    case "complete_lacuna":
      return (
        <CompleteLacunaCard
          questao={questao}
          showResult={showResult}
          resultCorrect={resultCorrect}
          disabled={disabled}
          onAnswer={(correta, payload) =>
            onStructuredAnswer({
              kind: "lacuna",
              correta,
              texto: payload.texto,
              alternativaId: payload.alternativaId,
            })
          }
        />
      );

    case "resposta_digitada":
      return (
        <RespostaDigitadaCard
          questao={questao}
          showResult={showResult}
          resultCorrect={resultCorrect}
          disabled={disabled}
          onAnswer={(correta, payload) =>
            onStructuredAnswer({
              kind: "lacuna",
              correta,
              texto: payload.texto,
            })
          }
        />
      );

    case "ordenacao_blocos":
      return (
        <OrdenacaoBlocosCard
          questao={questao}
          showResult={showResult}
          resultCorrect={resultCorrect}
          disabled={disabled}
          onAnswer={(correta, payload) =>
            onStructuredAnswer({
              kind: "ordenacao",
              correta,
              ordemIds: payload.ordemIds,
            })
          }
        />
      );

    case "multipla_selecao":
      return (
        <MultiplaSelecaoCard
          questao={questao}
          showResult={showResult}
          resultCorrect={resultCorrect}
          disabled={disabled}
          onAnswer={(correta, payload) =>
            onStructuredAnswer({
              kind: "selecao",
              correta,
              alternativaIds: payload.alternativaIds,
            })
          }
        />
      );

    case "multipla_escolha":
    case "verdadeiro_falso":
      return (
        <QuestionCard
          questao={questao}
          selectedId={selectedId}
          onSelect={onSelectAlternativa}
          showResult={showResult}
          resultCorrect={resultCorrect}
          disabled={disabled}
          largo={largo}
        />
      );

    default:
      return (
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-6 text-center">
          <p className="text-sm text-muted">
            Tipo de questão não suportado:{" "}
            <span className="font-mono text-foreground">{questao.tipo}</span>
          </p>
          <p className="mt-2 text-xs text-muted">{questao.enunciado}</p>
        </div>
      );
  }
}

export function isStructuredQuestaoTipo(tipo: Questao["tipo"]): boolean {
  return (
    tipo === "complete_lacuna" ||
    tipo === "ordenacao_blocos" ||
    tipo === "resposta_digitada" ||
    tipo === "multipla_selecao"
  );
}
