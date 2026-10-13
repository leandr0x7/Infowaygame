import { describe, expect, it } from "vitest";
import {
  AIR_G,
  boardMisalign,
  flipMisalign,
  flipTurns,
  HOP_VY,
  isFlick,
  kickVy,
  landingGrade,
  nextTurn,
  shouldTakeOff,
  spinDegrees,
  spinToAlign,
  trickBonus,
  trickName,
} from "@/features/snowboard-game/lib/airDynamics";

describe("voo da prancha", () => {
  it("decola só quando o chão foge da parábola e há velocidade", () => {
    // Crista: subia a 3 u/s e o chão despencou 0.5 num frame
    expect(shouldTakeOff(10, 3, 9.5, 1 / 60, 20)).toBe(true);
    // Mesma crista devagar: segue o chão
    expect(shouldTakeOff(10, 3, 9.5, 1 / 60, 4)).toBe(false);
    // Descida comum (chão cai junto com a velocidade vertical): não decola
    const dt = 1 / 60;
    expect(shouldTakeOff(10, -5, 10 - 5 * dt, dt, 20)).toBe(false);
  });

  it("rampa lança mais alto quanto mais rápido, e o salto dura ~1 s a 20 u/s", () => {
    expect(kickVy(10, 0)).toBeLessThan(kickVy(20, 0));
    const vy = kickVy(20, 0);
    const airTime = (2 * vy) / AIR_G;
    expect(airTime).toBeGreaterThan(0.8);
    expect(airTime).toBeLessThan(1.4);
  });

  it("andar de costas (switch) conta como alinhado", () => {
    expect(boardMisalign(0, 0)).toBeCloseTo(0);
    expect(boardMisalign(Math.PI, 0)).toBeCloseTo(0);
    expect(boardMisalign(Math.PI / 2, 0)).toBeCloseTo(Math.PI / 2);
  });

  it("nota do pouso e bônus", () => {
    expect(landingGrade(0.2, 5)).toBe("clean");
    expect(landingGrade(0.8, 5)).toBe("shaky");
    expect(landingGrade(1.4, 5)).toBe("slam");
    expect(landingGrade(0.1, 25)).toBe("slam");
    expect(spinDegrees(Math.PI * 2.1)).toBe(360);
    expect(trickBonus(1, 360, "clean")).toBeGreaterThan(trickBonus(1, 0, "clean"));
    expect(trickBonus(1.5, 720, "slam")).toBe(0);
    expect(trickBonus(0.3, 0, "clean")).toBe(0);
  });

  it("mortal: conta voltas, pouso torto cai, próxima volta e nome", () => {
    const TAU = Math.PI * 2;
    expect(flipTurns(-TAU * 1.05)).toBe(1);
    expect(flipTurns(TAU * 0.3)).toBe(0);
    expect(landingGrade(0, 5, flipMisalign(TAU * 0.98))).toBe("clean");
    expect(landingGrade(0, 5, flipMisalign(TAU * 0.5))).toBe("slam");
    expect(nextTurn(0, 1)).toBeCloseTo(TAU);
    expect(nextTurn(TAU, 1)).toBeCloseTo(2 * TAU);
    expect(nextTurn(TAU * 0.99, 1)).toBeCloseTo(TAU);
    expect(nextTurn(0, -1)).toBeCloseTo(-TAU);
    expect(trickName(360, -TAU, 0.5)).toBe("Backflip + 360 + Grab");
    expect(trickName(0, 2 * TAU, 0)).toBe("Duplo Frontflip");
    expect(trickName(0, 0, 0.1)).toBe("");
    // Misturar manobras vale mais que a soma simples
    expect(trickBonus(1, 360, "clean", 1, 0.5)).toBeGreaterThan(trickBonus(1, 360, "clean") + 60 + 15);
  });

  it("tremida: toque curto e logo o outro lado = pulinho; curva segurada não", () => {
    expect(isFlick(0.15, 0.08)).toBe(true);
    expect(isFlick(0.2, -0.05)).toBe(true); // sobrepôs os dedos
    expect(isFlick(0.7, 0.04)).toBe(false); // curva normal do vídeo (L 0.66 s → R)
    expect(isFlick(0.15, 0.6)).toBe(false); // demorou para trocar
    // Pulinho só para cima: ~0.65 s no ar
    expect((2 * HOP_VY) / AIR_G).toBeGreaterThan(0.5);
    expect((2 * HOP_VY) / AIR_G).toBeLessThan(0.9);
  });

  it("giro que falta para pousar alinhado (frente ou costas)", () => {
    expect(spinToAlign(0.2, 0)).toBeCloseTo(-0.2);
    expect(spinToAlign(Math.PI - 0.1, 0)).toBeCloseTo(0.1);
    expect(Math.abs(spinToAlign(1.3, 0))).toBeLessThanOrEqual(Math.PI / 2);
  });
});
