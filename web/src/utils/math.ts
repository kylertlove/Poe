import type { Point } from "../engine/camera";
import type { Random } from "./rng";

/**
 * Angle in degrees from (x2, y2) to (x1, y1), using the Java formula
 * `atan2(x1 - x2, y1 - y2)`. Same argument order and result as `MathUtils.getAngle`.
 */
export function getAngle(x1: number, y1: number, x2: number, y2: number): number {
  return (Math.atan2(x1 - x2, y1 - y2) * 180) / Math.PI;
}

/** Straight-line distance between two points. */
export function getDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Unit vector from `from` toward `to`, in world space (Y up). Returns (0, 1) when the points
 * coincide so callers always get a usable direction.
 */
export function unitDirection(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return { x: 0, y: 1 };
  return { x: dx / len, y: dy / len };
}

/** Integer in [min, max], both ends inclusive. Same range as `MathUtils.getRandomNumberFromRange`. */
export function randomIntInRange(rng: Random, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}
