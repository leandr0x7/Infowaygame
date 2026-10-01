import { describe, expect, it } from "vitest";
import {
  AVALANCHE,
  stepAvalanche,
  type AvalancheState,
} from "@/features/snowboard-game/lib/avalancheChase";

function run(riderSpeed: number, seconds: number) {
  const s: AvalancheState = { active: true, front: -AVALANCHE.startGap };
  let rider = 0;
  let hits = 0;
  let maxGap = 0;
  for (let t = 0; t < seconds; t += 1 / 60) {
    rider += riderSpeed / 60;
    if (stepAvalanche(s, rider, 0.3, 1 / 60) === "hit") hits++;
    maxGap = Math.max(maxGap, rider - s.front);
  }
  return { hits, maxGap };
}

describe("avalanche atrás do rider", () => {
  it("pega quem para", () => {
    expect(run(0, 10).hits).toBeGreaterThan(0);
  });

  it("quem desce bem escapa", () => {
    expect(run(18, 120).hits).toBe(0);
  });

  it("não fica longe demais pra sempre (segue na jogada)", () => {
    expect(run(22, 60).maxGap).toBeLessThan(AVALANCHE.maxGap + 5);
  });

  it("depois de engolir, recua e a partida continua", () => {
    const s: AvalancheState = { active: true, front: 9.9 };
    expect(stepAvalanche(s, 10, 0, 0.1)).toBe("hit");
    expect(10 - s.front).toBe(AVALANCHE.pushBack);
  });
});
