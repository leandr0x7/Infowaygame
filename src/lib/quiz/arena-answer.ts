import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";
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

export function buildArenaRpcParams(
  questao: QuestaoCompetitiva,
  resposta: ArenaAnswerInput,
  tempoMs: number
) {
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
    p_resposta_json: respostaJson,
  };
}
