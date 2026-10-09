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
  it("aceita Control N e Ctrl+N como o mesmo atalho", () => {
    const questao = {
      tipo: "resposta_digitada" as const,
      alternativas: [
        { id: "n", questao_id: "q2", texto: "Ctrl+N", correta: true, ordem: 1 },
        { id: "b", questao_id: "q2", texto: "Ctrl+B", correta: true, ordem: 2 },
      ],
    };
    expect(validateQuestaoResposta(questao, { texto: "Control N" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "control+n" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "Ctrl N" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "Ctrl + B" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "Ctrl+I" })).toBe(false);
  });

  it("aceita Control N quando o gabarito da lacuna é só N ou B", () => {
    const questao = {
      tipo: "resposta_digitada" as const,
      alternativas: [
        { id: "n", questao_id: "q3", texto: "N", correta: true, ordem: 1 },
        { id: "b", questao_id: "q3", texto: "B", correta: true, ordem: 2 },
      ],
    };
    expect(validateQuestaoResposta(questao, { texto: "Control N" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "Ctrl + B" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "controle n" })).toBe(true);
    expect(validateQuestaoResposta(questao, { texto: "I" })).toBe(false);
  });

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

describe("variações de teclado de celular", () => {
  const digitada = {
    tipo: "resposta_digitada" as const,
    alternativas: [{ id: "p", questao_id: "q3", texto: "placa-mãe", correta: true, ordem: 1 }],
  };

  it("aceita espaço invisível, travessão, acento decomposto e ponto final", () => {
    for (const texto of ["placa-mãe", "Placa–Mãe", "placa mae", " placa-mãe. ", "placa\u00a0-mãe", "placa-ma\u0303e", "placa-m\u200bãe"]) {
      expect(validateQuestaoResposta(digitada, { texto }), texto).toBe(true);
    }
    expect(validateQuestaoResposta(digitada, { texto: "placa mãe errada" })).toBe(false);
  });

  it("lacuna com palavra escolhida vale pelo id (F5 não vira Shift + F5)", () => {
    const lacuna = {
      tipo: "complete_lacuna" as const,
      alternativas: [
        { id: "f5", questao_id: "q4", texto: "F5", correta: false, ordem: 1 },
        { id: "sf5", questao_id: "q4", texto: "Shift + F5", correta: true, ordem: 2 },
      ],
    };
    expect(validateQuestaoResposta(lacuna, { texto: "F5", alternativaId: "f5" })).toBe(false);
    expect(validateQuestaoResposta(lacuna, { texto: "Shift + F5", alternativaId: "sf5" })).toBe(true);
  });
});
