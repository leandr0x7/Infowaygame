import { describe, expect, it } from "vitest";
import {
  arenaTempoMaxSeg,
  calcArenaPontos,
  calcDueloPontos,
  safeArenaTempoMax,
} from "@/lib/gamification/arena-scoring";

describe("pontuação Arena", () => {
  it("aplica pontos e penalidades por dificuldade", () => {
    expect(calcArenaPontos("basico", true)).toBe(4);
    expect(calcArenaPontos("intermediario", true)).toBe(6);
    expect(calcArenaPontos("avancado", true)).toBe(8);
    expect(calcArenaPontos("basico", false)).toBe(-3);
    expect(calcArenaPontos("avancado", false)).toBe(-1);
  });

  it("mantém fácil +4, média +6 e difícil +8 em qualquer PA", () => {
    expect(calcArenaPontos("basico", true, 1200)).toBe(4);
    expect(calcArenaPontos("intermediario", true, 1200)).toBe(6);
    expect(calcArenaPontos("avancado", true, 1500)).toBe(8);
    expect(calcArenaPontos("basico", true, 1199)).toBe(4);
  });

  it("limita tempos inválidos e excessivos", () => {
    expect(safeArenaTempoMax(null)).toBe(35);
    expect(safeArenaTempoMax(-1)).toBe(35);
    expect(safeArenaTempoMax(999)).toBe(120);
  });

  it("reserva 60 segundos para ordenação, imagem, texto longo e Excel de função", () => {
    expect(arenaTempoMaxSeg("basico", "ordenacao_blocos")).toBe(60);
    expect(arenaTempoMaxSeg("basico", "multipla_escolha", "curta", true)).toBe(60);
    expect(arenaTempoMaxSeg("basico", "multipla_escolha", "x".repeat(193))).toBe(60);
    expect(
      arenaTempoMaxSeg(
        "intermediario",
        "multipla_escolha",
        "Na função SOMASE, o que é o critério?"
      )
    ).toBe(60);
  });

  it("sobe o tempo das questões curtas", () => {
    expect(arenaTempoMaxSeg("basico", "multipla_escolha", "O que é uma célula?")).toBe(
      35
    );
    expect(arenaTempoMaxSeg("avancado", "multipla_escolha", "O que é uma célula?")).toBe(
      40
    );
    expect(arenaTempoMaxSeg("basico", "multipla_selecao", "Marque as corretas.")).toBe(
      45
    );
  });

  it("calcula bônus de duelo sem aceitar tempo fora do intervalo", () => {
    expect(calcDueloPontos("basico", true, { tempoMs: 0, tempoMaxSeg: 25 })).toBe(14);
    expect(calcDueloPontos("basico", true, { tempoMs: 25_000, tempoMaxSeg: 25 })).toBe(8);
    expect(calcDueloPontos("basico", true, { tempoMs: -500, tempoMaxSeg: 25 })).toBe(14);
    expect(calcDueloPontos("basico", false, { tempoMs: 0 })).toBe(-4);
  });
});
