import { describe, expect, it } from "vitest";
import { poseFromRide, type RideInput } from "@/features/snowboard-game/lib/riderRig";

const base: RideInput = {
  airborne: false,
  airHeight: 0,
  lean: 0,
  turn: 0,
  brake: 0,
  compression: 0,
  speed01: 0.3,
  tuck: false,
  t: 0,
};

describe("pose do rider", () => {
  it("agacha mais no carve forte, no freio, no pouso e no tuck", () => {
    const reto = poseFromRide(base).crouch;
    expect(poseFromRide({ ...base, lean: 0.7 }).crouch).toBeGreaterThan(reto);
    expect(poseFromRide({ ...base, brake: 0.9 }).crouch).toBeGreaterThan(reto);
    expect(poseFromRide({ ...base, compression: 0.5 }).crouch).toBeGreaterThan(reto);
    expect(poseFromRide({ ...base, tuck: true }).crouch).toBeGreaterThan(reto);
  });

  it("nunca fica reto nem passa do limite", () => {
    for (const lean of [-0.75, 0, 0.75])
      for (const compression of [0, 1, 3]) {
        const c = poseFromRide({ ...base, lean, compression, brake: 1, tuck: true }).crouch;
        expect(c).toBeGreaterThanOrEqual(0.15);
        expect(c).toBeLessThanOrEqual(1);
      }
  });

  it("olha pro nariz da prancha e encolhe no ar", () => {
    expect(poseFromRide(base).headTurn).toBeGreaterThan(0.6);
    const ar = poseFromRide({ ...base, airborne: true, airHeight: 2 });
    expect(ar.crouch).toBeGreaterThan(poseFromRide(base).crouch);
  });

  it("grab: encolhe mais e leva a mão da frente à prancha", () => {
    const ar = poseFromRide({ ...base, airborne: true, airHeight: 1 });
    const grab = poseFromRide({ ...base, airborne: true, airHeight: 1, grab: 1 });
    expect(grab.crouch).toBeGreaterThan(ar.crouch);
    expect(grab.crouch).toBeLessThanOrEqual(1);
    expect(grab.leadArmFwd).toBeGreaterThan(ar.leadArmFwd);
  });
});
