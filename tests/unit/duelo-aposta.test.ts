import { describe, expect, it } from "vitest";
import {
  avisoApostaInsuficiente,
  DUELO_APOSTA_LIMITE_DIA,
  normalizarApostaPa,
  parseDueloApostaSaldo,
  tetoApostaPartida,
  textoResultadoAposta,
} from "@/lib/gamification/duelo-aposta";

describe("aposta de PA no duelo", () => {
  it("o teto da partida é o menor entre cota e PA dos dois", () => {
    expect(
      tetoApostaPartida({
        restanteDesafiante: 100,
        restanteOponente: 40,
        paDesafiante: 80,
        paOponente: 200,
      })
    ).toBe(40);
  });

  it("não passa de 600 no dia", () => {
    expect(DUELO_APOSTA_LIMITE_DIA).toBe(600);
    expect(
      tetoApostaPartida({
        restanteDesafiante: 600,
        restanteOponente: 600,
        paDesafiante: 900,
        paOponente: 900,
      })
    ).toBe(600);
  });

  it("aposta 0 se o valor for inválido", () => {
    expect(normalizarApostaPa(-3, 50)).toBe(0);
    expect(normalizarApostaPa(12.9, 50)).toBe(12);
    expect(normalizarApostaPa(80, 25)).toBe(25);
  });

  it("lê o saldo da RPC", () => {
    expect(
      parseDueloApostaSaldo({
        limite: 100,
        usado: 10,
        restante: 90,
        pa: 40,
        teto_partida: 25,
        pa_oponente: 80,
      })
    ).toEqual({
      limite: 100,
      usado: 10,
      restante: 90,
      pa: 40,
      teto_partida: 25,
      pa_oponente: 80,
    });
    expect(parseDueloApostaSaldo(null)).toBeNull();
  });

  it("texto do resultado mostra ganho, perda e empate", () => {
    expect(
      textoResultadoAposta({
        apostaPa: 25,
        apostaDelta: 25,
        empate: false,
      })
    ).toEqual({ tom: "ganho", texto: "+25 PA do amigo" });
    expect(
      textoResultadoAposta({
        apostaPa: 25,
        apostaDelta: -25,
        empate: false,
      })
    ).toEqual({ tom: "perda", texto: "−25 PA" });
    expect(
      textoResultadoAposta({
        apostaPa: 25,
        apostaDelta: 0,
        empate: true,
      }).texto
    ).toContain("não foi transferida");
  });

  it("avisa e bloqueia se não tiver PA para a aposta", () => {
    const saldo = parseDueloApostaSaldo({
      limite: 100,
      usado: 0,
      restante: 100,
      pa: 12,
      teto_partida: 12,
      pa_oponente: 80,
    });
    expect(avisoApostaInsuficiente(50, saldo, "aceitar")).toContain(
      "Você só tem 12 PA"
    );
    expect(avisoApostaInsuficiente(10, saldo, "desafiar")).toBeNull();
    expect(avisoApostaInsuficiente(0, saldo, "desafiar")).toBeNull();
  });
});
