import { describe, expect, it } from "vitest";
import type { AtividadeComStatus } from "@/types/database";
import { calcularDisponibilidadeAtividades } from "@/lib/gamification/atividade-progresso";

function aula(
  id: string,
  ordem: number,
  conc?: string
): AtividadeComStatus {
  return {
    id,
    titulo: id,
    ordem_global: ordem,
    aula_numero: ordem,
    modulo_id: "m",
    ativo: true,
    created_at: "2026-01-01T00:00:00.000Z",
    concluida: Boolean(conc),
    concluida_em: conc ?? null,
  } as AtividadeComStatus;
}

describe("disponibilidade das atividades", () => {
  it("libera a próxima 3 dias após enviar no prazo", () => {
    const now = new Date("2026-09-12T12:00:00.000Z");
    const list = calcularDisponibilidadeAtividades(
      [
        aula("a1", 1, "2026-09-10T12:00:00.000Z"),
        aula("a2", 2),
      ],
      now,
      { alunoDesde: "2026-09-10T12:00:00.000Z" }
    );
    expect(list[1].disponivel).toBe(false);
    expect(list[1].dias_restantes).toBe(1);
  });

  it("libera a próxima na hora se levou 7 dias ou mais para enviar", () => {
    const now = new Date("2026-09-11T12:00:00.000Z");
    const list = calcularDisponibilidadeAtividades(
      [
        aula("a1", 1, "2026-09-01T12:00:00.000Z"),
        aula("a2", 2, "2026-09-11T12:00:00.000Z"),
        aula("a3", 3),
      ],
      now,
      { alunoDesde: "2026-09-01T12:00:00.000Z" }
    );
    expect(list[2].disponivel).toBe(true);
    expect(list[2].dias_restantes).toBe(0);
  });

  it("não adianta a próxima se o atraso foi de menos de uma semana", () => {
    const now = new Date("2026-09-14T12:00:00.000Z");
    const list = calcularDisponibilidadeAtividades(
      [
        aula("a1", 1, "2026-09-10T12:00:00.000Z"),
        aula("a2", 2, "2026-09-14T12:00:00.000Z"),
        aula("a3", 3),
      ],
      now,
      { alunoDesde: "2026-09-10T12:00:00.000Z" }
    );
    expect(list[2].disponivel).toBe(false);
    expect(list[2].dias_restantes).toBe(3);
  });
});
