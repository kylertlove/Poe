import { describe, expect, it } from "vitest";
import { GameClock } from "../src/engine/timers";
import { Grunt } from "../src/game-objects/entities/intelligent/grunt";
import { PROJECTILE_POOL_SIZE, WeaponLoadout } from "../src/game-objects/items/weapons/loadout";
import { BOW } from "../src/game-objects/items/weapons/projectile/bow";
import { Projectile } from "../src/game-objects/items/weapons/projectile/projectile";
import { THROWING_STAR } from "../src/game-objects/items/weapons/projectile/throwing-star";
import { Wall } from "../src/game-objects/structures/wall";
import { unitDirection } from "../src/utils/math";
import { type CombatInput, isInsideWorld, World, WORLD_HALF_SIZE } from "../src/world/world";

const DT = 1 / 60;
const STILL = { x: 0, y: 0 };
const NO_FIRE: CombatInput = { aim: { x: 1, y: 0 }, melee: false, ranged: false };

describe("projectile flight", () => {
  it("throwing star moves 35 units per second (Java speed 35)", () => {
    // Aim along +X from the origin: 35 * 1 s = 35.
    const p = new Projectile(THROWING_STAR);
    p.launch({ x: 0, y: 0 }, { x: 1, y: 0 });
    p.update(1);
    expect(p.x).toBeCloseTo(35, 10);
    expect(p.y).toBeCloseTo(0, 10);
  });

  it("bow moves 45 units per second (Java speed 45)", () => {
    // Aim along +Y from the origin: 45 * 0.5 s = 22.5.
    const p = new Projectile(BOW);
    p.launch({ x: 0, y: 0 }, { x: 0, y: 1 });
    p.update(0.5);
    expect(p.x).toBeCloseTo(0, 10);
    expect(p.y).toBeCloseTo(22.5, 10);
  });

  it("flies toward the aim point, not a fixed axis", () => {
    // From (0,0) to (3,4): unit direction (0.6, 0.8). 35 * 1 s → x = 21, y = 28.
    const p = new Projectile(THROWING_STAR);
    p.launch({ x: 0, y: 0 }, { x: 3, y: 4 });
    p.update(1);
    expect(p.x).toBeCloseTo(21, 10);
    expect(p.y).toBeCloseTo(28, 10);
  });

  it("launches from the given origin (player center)", () => {
    // From (2,3) toward (2,10): direction (0,1). 35 * 0.1 s = 3.5 → y = 6.5, x stays 2.
    const p = new Projectile(THROWING_STAR);
    p.launch({ x: 2, y: 3 }, { x: 2, y: 10 });
    p.update(0.1);
    expect(p.x).toBeCloseTo(2, 10);
    expect(p.y).toBeCloseTo(6.5, 10);
  });

  it("unitDirection returns a unit vector, and (0, 1) for coincident points", () => {
    const d = unitDirection({ x: 0, y: 0 }, { x: 3, y: 4 });
    expect(d.x).toBeCloseTo(0.6, 10);
    expect(d.y).toBeCloseTo(0.8, 10);
    expect(unitDirection({ x: 1, y: 1 }, { x: 1, y: 1 })).toEqual({ x: 0, y: 1 });
  });
});

describe("weapon selection", () => {
  it("selects by index and cycles with wrap-around", () => {
    const w = new WeaponLoadout();
    expect(w.activeRangedName).toBe("Throwing star");
    w.selectRanged(1);
    expect(w.activeRangedName).toBe("Bow");
    w.cycleRanged();
    expect(w.activeRangedName).toBe("Throwing star");
    w.selectRanged(7);
    expect(w.activeRangedName).toBe("Throwing star");
  });
});

describe("ranged cooldowns (game time)", () => {
  it("throwing star fires once per 600 ms", () => {
    // Shot at t=0 starts a 600 ms cooldown. At t=0.5 s the shot is blocked. At t=0.7 s it fires.
    const w = new WeaponLoadout();
    const clock = new GameClock();
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    expect(Array.from(w.activeProjectiles())).toHaveLength(1);

    clock.advance(0.5);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    expect(Array.from(w.activeProjectiles())).toHaveLength(1);

    clock.advance(0.2);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    expect(Array.from(w.activeProjectiles())).toHaveLength(2);
  });

  it("bow fires once per 1000 ms", () => {
    // Shot at t=0 starts a 1000 ms cooldown. At t=0.9 s blocked. At t=1.1 s fires.
    const w = new WeaponLoadout();
    const clock = new GameClock();
    w.selectRanged(1);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    clock.advance(0.9);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    expect(Array.from(w.activeProjectiles())).toHaveLength(1);

    clock.advance(0.2);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    expect(Array.from(w.activeProjectiles())).toHaveLength(2);
  });

  it("reuses a free pooled projectile instead of allocating", () => {
    const w = new WeaponLoadout();
    const clock = new GameClock();
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    const first = Array.from(w.activeProjectiles())[0];
    first?.destroy();

    clock.advance(0.7);
    w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
    expect(Array.from(w.activeProjectiles())[0]).toBe(first);
  });

  it("caps active projectiles at the pool size (15), as in Java", () => {
    const w = new WeaponLoadout();
    const clock = new GameClock();
    for (let i = 0; i < PROJECTILE_POOL_SIZE + 1; i++) {
      w.tryRangedAttack(STILL, { x: 1, y: 0 }, clock);
      clock.advance(0.7);
    }
    expect(Array.from(w.activeProjectiles())).toHaveLength(PROJECTILE_POOL_SIZE);
  });
});

