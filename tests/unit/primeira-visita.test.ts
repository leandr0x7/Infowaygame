import { describe, expect, it } from "vitest";
import { deveAbrirCadastroNaPrimeiraVisita } from "@/lib/auth/primeira-visita";

describe("primeira visita vai ao cadastro", () => {
  it("manda / e /login sem cookie para o cadastro", () => {
    expect(
      deveAbrirCadastroNaPrimeiraVisita({
        hasAuth: false,
        alreadyVisited: false,
        pathname: "/",
        searchParams: new URLSearchParams(),
      })
    ).toBe(true);
    expect(
      deveAbrirCadastroNaPrimeiraVisita({
        hasAuth: false,
        alreadyVisited: false,
        pathname: "/login",
        searchParams: new URLSearchParams(),
      })
    ).toBe(true);
  });

  it("não manda de novo depois da primeira visita ou se já tem sessão", () => {
    expect(
      deveAbrirCadastroNaPrimeiraVisita({
        hasAuth: false,
        alreadyVisited: true,
        pathname: "/",
        searchParams: new URLSearchParams(),
      })
    ).toBe(false);
    expect(
      deveAbrirCadastroNaPrimeiraVisita({
        hasAuth: true,
        alreadyVisited: false,
        pathname: "/",
        searchParams: new URLSearchParams(),
      })
    ).toBe(false);
  });

  it("não tira recuperação de senha nem login de professor", () => {
    expect(
      deveAbrirCadastroNaPrimeiraVisita({
        hasAuth: false,
        alreadyVisited: false,
        pathname: "/login",
        searchParams: new URLSearchParams("type=recovery"),
      })
    ).toBe(false);
    expect(
      deveAbrirCadastroNaPrimeiraVisita({
        hasAuth: false,
        alreadyVisited: false,
        pathname: "/login",
        searchParams: new URLSearchParams("role=teacher"),
      })
    ).toBe(false);
  });
});
