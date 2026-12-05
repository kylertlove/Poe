import type { Point } from "../../../engine/camera";
import type { GameClock } from "../../../engine/timers";
import { BOW } from "./projectile/bow";
import { Projectile, type ProjectileStats } from "./projectile/projectile";
import { THROWING_STAR } from "./projectile/throwing-star";
import { Melee } from "./melee/melee";
import { SHORT_SWORD } from "./melee/short-sword";

/** Java `Player` projectile array length. Shots past this are skipped until a slot frees up. */
export const PROJECTILE_POOL_SIZE = 15;

/** Ranged weapons in selection order. Keys 1 and 2 pick by index, the wheel cycles. */
const RANGED_WEAPONS: readonly ProjectileStats[] = [THROWING_STAR, BOW];

interface PoolSlot {
  readonly kind: number;
  readonly projectile: Projectile;
}

/**
 * The player's weapons (Java `Player` weapon state). Holds the ranged selection, the projectile
 * pool, the melee blade, and the cooldown flags. Cooldowns use `GameClock`, so they pause with
 * the game (plan issue 4).
 */
export class WeaponLoadout {
  readonly melee = new Melee(SHORT_SWORD);
  private activeRangedIndex = 0;
  private readonly pool: Array<PoolSlot | undefined> = new Array<PoolSlot | undefined>(
    PROJECTILE_POOL_SIZE,
  ).fill(undefined);
  private rangedReady = true;
  private swinging = false;
  /** Java `melee.isActive`: set when a swing starts, consumed once by the world. */
  private meleeHitPending = false;

  get activeRangedName(): string {
    return RANGED_WEAPONS[this.activeRangedIndex]?.name ?? "";
  }

  get isSwinging(): boolean {
    return this.swinging;
  }

  /** False while the ranged cooldown runs. Java `Player` ranged flag. */
  get canRangedAttack(): boolean {
    return this.rangedReady;
  }

  selectRanged(index: number): void {
    if (index >= 0 && index < RANGED_WEAPONS.length) {
      this.activeRangedIndex = index;
    }
  }

  cycleRanged(): void {
    this.activeRangedIndex = (this.activeRangedIndex + 1) % RANGED_WEAPONS.length;
  }

  /**
   * Java `rangeAttack`: fires the active ranged weapon from `origin` toward `aim`. The cooldown
   * starts even when the pool is full, as in Java.
   */
  tryRangedAttack(origin: Point, aim: Point, clock: GameClock): void {
    if (!this.rangedReady) return;
    this.rangedReady = false;

    const kind = this.activeRangedIndex;
    const projectile = this.acquire(kind);
    if (projectile) {
      projectile.launch(origin, aim);
    }
    const stats = RANGED_WEAPONS[kind];
    clock.schedule(stats?.cooldownMs ?? 0, () => {
      this.rangedReady = true;
    });
  }

  /** Java `meleeAttack`: starts a swing and arms one hit. Ignored while already swinging. */
  trySwing(clock: GameClock): void {
    if (this.swinging) return;
    this.swinging = true;
    this.meleeHitPending = true;
    clock.schedule(this.melee.cooldownMs, () => {
      this.swinging = false;
    });
  }

  /** Positions the blade while swinging (Java only updates the melee during a swing). */
  placeMelee(origin: Point, aim: Point): void {
    if (this.swinging) {
      this.melee.placeFor(origin, aim);
    }
  }

  /** Returns true once per swing, then clears. */
  takeMeleeHit(): boolean {
    const hit = this.meleeHitPending;
    this.meleeHitPending = false;
    return hit;
  }

  /** Moves active projectiles, then destroys any that left the world. */
  updateProjectiles(dt: number, isInside: (p: Point) => boolean): void {
    for (const slot of this.pool) {
      const projectile = slot?.projectile;
      if (!projectile || !projectile.isActive) continue;
      projectile.update(dt);
      if (!isInside(projectile)) {
        projectile.destroy();
      }
    }
  }

  /** Active projectiles, for collision checks. */
  *activeProjectiles(): Generator<Projectile> {
    for (const slot of this.pool) {
      if (slot && slot.projectile.isActive) {
        yield slot.projectile;
      }
    }
  }

  /**
   * Finds a free projectile. A free slot holding the same kind is reused, so the pool allocates
   * only on first use of a slot or after a weapon switch.
   */
  private acquire(kind: number): Projectile | undefined {
    for (let i = 0; i < this.pool.length; i++) {
      const slot = this.pool[i];
      if (slot && slot.projectile.isActive) continue;
      if (slot && slot.kind === kind) return slot.projectile;

      const stats = RANGED_WEAPONS[kind];
      if (!stats) return undefined;
      const projectile = new Projectile(stats);
      this.pool[i] = { kind, projectile };
      return projectile;
    }
    return undefined;
  }
}
