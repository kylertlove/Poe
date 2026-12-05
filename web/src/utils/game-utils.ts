import type { Camera, Point } from "../engine/camera";

/**
 * True if the point is inside the camera's visible area. Edges are strict, as in `GameUtils.isInBounds`.
 * Note: this checks the view, not the world. Phase 5 changes projectile removal (section 5.9 of the plan).
 */
export function isInBounds(p: Point, camera: Camera): boolean {
  const halfW = camera.unitsWide / 2;
  const halfH = camera.unitsTall / 2;
  return p.x > camera.x - halfW && p.x < camera.x + halfW && p.y > camera.y - halfH && p.y < camera.y + halfH;
}
