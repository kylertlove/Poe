import { describe, expect, it } from "vitest";
import { PLAYER_ROW, facingRow } from "../src/engine/assets";
import { getAngle } from "../src/utils/math";

describe("facingRow", () => {
  it("maps screen directions to sprite rows, using the aim angle from getAngle", () => {
    // Player at origin; world y points up the screen, so +y is up.
    const aimAt = (x: number, y: number) => getAngle(x, y, 0, 0);
    expect(facingRow(aimAt(0, 5))).toBe(PLAYER_ROW.up);
    expect(facingRow(aimAt(0, -5))).toBe(PLAYER_ROW.down);
    expect(facingRow(aimAt(-5, 0))).toBe(PLAYER_ROW.left);
    expect(facingRow(aimAt(5, 0))).toBe(PLAYER_ROW.right);
  });
});
