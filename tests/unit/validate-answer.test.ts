import { describe, expect, it } from "vitest";
import {
  buildRespostaJson,
  validateQuestaoResposta,
} from "@/lib/quiz/validate-answer";

const alternativas = [
  { id: "a", questao_id: "q1", texto: "Errada", correta: false, ordem: 2 },
  { id: "b", questao_id: "q1", texto: "São Paulo", correta: true, ordem: 1 },
  { id: "c", questao_id: "q1", texto: "Também correta", correta: true, ordem: 3 },
];

describe("validação das variantes pedagógicas", () => {
  it("normaliza resposta digitada sem chips", () => {
    expect(
      validateQuestaoResposta(
        {
          tipo: "resposta_digitada",
          alternativas,
          configuracao_variante: { gabarito: "São Paulo" },
        },
        { texto: " sao paulo " }
      )
    ).toBe(true);
  });

  it("exige conjunto exato na múltipla seleção", () => {
    const questao = { tipo: "multipla_selecao" as const, alternativas };
    expect(validateQuestaoResposta(questao, { alternativaIds: ["c", "b"] })).toBe(true);
    expect(validateQuestaoResposta(questao, { alternativaIds: ["b"] })).toBe(false);
    expect(validateQuestaoResposta(questao, { alternativaIds: ["a", "b", "c"] })).toBe(false);
  });

  it("exige a ordem completa", () => {
    const questao = { tipo: "ordenacao_blocos" as const, alternativas };
    expect(validateQuestaoResposta(questao, { ordemIds: ["b", "a", "c"] })).toBe(true);
    expect(validateQuestaoResposta(questao, { ordemIds: ["b", "c", "a"] })).toBe(false);
  });

  it("serializa respostas compostas de forma determinística", () => {
    expect(
      buildRespostaJson(
        { tipo: "multipla_selecao", alternativas },
        { alternativaIds: ["c", "b"] }
      )
    ).toEqual({ alternativa_ids: ["b", "c"] });
  });
});
