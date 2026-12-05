import type { Point } from "../engine/camera";
import { getDistance } from "../utils/math";

/**
 * Java `PlayerDetector.entityNearEntity`: true when the centers are closer than `radius`.
 * Strict less-than, as in Java.
 */
export function isNearEntity(a: Point, b: Point, radius: number): boolean {
  return getDistance(a, b) < radius;
}
