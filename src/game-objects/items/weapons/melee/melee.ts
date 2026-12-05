import type { Point } from "../../../../engine/camera";
import { getAngle, unitDirection } from "../../../../utils/math";
import { Item } from "../../item";
import type { AttackItem } from "../attack-item";

export interface MeleeStats {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  /** Extra reach past the blade's width, in world units (Java `strikingDistance`). */
  readonly strikingDistance: number;
  readonly damageAmount: number;
  readonly cooldownMs: number;
}

/** Java `Melee`: a blade placed in front of the player during a swing. */
export class Melee extends Item implements AttackItem {
  readonly name: string;
  readonly strikingDistance: number;
  readonly damageAmount: number;
  readonly cooldownMs: number;

  constructor(stats: MeleeStats) {
    super(stats.width, stats.height);
    this.name = stats.name;
    this.strikingDistance = stats.strikingDistance;
    this.damageAmount = stats.damageAmount;
    this.cooldownMs = stats.cooldownMs;
  }

  /**
   * Java `Melee.update`: the blade center sits `width + strikingDistance` from the attacker's
   * center, along the aim direction. Aim is in true world space (Y up), so no sign flip (plan
   * issue 3). Rotation is the aim angle.
   */
  placeFor(origin: Point, aim: Point): void {
    const dir = unitDirection(origin, aim);
    const reach = this.width + this.strikingDistance;
    this.x = origin.x + dir.x * reach;
    this.y = origin.y + dir.y * reach;
    this.rotation = getAngle(aim.x, aim.y, origin.x, origin.y);
  }
}