describe("melee", () => {
  it("places the blade at width + striking distance (1 + 0.2) along the aim", () => {
    const w = new WeaponLoadout();
    const clock = new GameClock();
    w.trySwing(clock);
    w.placeMelee(STILL, { x: 1, y: 0 });
    expect(w.melee.x).toBeCloseTo(1.2, 10);
    expect(w.melee.y).toBeCloseTo(0, 10);
  });

  it("arms one hit per swing and ignores swings during the 200 ms cooldown", () => {
    const w = new WeaponLoadout();
    const clock = new GameClock();
    w.trySwing(clock);
    expect(w.takeMeleeHit()).toBe(true);
    expect(w.takeMeleeHit()).toBe(false);

    clock.advance(0.1);
    w.trySwing(clock);
    expect(w.takeMeleeHit()).toBe(false);

    clock.advance(0.25);
    w.trySwing(clock);
    expect(w.takeMeleeHit()).toBe(true);
  });
});

describe("combat in the world", () => {
  it("a swing hits an enemy in the blade once per swing (short sword 5 damage)", () => {
    // Blade center at x = 1.2, width 1 → spans 0.7..1.7. Grunt at x = 1.2, width 1.5 → spans
    // 0.45..1.95, so they overlap. dt = 0 keeps everything still. Grunt health 10 → 5 → 0.
    const world = new World();
    const grunt = new Grunt(world.generateId(), 1.2, 0);
    world.addEnemy(grunt);
    const clock = new GameClock();
    const swing: CombatInput = { aim: { x: 1, y: 0 }, melee: true, ranged: false };
    const idle: CombatInput = { aim: { x: 1, y: 0 }, melee: false, ranged: false };

    // Idle frame first: the grunt must be flagged as tracking before Java's filter lets a hit land.
    world.update(0, STILL, clock, idle);
    world.update(0, STILL, clock, swing);
    expect(grunt.health).toBe(5);

    // Button still held, but the 200 ms cooldown has not passed, so no second hit.
    world.update(0, STILL, clock, swing);
    expect(grunt.health).toBe(5);

    clock.advance(0.25);
    world.update(0, STILL, clock, swing);
    expect(grunt.health).toBe(0);
  });

  it("a throwing star that reaches an enemy deals 6 damage and is destroyed", () => {
    // Grunt starts at x = 5 (view distance 8, so it approaches at 3 u/s). The star moves 35 u/s
    // from the origin and reaches the grunt's left edge (x = 4.25) within a few frames. One hit:
    // health 10 - 6 = 4.
    const world = new World();
    const grunt = new Grunt(world.generateId(), 5, 0);
    world.addEnemy(grunt);
    const clock = new GameClock();

    world.update(DT, STILL, clock, { aim: { x: 1, y: 0 }, melee: false, ranged: true });
    for (let i = 0; i < 120; i++) {
      clock.advance(DT);
      world.update(DT, STILL, clock, NO_FIRE);
    }
    expect(grunt.health).toBe(4);
    expect(Array.from(world.weapons.activeProjectiles())).toHaveLength(0);
  });

  it("a projectile is destroyed when it hits a wall", () => {
    // Wall at x = 5 spans 4.5..5.5. The star reaches the wall within about 8 frames at 35 u/s.
    const world = new World();
    world.walls.push(new Wall(world.generateId(), 5, 0, 1, 10));
    const clock = new GameClock();

    world.update(DT, STILL, clock, { aim: { x: 1, y: 0 }, melee: false, ranged: true });
    expect(Array.from(world.weapons.activeProjectiles())).toHaveLength(1);
    for (let i = 0; i < 60; i++) {
      clock.advance(DT);
      world.update(DT, STILL, clock, NO_FIRE);
    }
    expect(Array.from(world.weapons.activeProjectiles())).toHaveLength(0);
  });

  it("a projectile is destroyed at the world edge, not the screen edge", () => {
    // Speed 35 u/s. After 1 s it is at x = 35 (inside 50, still flying). After 120 frames (2 s)
    // it is past x = 50 and destroyed.
    const world = new World();
    const clock = new GameClock();

    world.update(DT, STILL, clock, { aim: { x: 1, y: 0 }, melee: false, ranged: true });
    for (let i = 0; i < 59; i++) {
      clock.advance(DT);
      world.update(DT, STILL, clock, NO_FIRE);
    }
    expect(Array.from(world.weapons.activeProjectiles())).toHaveLength(1);

    for (let i = 0; i < 61; i++) {
      clock.advance(DT);
      world.update(DT, STILL, clock, NO_FIRE);
    }
    expect(Array.from(world.weapons.activeProjectiles())).toHaveLength(0);
  });

  it("isInsideWorld uses the world half size", () => {
    expect(isInsideWorld({ x: WORLD_HALF_SIZE, y: 0 })).toBe(true);
    expect(isInsideWorld({ x: 0, y: -WORLD_HALF_SIZE })).toBe(true);
    expect(isInsideWorld({ x: WORLD_HALF_SIZE + 0.01, y: 0 })).toBe(false);
  });
});
