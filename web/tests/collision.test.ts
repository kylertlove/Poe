import { describe, expect, it } from "vitest";
import {
  type Box,
  type Movement,
  bottomCollision,
  isCollided,
  isCollidedWithAny,
  leftSideCollision,
  rightSideCollision,
  topCollision,
  updateMovement,
} from "../src/detection/collision";

const box = (x: number, y: number, width: number, height: number): Box => ({ x, y, width, height });

// Target box b is centered at the origin, 2 x 2: left -1, right 1, bottom -1, top 1.
const b = box(0, 0, 2, 2);

const freeMovement = (): Movement => ({ canMoveLeft: true, canMoveRight: true, canMoveUp: true, canMoveDown: true });

describe("isCollided (AABB)", () => {
  it("detects overlap", () => {
    expect(isCollided(box(0.5, 0, 2, 2), b)).toBe(true);
  });

  it("detects full containment", () => {
    expect(isCollided(box(0, 0, 0.5, 0.5), b)).toBe(true);
  });

  it("is false when separated", () => {
    expect(isCollided(box(5, 0, 1, 1), b)).toBe(false);
  });

  it("is false when edges only touch (strict inequality)", () => {
    // a left edge = 1, b right edge = 1
    expect(isCollided(box(1.5, 0, 1, 1), b)).toBe(false);
  });

  it("is symmetric", () => {
    const a = box(0.5, 0.5, 1, 1);
    expect(isCollided(a, b)).toBe(isCollided(b, a));
  });
});

describe("isCollidedWithAny", () => {
  it("is false for an empty list", () => {
    expect(isCollidedWithAny(box(0, 0, 1, 1), [])).toBe(false);
  });

  it("is true when any box overlaps", () => {
    expect(isCollidedWithAny(box(0.5, 0, 1, 1), [box(9, 9, 1, 1), b])).toBe(true);
  });
});

describe("side collisions", () => {
  // a's left side pushes into b's right side: a is to the right of b and overlaps its right edge.
  it("leftSideCollision: a's left side hits b's right side", () => {
    // a: left 0.5, right 2.5, top 0.5, bottom -0.5
    expect(leftSideCollision(box(1.5, 0, 2, 1), b)).toBe(true);
  });

  // a is to the left of b. Its right side hits b's left side.
  it("rightSideCollision: a's right side hits b's left side", () => {
    // a: left -2.5, right -0.5
    expect(rightSideCollision(box(-1.5, 0, 2, 1), b)).toBe(true);
  });

  it("left and right do not fire for the wrong side", () => {
    const aLeftOfB = box(-1.5, 0, 2, 1);
    const aRightOfB = box(1.5, 0, 2, 1);
    expect(leftSideCollision(aLeftOfB, b)).toBe(false);
    expect(rightSideCollision(aRightOfB, b)).toBe(false);
  });

  // a is below b and overlaps its bottom edge: a's top hits b's bottom.
  it("topCollision: a's top hits b's bottom", () => {
    // a: top -0.5, bottom -2.5, left -0.5, right 0.5
    expect(topCollision(box(0, -1.5, 1, 2), b)).toBe(true);
  });

  // a is above b and overlaps its top edge: a's bottom hits b's top.
  it("bottomCollision: a's bottom hits b's top", () => {
    // a: bottom 0.5, top 2.5
    expect(bottomCollision(box(0, 1.5, 1, 2), b)).toBe(true);
  });

  it("the margin ignores corner contact on the left side", () => {
    // a: width 2, height 1, x 1.5. Bottom edge = y - 0.5. Need bottom + 0.3 < top(b) = 1.
    expect(leftSideCollision(box(1.5, 1.2, 2, 1), b)).toBe(false); // bottom 0.7, 0.7 + 0.3 = 1.0, not < 1
    expect(leftSideCollision(box(1.5, 1.1, 2, 1), b)).toBe(true); // bottom 0.6, 0.6 + 0.3 = 0.9 < 1
  });

  it("the margin ignores corner contact on the bottom side", () => {
    // a: height 1, y 1.2 -> bottom 0.7 < 1 and top 1.7 > 1. Need left(a) + 0.3 < right(b) = 1.
    expect(bottomCollision(box(2.2, 1.2, 2, 1), b)).toBe(false); // left 1.2, 1.2 + 0.3 not < 1
    expect(bottomCollision(box(1.2, 1.2, 2, 1), b)).toBe(true); // left 0.2, 0.2 + 0.3 = 0.5 < 1
  });
});

describe("updateMovement (updateMoveableSingle)", () => {
  it("blocks the moving side and the matching side of an entity-like target", () => {
    // a sits to the right of b and overlaps its right edge, so a can't move left.
    const a = { ...box(1.5, 0, 2, 1), ...freeMovement() };
    const bMove = freeMovement();
    updateMovement(a, b, bMove);
    expect(a.canMoveLeft).toBe(false);
    expect(a.canMoveRight).toBe(true);
    expect(bMove.canMoveRight).toBe(false);
    expect(bMove.canMoveLeft).toBe(true);
  });

  it("does not touch the target flags when the target has none", () => {
    const a = { ...box(1.5, 0, 2, 1), ...freeMovement() };
    updateMovement(a, b);
    expect(a.canMoveLeft).toBe(false);
  });

  it("leaves all flags true when nothing collides", () => {
    const a = { ...box(10, 0, 1, 1), ...freeMovement() };
    const bMove = freeMovement();
    updateMovement(a, b, bMove);
    expect(a).toMatchObject(freeMovement());
    expect(bMove).toEqual(freeMovement());
  });
});
