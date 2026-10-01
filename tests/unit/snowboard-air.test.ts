import { describe, expect, it } from "vitest";
import {
  AIR_G,
  boardMisalign,
  kickVy,
  landingGrade,
  shouldTakeOff,
  spinDegrees,
  trickBonus,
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
});
