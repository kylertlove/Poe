import type { Movement } from "../../detection/collision";
import { GameObject } from "../game-object";

/** Stats that differ per entity type. */
export interface EntityStats {
  width: number;
  height: number;
  health: number;
  velocity: number;
  attackDamage: number;
}

/**
 * Shared base for the player and enemies. Holds the per-frame movement flags that collision sets
 * (Java `canMove*`). Java kept these on `IntelligentEntity` and `Player`; both need them, so they live here.
 */
export abstract class Entity extends GameObject implements Movement {
  velocity: number;
  attackDamage: number;
  canMoveLeft = true;
  canMoveRight = true;
  canMoveUp = true;
  canMoveDown = true;

  constructor(id: number, x: number, y: number, stats: EntityStats) {
    super(id, x, y, stats.width, stats.height, stats.health);
    this.velocity = stats.velocity;
    this.attackDamage = stats.attackDamage;
  }

  /** Re-enables all four directions. Called at the end of each entity update, as in Java. */
  resetMovement(): void {
    this.canMoveLeft = true;
    this.canMoveRight = true;
    this.canMoveUp = true;
    this.canMoveDown = true;
  }
}
