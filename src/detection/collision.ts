/** Tolerance for side-collision checks, so corner contact does not count as a side hit. */
export const MARGIN_OF_ERROR = 0.3;

/** Axis-aligned box. `x`, `y` is the center, as in the Java `GameObject`. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Movement permissions set each frame by collision. */
export interface Movement {
  canMoveLeft: boolean;
  canMoveRight: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

export function getLeft(b: Box): number {
  return b.x - b.width / 2;
}

export function getRight(b: Box): number {
  return b.x + b.width / 2;
}

export function getBottom(b: Box): number {
  return b.y - b.height / 2;
}

export function getTop(b: Box): number {
  return b.y + b.height / 2;
}

/** AABB overlap test. Touching edges do not count (strict comparisons, as in Java). */
export function isCollided(a: Box, b: Box): boolean {
  return getLeft(a) < getRight(b) && getRight(a) > getLeft(b) && getBottom(a) < getTop(b) && getTop(a) > getBottom(b);
}

/** True if `a` overlaps any box in `boxes`. Linear scan, so use it for setup, not per-frame work. */
export function isCollidedWithAny(a: Box, boxes: Iterable<Box>): boolean {
  for (const b of boxes) {
    if (isCollided(a, b)) return true;
  }
  return false;
}

/** The left side of `a` pushes into the right side of `b`. */
export function leftSideCollision(a: Box, b: Box): boolean {
  return (
    getLeft(a) < getRight(b) &&
    getRight(a) > getRight(b) &&
    getTop(a) - MARGIN_OF_ERROR > getBottom(b) &&
    getBottom(a) + MARGIN_OF_ERROR < getTop(b)
  );
}

/** The right side of `a` pushes into the left side of `b`. */
export function rightSideCollision(a: Box, b: Box): boolean {
  return (
    getRight(a) > getLeft(b) &&
    getLeft(a) < getLeft(b) &&
    getTop(a) - MARGIN_OF_ERROR > getBottom(b) &&
    getBottom(a) + MARGIN_OF_ERROR < getTop(b)
  );
}

/** The top of `a` pushes into the bottom of `b`. */
export function topCollision(a: Box, b: Box): boolean {
  return (
    getTop(a) > getBottom(b) &&
    getBottom(a) < getBottom(b) &&
    getLeft(a) + MARGIN_OF_ERROR < getRight(b) &&
    getRight(a) - MARGIN_OF_ERROR > getLeft(b)
  );
}

/** The bottom of `a` pushes into the top of `b`. */
export function bottomCollision(a: Box, b: Box): boolean {
  return (
    getBottom(a) < getTop(b) &&
    getTop(a) > getTop(b) &&
    getLeft(a) + MARGIN_OF_ERROR < getRight(b) &&
    getRight(a) - MARGIN_OF_ERROR > getLeft(b)
  );
}

/**
 * Clears the movement flags of `a` that face `b`, and the matching flags of `b` when it has them.
 * Same rules as `CollisionDetector.updateMoveableSingle`. Callers reset the flags each frame.
 */
export function updateMovement(a: Box & Movement, b: Box, bMovement?: Movement): void {
  if (leftSideCollision(a, b)) {
    a.canMoveLeft = false;
    if (bMovement) bMovement.canMoveRight = false;
  }
  if (rightSideCollision(a, b)) {
    a.canMoveRight = false;
    if (bMovement) bMovement.canMoveLeft = false;
  }
  if (topCollision(a, b)) {
    a.canMoveUp = false;
    if (bMovement) bMovement.canMoveDown = false;
  }
  if (bottomCollision(a, b)) {
    a.canMoveDown = false;
    if (bMovement) bMovement.canMoveUp = false;
  }
}
