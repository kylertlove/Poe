import { describe, expect, it } from "vitest";
import { Camera } from "../src/engine/camera";
import { isInBounds } from "../src/utils/game-utils";

describe("isInBounds (GameUtils.isInBounds)", () => {
  // 1000 x 500 window: 50 units wide, 25 units tall, centered on (0, 0).
  const cam = () => {
    const c = new Camera();
    c.setViewport(1000, 500);
    return c;
  };

  it("is true for the center", () => {
    expect(isInBounds({ x: 0, y: 0 }, cam())).toBe(true);
  });

  it("uses strict edges at +-25 in X and +-12.5 in Y", () => {
    const c = cam();
    expect(isInBounds({ x: 24.9, y: 0 }, c)).toBe(true);
    expect(isInBounds({ x: 25, y: 0 }, c)).toBe(false);
    expect(isInBounds({ x: -24.9, y: 0 }, c)).toBe(true);
    expect(isInBounds({ x: -25, y: 0 }, c)).toBe(false);
    expect(isInBounds({ x: 0, y: 12.4 }, c)).toBe(true);
    expect(isInBounds({ x: 0, y: 12.5 }, c)).toBe(false);
    expect(isInBounds({ x: 0, y: -12.4 }, c)).toBe(true);
    expect(isInBounds({ x: 0, y: -12.5 }, c)).toBe(false);
  });

  it("moves with the camera", () => {
    const c = cam();
    c.follow(10, 0);
    // window X range is (-15, 35)
    expect(isInBounds({ x: 30, y: 0 }, c)).toBe(true);
    expect(isInBounds({ x: -16, y: 0 }, c)).toBe(false);
  });
});
