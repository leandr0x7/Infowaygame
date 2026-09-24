import { describe, expect, it } from "vitest";
import {
  ARENA_RODADAS_POR_DIA,
  arenaCotaHoje,
  arenaRodadasEsgotadas,
  formatArenaRodadasContador,
} from "@/lib/gamification/arena-rodadas";

describe("contador de rodadas da Competição", () => {
  it("no dia a dia mostra usadas de 3", () => {
    expect(formatArenaRodadasContador(0, ARENA_RODADAS_POR_DIA)).toBe("0 de 3");
    expect(formatArenaRodadasContador(2, ARENA_RODADAS_POR_DIA)).toBe("2 de 3");
    expect(formatArenaRodadasContador(3, ARENA_RODADAS_POR_DIA)).toBe("3 de 3");
  });

  it("com saldo acumulado mostra restantes de cota", () => {
    expect(formatArenaRodadasContador(0, 6)).toBe("6 de 6");
    expect(formatArenaRodadasContador(1, 6)).toBe("5 de 6");
    expect(formatArenaRodadasContador(0, 15)).toBe("15 de 15");
    expect(formatArenaRodadasContador(15, 18)).toBe("3 de 18");
  });

  it("esgota só quando usou a cota toda", () => {
    expect(arenaRodadasEsgotadas(3, 3, false)).toBe(true);
    expect(arenaRodadasEsgotadas(3, 6, false)).toBe(false);
    expect(arenaRodadasEsgotadas(6, 6, false)).toBe(true);
    expect(arenaRodadasEsgotadas(20, 3, true)).toBe(false);
  });

  it("cai em 3 se o ranking ainda não mandar cota", () => {
    expect(arenaCotaHoje(null)).toBe(3);
    expect(arenaCotaHoje({ partidas_cota_hoje: 18 })).toBe(18);
  });
});
