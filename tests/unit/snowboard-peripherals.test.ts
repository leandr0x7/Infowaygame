import { describe, expect, it } from "vitest";
import {
  DESPAWN_BEHIND,
  POOL_SIZE,
  PeripheralPool,
} from "@/features/snowboard-game/lib/peripherals";

const always = (i: number) => () => i;

describe("pool de itens da pista", () => {
  it("reusa slots, coleta no trigger e ignora quem pula por cima", () => {
    const pool = new PeripheralPool(() => 0.5, () => 0, always(3));
    pool.reset(0);
    pool.update(0.016, 0, 0, 0, 10_000);
    const active = pool.slots.filter((s) => s.active);
    expect(active.length).toBeGreaterThan(0);
    expect(active.every((s) => s.item === 3)).toBe(true);

    const first = active.reduce((a, b) => (a.scroll < b.scroll ? a : b));
    // Em cima dele, mas no ar → não coleta
    expect(pool.update(0.016, first.x, first.scroll, 2, 10_000)).toHaveLength(0);
    const got = pool.update(0.016, first.x, first.scroll, 0, 10_000);
    expect(got).toHaveLength(1);
    expect(got[0]!.item).toBe(3);

    // Desce muito (no ar, sem coletar): ativos só perto do rider, pool fixo
    for (let s = 0; s <= 3000; s += 5) pool.update(0.016, 0, s, 5, 10_000);
    const alive = pool.slots.filter((s) => s.active);
    expect(pool.slots).toHaveLength(POOL_SIZE);
    expect(alive.length).toBeGreaterThan(3);
    expect(alive.every((s) => s.scroll >= 3000 - DESPAWN_BEHIND)).toBe(true);
  });

  it("não spawna fora da malha, depois da chegada nem onde a missão não pede", () => {
    const off = new PeripheralPool(Math.random, () => null, always(0));
    off.reset(0);
    off.update(0.016, 0, 0, 0, 10_000);
    expect(off.slots.some((s) => s.active)).toBe(false);

    const end = new PeripheralPool(Math.random, () => 0, always(0));
    end.reset(0);
    end.update(0.016, 0, 0, 0, 20);
    expect(end.slots.some((s) => s.active)).toBe(false);

    const none = new PeripheralPool(Math.random, () => 0, () => null);
    none.reset(0);
    none.update(0.016, 0, 0, 0, 10_000);
    expect(none.slots.some((s) => s.active)).toBe(false);
  });
});
