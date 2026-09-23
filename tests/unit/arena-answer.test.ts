import { describe, expect, it } from "vitest";
import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";
import { buildTimeoutRpcParams } from "@/lib/quiz/arena-answer";

const questao: QuestaoCompetitiva = {
  ordem: 1,
  id: "q1",
  enunciado: "O que é um arquivo?",
  tipo: "multipla_escolha",
  explicacao: null,
  ilustracao: null,
  dificuldade: "basico",
  tempo_max_seg: 35,
  alternativas: [
    { id: "alt-correta", texto: "Certa", ordem: 1 },
    { id: "alt-errada", texto: "Errada", ordem: 2 },
  ],
};

describe("timeout da Arena", () => {
  it("não escolhe nenhuma alternativa quando o tempo acaba", () => {
    const params = buildTimeoutRpcParams(questao, 35_000);
    expect(params.p_alternativa_id).toBeNull();
    expect(params.p_resposta_json).toEqual({ timeout: true });
    expect(params.p_tempo_ms).toBe(35_000);
  });
});
