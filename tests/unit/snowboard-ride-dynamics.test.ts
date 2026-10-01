import { describe, expect, it } from "vitest";
import {
  AIR_DRAG_K,
  EDGE_GRIP,
  SLOPE_GRAVITY,
  SNOW_MU,
  stepGround,
} from "@/features/snowboard-game/lib/rideDynamics";

const opts = (decel = SNOW_MU * SLOPE_GRAVITY) => ({
  edgeGrip: EDGE_GRIP,
  decel,
  drag: AIR_DRAG_K,
  push: 0,
});

function ride(slopeDeg: number, seconds: number, v = { f: 0, l: 0 }) {
  const g = SLOPE_GRAVITY * Math.sin((slopeDeg * Math.PI) / 180);
  for (let t = 0; t < seconds; t += 1 / 60) stepGround(v, g, 0, opts(), 1 / 60);
  return v;
}

describe("descida sem motor", () => {
  it("no plano a prancha para sozinha", () => {
    expect(ride(0, 30, { f: 20, l: 0 }).f).toBe(0);
  });

  it("na descida chega numa velocidade terminal (não acelera pra sempre)", () => {
    const a = ride(25, 20).f;
    const b = ride(25, 40).f;
    expect(a).toBeGreaterThan(20);
    expect(a).toBeLessThan(45);
    expect(Math.abs(b - a)).toBeLessThan(0.5);
  });

  it("subida freia", () => {
    expect(ride(-10, 3, { f: 20, l: 0 }).f).toBeLessThan(12);
  });

  it("prancha atravessada (hockey stop) perde a velocidade; carve mantém", () => {
    const side = { f: 0, l: 20 };
    for (let i = 0; i < 60; i++) stepGround(side, 0, 0, opts(0), 1 / 60);
    expect(Math.hypot(side.f, side.l)).toBeLessThan(3);

    // Carve suave: a prancha gira 30°/s em relação ao movimento
    const carve = { f: 20, l: 0 };
    for (let i = 0; i < 60; i++) {
      const a = (0.5 * Math.PI) / 180;
      const f = carve.f * Math.cos(a) + carve.l * Math.sin(a);
      carve.l = -carve.f * Math.sin(a) + carve.l * Math.cos(a);
      carve.f = f;
      stepGround(carve, 0, 0, { ...opts(0), drag: 0 }, 1 / 60);
    }
    const sp = Math.hypot(carve.f, carve.l);
    expect(sp).toBeGreaterThan(17);
    // Curva nunca cria velocidade (era o "motor" escondido do carve)
    expect(sp).toBeLessThanOrEqual(20);
  });
});
