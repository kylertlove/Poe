import { describe, expect, it } from "vitest";
import { getAngle, getDistance, randomIntInRange } from "../src/utils/math";
import { mulberry32 } from "../src/utils/rng";

describe("getAngle (Java MathUtils.getAngle)", () => {
  // Java: atan2(x1 - x2, y1 - y2) in degrees.
  it("is 90 when the target is along +X (dx = 1, dy = 0)", () => {
    expect(getAngle(1, 0, 0, 0)).toBeCloseTo(90, 10);
  });

  it("is -90 when the target is along -X", () => {
    expect(getAngle(0, 0, 1, 0)).toBeCloseTo(-90, 10);
  });

  it("is 180 when the target is at dy = -1 (below in Y-up space)", () => {
    expect(getAngle(0, 0, 0, 1)).toBeCloseTo(180, 10);
  });

  it("is 0 when the target is at dy = +1", () => {
    expect(getAngle(0, 1, 0, 0)).toBeCloseTo(0, 10);
  });
});

describe("getDistance", () => {
  it("gives 5 for a 3-4-5 triangle", () => {
    expect(getDistance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("is symmetric and zero for the same point", () => {
    expect(getDistance({ x: 1, y: 2 }, { x: 4, y: 6 })).toBe(getDistance({ x: 4, y: 6 }, { x: 1, y: 2 }));
    expect(getDistance({ x: 7, y: -3 }, { x: 7, y: -3 })).toBe(0);
  });
});

describe("randomIntInRange (Java MathUtils.getRandomNumberFromRange)", () => {
  it("returns min when the RNG returns 0", () => {
    expect(randomIntInRange(() => 0, 3, 10)).toBe(3);
  });

  it("returns max when the RNG returns just under 1 (both ends inclusive)", () => {
    expect(randomIntInRange(() => 0.999999999, 3, 10)).toBe(10);
  });

  it("stays inside [min, max] for a seeded RNG and hits both ends", () => {
    const rng = mulberry32(42);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const n = randomIntInRange(rng, 3, 10);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(10);
      seen.add(n);
    }
    expect(seen.has(3)).toBe(true);
    expect(seen.has(10)).toBe(true);
  });
});
