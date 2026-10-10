import { afterEach, describe, expect, it } from "vitest";
import {
  getPatente,
  proximaPatente,
  setLendarioAtivo,
  setLendarioEhAluno,
} from "@/lib/gamification/patentes";

afterEach(() => {
  setLendarioAtivo(false);
  setLendarioEhAluno(false);
});

describe("patente Lendário e vagas de Desafiante (entre alunos)", () => {
  it("sem Lendário aluno: Desafiante é do 1º ao 3º aluno (2.100+ PA)", () => {
    setLendarioAtivo(false);
    setLendarioEhAluno(false);
    expect(getPatente(9999, 1, { posicaoAluno: 1, role: "student" }).slug).toBe(
      "desafiante"
    );
    expect(getPatente(5000, 5, { posicaoAluno: 3, role: "student" }).slug).toBe(
      "desafiante"
    );
    expect(getPatente(5000, 6, { posicaoAluno: 4, role: "student" }).slug).toBe(
      "elite_iii"
    );
    expect(getPatente(2000, 2, { posicaoAluno: 2, role: "student" }).slug).toBe(
      "elite_iii"
    );
  });

  it("Lendário só para o 1º global com 10.000+ PA", () => {
    expect(getPatente(10000, 1).slug).toBe("lendario");
    expect(getPatente(25000, 1).slug).toBe("lendario");
    expect(getPatente(9999, 1, { posicaoAluno: 1, role: "student" }).slug).not.toBe(
      "lendario"
    );
    expect(getPatente(12000, 2).slug).not.toBe("lendario");
  });

  it("com Lendário aluno: Desafiante do 2º ao 4º aluno", () => {
    setLendarioAtivo(true);
    setLendarioEhAluno(true);
    expect(getPatente(10094, 1, { posicaoAluno: 1, role: "student" }).slug).toBe(
      "lendario"
    );
    expect(getPatente(5023, 2, { posicaoAluno: 2, role: "student" }).slug).toBe(
      "desafiante"
    );
    expect(getPatente(4556, 3, { posicaoAluno: 3, role: "student" }).slug).toBe(
      "desafiante"
    );
    // 4º aluno (global 6) — deve ser Desafiante
    expect(getPatente(4130, 6, { posicaoAluno: 4, role: "student" }).slug).toBe(
      "desafiante"
    );
    expect(getPatente(2378, 9, { posicaoAluno: 5, role: "student" }).slug).toBe(
      "elite_iii"
    );
  });

  it("professor não ocupa vaga de Desafiante", () => {
    setLendarioAtivo(true);
    setLendarioEhAluno(true);
    expect(getPatente(4515, 4, { role: "teacher" }).slug).toBe("elite_iii");
  });

  it("aceita o booleano antigo e a próxima patente do Desafiante é o Lendário", () => {
    expect(getPatente(3000, true).slug).toBe("desafiante");
    expect(getPatente(3000, false).slug).toBe("elite_iii");
    expect(
      proximaPatente(getPatente(4000, 2, { posicaoAluno: 2, role: "student" }))
        ?.slug
    ).toBe("lendario");
    expect(proximaPatente(getPatente(10000, 1))).toBeNull();
  });
});
