import type { Point } from "../../../../engine/camera";
import { getAngle, unitDirection } from "../../../../utils/math";
import { Item } from "../../item";
import type { AttackItem } from "../attack-item";

export interface ProjectileStats {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  /** World units per second. */
  readonly speed: number;
  readonly damageAmount: number;
  readonly cooldownMs: number;
}

/**
 * Java `Projectile`. Pooled and reused: `launch` starts a flight, `update` moves it, and the
 * world destroys it on contact or at the world edge.
 */
export class Projectile extends Item implements AttackItem {
  readonly name: string;
  readonly speed: number;
  readonly damageAmount: number;
  readonly cooldownMs: number;
  private dirX = 0;
  private dirY = 1;

  constructor(stats: ProjectileStats) {
    super(stats.width, stats.height);
    this.name = stats.name;
    this.speed = stats.speed;
    this.damageAmount = stats.damageAmount;
    this.cooldownMs = stats.cooldownMs;
  }

  /** Starts a flight from `origin` toward `aim`, in world space. */
  launch(origin: Point, aim: Point): void {
    const dir = unitDirection(origin, aim);
    this.x = origin.x;
    this.y = origin.y;
    this.dirX = dir.x;
    this.dirY = dir.y;
    this.rotation = getAngle(aim.x, aim.y, origin.x, origin.y);
    this.isActive = true;
  }

  /** Moves along the flight direction at `speed` for `dt` seconds. */
  update(dt: number): void {
    this.x += this.dirX * this.speed * dt;
    this.y += this.dirY * this.speed * dt;
  }
}
