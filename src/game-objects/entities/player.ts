import type { Point } from "../../engine/camera";
import { Entity } from "./entity";

const PLAYER_STATS = {
  width: 1.5,
  height: 1.5,
  health: 50,
  velocity: 6,
  attackDamage: 1,
} as const;

export class Player extends Entity {
  /** True when the last update actually moved Poe, after collisions. */
  isMoving = false;

  constructor(id: number, x = 0, y = 0) {
    super(id, x, y, PLAYER_STATS);
  }

  /**
   * Moves by `intent` (each axis -1, 0, or 1). Collision flags block motion per axis, as in Java.
   * Diagonal intent is normalized so diagonal speed equals straight speed. Java does not normalize
   * (plan issue 10). Movement flags are reset at the end, as in Java.
   */
  update(dt: number, intent: Point): void {
    let ix = intent.x;
    let iy = intent.y;
    if ((ix < 0 && !this.canMoveLeft) || (ix > 0 && !this.canMoveRight)) ix = 0;
    if ((iy > 0 && !this.canMoveUp) || (iy < 0 && !this.canMoveDown)) iy = 0;

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    this.isMoving = ix !== 0 || iy !== 0;
    this.x += ix * this.velocity * dt;
    this.y += iy * this.velocity * dt;
    this.resetMovement();
  }
}
