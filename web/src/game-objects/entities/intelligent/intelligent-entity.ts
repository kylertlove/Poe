import type { Point } from "../../../engine/camera";
import type { GameClock } from "../../../engine/timers";
import { getAngle } from "../../../utils/math";
import type { GameObject } from "../../game-object";
import { type EntityStats, Entity } from "../entity";
import { DEFAULT_VIEW_DISTANCE, type DetectableEntity } from "./detectable-entity";

/** Delay before the next contact attack. Java used 1200 ms of wall-clock time. */
const ATTACK_COOLDOWN_MS = 1200;

/**
 * Enemy base (Java `IntelligentEntity`). Moves toward its destination, one axis at a time, and
 * attacks when it is blocked by contact with its target. The world sets `isTrackingPlayerEntity`,
 * `isAttackingEntity`, and the destination each frame.
 */
export abstract class IntelligentEntity extends Entity implements DetectableEntity {
  readonly viewDistance: number;
  isTrackingPlayerEntity = false;
  isAttackingEntity = false;
  attackCooldownFinished = true;
  destinationX = 0;
  destinationY = 0;

  constructor(
    id: number,
    x: number,
    y: number,
    stats: EntityStats,
    viewDistance = DEFAULT_VIEW_DISTANCE,
  ) {
    super(id, x, y, stats);
    this.viewDistance = viewDistance;
  }

  /** Sets the point to move toward. Called by the world while the player is in view. */
  trackTarget(target: Point): void {
    this.destinationX = target.x;
    this.destinationY = target.y;
  }

  /**
   * Java `IntelligentEntity.update`: while tracking, steps toward the destination on each axis
   * unless that direction is blocked, faces the destination, and attacks if blocked by contact.
   * While not tracking, the enemy stays idle. Flags reset every frame.
   */
  update(dt: number, target: GameObject, clock: GameClock): void {
    if (this.isTrackingPlayerEntity) {
      const step = this.velocity * dt;
      if (this.destinationX < this.x && this.canMoveLeft) this.x -= step;
      if (this.destinationX > this.x && this.canMoveRight) this.x += step;
      if (this.destinationY > this.y && this.canMoveUp) this.y += step;
      if (this.destinationY < this.y && this.canMoveDown) this.y -= step;

      this.rotation = getAngle(this.destinationX, this.destinationY, this.x, this.y);
      this.attackPlayerEntity(target, clock);
    }
    this.resetMovement();
  }

  /** Java `attackPlayerEntity`: contact-blocked and off cooldown means one hit. */
  private attackPlayerEntity(target: GameObject, clock: GameClock): void {
    const blocked = !this.canMoveLeft || !this.canMoveRight || !this.canMoveUp || !this.canMoveDown;
    if (blocked && this.isAttackingEntity && this.attackCooldownFinished) {
      target.receiveHit(this.attackDamage);
      this.attackCooldownFinished = false;
      clock.schedule(ATTACK_COOLDOWN_MS, () => {
        this.attackCooldownFinished = true;
      });
    }
  }
}
