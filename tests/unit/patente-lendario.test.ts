import { afterEach, describe, expect, it } from "vitest";
import { getPatente, proximaPatente, setLendarioAtivo } from "@/lib/gamification/patentes";

afterEach(() => setLendarioAtivo(false));

describe("patente Lendário e vagas de Desafiante", () => {
  it("sem Lendário: Desafiante é do 1º ao 3º (2.100+ PA)", () => {
    setLendarioAtivo(false);
    expect(getPatente(9999, 1).slug).toBe("desafiante");
    expect(getPatente(5000, 3).slug).toBe("desafiante");
    expect(getPatente(5000, 4).slug).toBe("elite_iii");
    expect(getPatente(2000, 2).slug).toBe("elite_iii"); // abaixo de 2.100 não é Desafiante
  });

  it("Lendário só para o 1º global com 10.000+ PA", () => {
    expect(getPatente(10000, 1).slug).toBe("lendario");
    expect(getPatente(25000, 1).slug).toBe("lendario");
    expect(getPatente(9999, 1).slug).not.toBe("lendario");
    expect(getPatente(12000, 2).slug).not.toBe("lendario");
  });

  it("com Lendário: ele abre vaga e o Desafiante passa a ser do 2º ao 4º", () => {
    setLendarioAtivo(true);
    expect(getPatente(10094, 1).slug).toBe("lendario");
    expect(getPatente(4515, 2).slug).toBe("desafiante");
    expect(getPatente(4333, 3).slug).toBe("desafiante");
    expect(getPatente(3820, 4).slug).toBe("desafiante");
    expect(getPatente(3546, 5).slug).toBe("elite_iii");
  });

  it("aceita o booleano antigo e a próxima patente do Desafiante é o Lendário", () => {
    expect(getPatente(3000, true).slug).toBe("desafiante");
    expect(getPatente(3000, false).slug).toBe("elite_iii");
    expect(proximaPatente(getPatente(4000, 2))?.slug).toBe("lendario");
    expect(proximaPatente(getPatente(10000, 1))).toBeNull();
  });
});
