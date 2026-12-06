import { type Box, isCollided, type Movement, updateMovement } from "../detection/collision";
import { isNearEntity } from "../detection/player-detector";
import type { Point } from "../engine/camera";
import type { GameClock } from "../engine/timers";
import type { IntelligentEntity } from "../game-objects/entities/intelligent/intelligent-entity";
import { Player } from "../game-objects/entities/player";
import { WeaponLoadout } from "../game-objects/items/weapons/loadout";
import { Wall } from "../game-objects/structures/wall";
import { getAngle } from "../utils/math";
import { mulberry32 } from "../utils/rng";
import type { LevelBuilder } from "./levels/level-builder";

/**
 * Default half-width of the playable area, used when no level is given. Projectiles are destroyed
 * past this edge (plan issue 9). Levels set their own `halfSize`.
 */
export const WORLD_HALF_SIZE = 50;

export function isInsideWorld(p: Point, halfSize = WORLD_HALF_SIZE): boolean {
  return Math.abs(p.x) <= halfSize && Math.abs(p.y) <= halfSize;
}

/** Per-frame combat input from the game. `aim` is the cursor in world space. */
export interface CombatInput {
  readonly aim: Point;
  /** Left button held: swing the melee weapon. */
  readonly melee: boolean;
  /** Right button held: fire the active ranged weapon. */
  readonly ranged: boolean;
}

export const NO_COMBAT: CombatInput = { aim: { x: 0, y: 0 }, melee: false, ranged: false };

/**
 * Owns the player, enemies, walls, and weapons, and runs one fixed-step update. Follows the order
 * of Java `World.update`. Build a level with `World.fromLevel`.
 */
export class World {
  readonly player: Player;
  readonly enemies = new Map<number, IntelligentEntity>();
  /** Static collision boxes, from the level. */
  readonly walls: Wall[] = [];
  readonly weapons = new WeaponLoadout();
  /** Half the playable width and height. Projectiles past this edge are removed. */
  readonly halfSize: number;
  private nextId = 1;

  constructor(playerStart: Point = { x: 0, y: 0 }, halfSize = WORLD_HALF_SIZE) {
    this.player = new Player(this.generateId(), playerStart.x, playerStart.y);
    this.halfSize = halfSize;
  }

  /** Builds a world from a level. The same seed always gives the same level. */
  static fromLevel(level: LevelBuilder, seed: number): World {
    const world = new World({ x: 0, y: 0 }, level.halfSize);
    const contents = level.build(mulberry32(seed), () => world.generateId(), { x: 0, y: 0 });
    for (const enemy of contents.enemies) {
      world.addEnemy(enemy);
    }
    world.walls.push(...contents.walls);
    return world;
  }

  /** Per-world id counter. Java used a static counter in `Level1` (plan issue 7). */
  generateId(): number {
    return this.nextId++;
  }

  addEnemy(enemy: IntelligentEntity): void {
    this.enemies.set(enemy.id, enemy);
  }

  /**
   * One fixed-step update. Order, as in Java:
   * 1. Player moves (flags from last frame's collisions), aims, and fires or swings.
   * 2. Projectiles move and leave the world. The blade is placed during a swing.
   * 3. A swing hits each tracking enemy in the blade once (Java filters on `isTrackingPlayerEntity`).
   * 4. Each enemy moves and attacks, then tracking and contact are re-evaluated, and projectiles
   *    that touch it deal damage.
   * 5. Walls block tracking enemies and stop projectiles. Collisions set movement flags for the
   *    next frame.
   * 6. Dead enemies are removed after the pass.
   * The caller advances `clock` before calling this.
   */
  update(dt: number, intent: Point, clock: GameClock, combat: CombatInput = NO_COMBAT): void {
    this.player.update(dt, intent);
    this.player.rotation = getAngle(combat.aim.x, combat.aim.y, this.player.x, this.player.y);

    const weapons = this.weapons;
    if (combat.ranged) weapons.tryRangedAttack(this.player, combat.aim, clock);
    if (combat.melee) weapons.trySwing(clock);
    weapons.updateProjectiles(dt, (p) => isInsideWorld(p, this.halfSize));
    weapons.placeMelee(this.player, combat.aim);

    if (weapons.takeMeleeHit()) {
      for (const enemy of this.enemies.values()) {
        if (enemy.isTrackingPlayerEntity && isCollided(weapons.melee, enemy)) {
          enemy.receiveHit(weapons.melee.damageAmount);
        }
      }
    }

    // Objects touching the player this frame. Entries with `movement` also get their flags blocked.
    const touching: Array<{ box: Box; movement?: Movement }> = [];

    for (const enemy of this.enemies.values()) {
      enemy.update(dt, this.player, clock);

      enemy.isTrackingPlayerEntity = isNearEntity(this.player, enemy, enemy.viewDistance);
      if (enemy.isTrackingPlayerEntity) {
        enemy.trackTarget(this.player);
      }

      if (isCollided(this.player, enemy)) {
        touching.push({ box: enemy, movement: enemy });
        enemy.isAttackingEntity = true;
      } else {
        enemy.isAttackingEntity = false;
      }

      for (const shot of weapons.activeProjectiles()) {
        if (isCollided(shot, enemy)) {
          shot.destroy();
          enemy.receiveHit(shot.damageAmount);
        }
      }

      // Tracking enemies cannot pass through walls.
      for (const wall of this.walls) {
        if (enemy.isTrackingPlayerEntity && isCollided(enemy, wall)) {
          updateMovement(enemy, wall);
        }
      }
    }

    for (const wall of this.walls) {
      for (const shot of weapons.activeProjectiles()) {
        if (isCollided(shot, wall)) {
          shot.destroy();
        }
      }
      if (isCollided(this.player, wall)) {
        touching.push({ box: wall });
      }
    }
    for (const item of touching) {
      updateMovement(this.player, item.box, item.movement);
    }

    // Deferred removal: runs after the pass, never mid-iteration (plan issue 2).
    for (const [id, enemy] of this.enemies) {
      if (!enemy.isActive) {
        this.enemies.delete(id);
      }
    }
  }
}
