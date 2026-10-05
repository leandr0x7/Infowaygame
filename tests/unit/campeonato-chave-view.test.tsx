// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Chave } from "@/components/arena/campeonato/Chave";
import type { Campeonato, ConfrontoC } from "@/components/arena/campeonato/tipos";

const entradas = Array.from({ length: 8 }, (_, i) => ({ id: `e${i + 1}`, nome: `Equipe ${i + 1}`, seed: i + 1, membros: ["Ana", "Bia"] }));

function camp(confrontos: ConfrontoC[], extra: Partial<Campeonato> = {}): Campeonato {
  return {
    id: "c", codigo: "CABCDE", titulo: "Copa", trilhas: ["word"], dificuldade: "aleatorio", tamanho_equipe: 2,
    formato: "mata_mata", questoes_por_confronto: 5, tempo_seg: null, status: "andamento", rodada: 1, campeao: null,
    agora: new Date().toISOString(), papel: "espectador", minha_entrada: null, meu_confronto: null, inscritos: [],
    entradas, confrontos, ...extra,
  };
}

const conf = (o: Partial<ConfrontoC>): ConfrontoC => ({
  id: Math.random().toString(36), rodada: 1, fase: "quartas", grupo: null, ordem: 1, a: "e1", b: "e8",
  pontos_a: 0, pontos_b: 0, acertos_a: 0, acertos_b: 0, vencedor: null, status: "jogando", prazo: null,
  feitas_a: 0, feitas_b: 0, esperadas: 5, ...o,
});

describe("chave na tela", () => {
  it("quartas ao vivo + semi e final a definir", () => {
    render(
      <Chave
        c={camp([
          conf({ ordem: 1, a: "e1", b: "e8", status: "finalizado", pontos_a: 90, pontos_b: 40, vencedor: "e1" }),
          conf({ ordem: 2, a: "e4", b: "e5", feitas_a: 3 }),
          conf({ ordem: 3, a: "e2", b: "e7" }),
          conf({ ordem: 4, a: "e3", b: "e6" }),
        ])}
      />
    );
    expect(screen.getByText("Quartas de final")).toBeTruthy();
    expect(screen.getByText("Semifinal")).toBeTruthy();
    expect(screen.getByText("Final")).toBeTruthy();
    expect(screen.getAllByText("A definir")).toHaveLength(3); // 2 semis + final
    expect(screen.getAllByText("● ao vivo")).toHaveLength(3);
    expect(screen.getByText("90")).toBeTruthy();
  });

  it("grupos mostram tabelas e a chave que vem", () => {
    render(<Chave c={camp([conf({ fase: "grupos", grupo: "A", a: "e1", b: "e4" })], { formato: "grupos" })} />);
    expect(screen.getByText("Grupo A")).toBeTruthy();
    expect(screen.getByText("Grupo B")).toBeTruthy();
    expect(screen.getByText("Semifinal")).toBeTruthy();
  });

  it("campeão aparece no fim", () => {
    render(
      <Chave
        c={camp([conf({ fase: "final", a: "e1", b: "e2", status: "finalizado", pontos_a: 50, pontos_b: 30, vencedor: "e1" })], {
          status: "finalizado",
          campeao: "e1",
        })}
      />
    );
    expect(screen.getByText(/🏆 Equipe 1/)).toBeTruthy();
  });
});
