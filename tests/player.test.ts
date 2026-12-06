import { describe, expect, it } from "vitest";
import { Captain } from "../src/game-objects/entities/intelligent/captain";
import { Grunt } from "../src/game-objects/entities/intelligent/grunt";
import { GameClock } from "../src/engine/timers";
import { Player } from "../src/game-objects/entities/player";

describe("Player", () => {
  it("moves 6 units per second on one axis (Java velocity 6)", () => {
    const p = new Player(1);
    p.update(1, { x: 1, y: 0 });
    expect(p.x).toBeCloseTo(6, 10);
    expect(p.y).toBe(0);
  });

  it("normalizes diagonal intent so diagonal speed is 6 units per second", () => {
    // Without normalization the length would be 6 * sqrt(2), about 8.49.
    const p = new Player(1);
    p.update(1, { x: 1, y: 1 });
    expect(Math.hypot(p.x, p.y)).toBeCloseTo(6, 10);
  });

  it("does not move along an axis whose movement flag is cleared", () => {
    const p = new Player(1);
    p.canMoveRight = false;
    p.update(1, { x: 1, y: 0 });
    expect(p.x).toBe(0);
  });

  it("moves on the free axis when the other axis is blocked", () => {
    // Right is blocked; up is free. Intent (1, 1) becomes (0, 1), length 1, so y = 6.
    const p = new Player(1);
    p.canMoveRight = false;
    p.update(1, { x: 1, y: 1 });
    expect(p.x).toBe(0);
    expect(p.y).toBeCloseTo(6, 10);
  });

  it("resets all movement flags at the end of update (Java behavior)", () => {
    const p = new Player(1);
    p.canMoveLeft = false;
    p.canMoveDown = false;
    p.update(0, { x: 0, y: 0 });
    expect(p.canMoveLeft).toBe(true);
    expect(p.canMoveDown).toBe(true);
  });

  it("is destroyed when health reaches zero (Java 50 health)", () => {
    const p = new Player(1);
    expect(p.health).toBe(50);
    p.receiveHit(49);
    expect(p.isActive).toBe(true);
    p.receiveHit(1);
    expect(p.isActive).toBe(false);
  });
});

describe("Grunt and Captain stats", () => {
  it("Grunt matches Java values (velocity 3, health 10, damage 4, view 8)", () => {
    const g = new Grunt(2, 0, 0);
    expect([g.velocity, g.health, g.attackDamage, g.viewDistance]).toEqual([3, 10, 4, 8]);
  });

  it("Captain matches Java values (velocity 4, health 20, damage 7, view 14)", () => {
    const c = new Captain(3, 0, 0);
    expect([c.velocity, c.health, c.attackDamage, c.viewDistance]).toEqual([4, 20, 7, 14]);
  });

  it("moves toward its destination at velocity per second while tracking", () => {
    // Velocity 3 for 1 s of dt on x-axis, from x=0 toward x=10 → x = 3.
    const g = new Grunt(2, 0, 0);
    g.trackTarget({ x: 10, y: 0 });
    g.isTrackingPlayerEntity = true;
    g.update(1, new Player(99), new GameClock());
    expect(g.x).toBeCloseTo(3, 10);
    expect(g.y).toBe(0);
  });

  it("stays idle when not tracking (Java only moves tracking enemies)", () => {
    // Grunt at x=12, player at origin: outside view distance 8, so not tracking. 120 frames at
    // dt 1/60 must leave x unchanged at 12.
    const g = new Grunt(2, 12, 0);
    g.trackTarget({ x: 0, y: 0 });
    g.isTrackingPlayerEntity = false;
    const clock = new GameClock();
    for (let i = 0; i < 120; i++) {
      g.update(1 / 60, new Player(99), clock);
    }
    expect(g.x).toBe(12);
    expect(g.y).toBe(0);
  });
});

describe("Player isMoving", () => {
  it("is false when there is no intent or a wall blocks the only direction", () => {
    const p = new Player(1, 0, 0);
    p.update(0.1, { x: 0, y: 0 });
    expect(p.isMoving).toBe(false);
    p.canMoveRight = false;
    p.update(0.1, { x: 1, y: 0 });
    expect(p.isMoving).toBe(false);
    expect(p.x).toBe(0);
  });

  it("is true when Poe actually moves", () => {
    const p = new Player(1, 0, 0);
    p.update(0.1, { x: 0, y: 1 });
    expect(p.isMoving).toBe(true);
  });
});
