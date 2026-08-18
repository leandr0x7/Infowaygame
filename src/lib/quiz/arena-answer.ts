import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";
import { safeArenaTempoMax } from "@/lib/gamification/arena-scoring";
import {
  buildRespostaJson,
  validateQuestaoResposta,
  type RespostaAlunoInput,
} from "@/lib/quiz/validate-answer";
import type { QuestaoTipo } from "@/types/database";

export interface ArenaAnswerInput {
  alternativaId?: string;
  texto?: string;
  ordemIds?: string[];
  alternativaIds?: string[];
}

export function validateArenaAnswer(
  questao: QuestaoCompetitiva,
  resposta: ArenaAnswerInput
): boolean {
  return validateQuestaoResposta(
    {
      tipo: questao.tipo as QuestaoTipo,
      alternativas: questao.alternativas.map((a) => ({
        ...a,
        questao_id: questao.id,
        correta: false,
      })),
    },
    resposta
  );
}

export function buildTimeoutRpcParams(
  questao: QuestaoCompetitiva,
  tempoMs: number
): {
  p_alternativa_id: string;
  p_tempo_ms: number;
  p_resposta_json: Record<string, unknown>;
} {
  const maxMs = safeArenaTempoMax(questao.tempo_max_seg) * 1000;
  return {
    p_alternativa_id:
      questao.alternativas[0]?.id ?? "00000000-0000-0000-0000-000000000000",
    p_tempo_ms: Math.min(tempoMs, maxMs),
    p_resposta_json: { timeout: true },
  };
}

export function buildArenaRpcParams(
  questao: QuestaoCompetitiva,
  resposta: ArenaAnswerInput,
  tempoMs: number
): {
  p_alternativa_id: string;
  p_tempo_ms: number;
  p_resposta_json: Record<string, unknown>;
} {
  const respostaJson = buildRespostaJson(
    {
      tipo: questao.tipo as QuestaoTipo,
      alternativas: questao.alternativas.map((a) => ({
        ...a,
        questao_id: questao.id,
        correta: false,
      })),
    },
    resposta as RespostaAlunoInput
  );

  const alternativaId =
    resposta.alternativaId ?? questao.alternativas[0]?.id ?? "00000000-0000-0000-0000-000000000000";

  return {
    p_alternativa_id: alternativaId,
    p_tempo_ms: tempoMs,
    p_resposta_json: respostaJson ?? {},
  };
}
