import { describe, expect, it } from "vitest";
import { GameClock } from "../src/engine/timers";
import { Captain } from "../src/game-objects/entities/intelligent/captain";
import { Grunt } from "../src/game-objects/entities/intelligent/grunt";
import { Wall } from "../src/game-objects/structures/wall";
import { World } from "../src/world/world";

const DT = 1 / 60;

/** One fixed-step frame, in the same order as Game.update: advance the clock, then the world. */
function step(world: World, clock: GameClock, intent = { x: 0, y: 0 }, dt = DT): void {
  clock.advance(dt);
  world.update(dt, intent, clock);
}

describe("World walls", () => {
  it("stops the player at a wall and keeps it there", () => {
    // Wall center x=3, width 1 → left edge at 2.5. Player half-width 0.75 means contact begins
    // before x = 1.75, so the player must stop well short of 2.0.
    const world = new World();
    world.walls.push(new Wall(world.generateId(), 3, 0, 1, 2));
    const clock = new GameClock();

    let xAfter30Frames = 0;
    for (let frame = 0; frame < 60; frame++) {
      step(world, clock, { x: 1, y: 0 });
      if (frame === 29) xAfter30Frames = world.player.x;
    }
    const xFinal = world.player.x;
    expect(xFinal).toBeLessThan(2);
    expect(xFinal).toBeGreaterThan(1.5);
    expect(xFinal).toBeCloseTo(xAfter30Frames, 10);
  });
});

describe("World enemies", () => {
  it("a grunt tracks the player inside its view distance (8) and ignores it outside", () => {
    const world = new World();
    const clock = new GameClock();
    const near = new Grunt(world.generateId(), 6, 0);
    const far = new Grunt(world.generateId(), 9, 0);
    world.addEnemy(near);
    world.addEnemy(far);

    step(world, clock);
    expect(near.isTrackingPlayerEntity).toBe(true);
    expect(far.isTrackingPlayerEntity).toBe(false);
  });

  it("a captain tracks at 14 units, where a grunt would not", () => {
    const world = new World();
    const clock = new GameClock();
    const captain = new Captain(world.generateId(), 12, 0);
    const grunt = new Grunt(world.generateId(), 12, 0);
    world.addEnemy(captain);
    world.addEnemy(grunt);

    step(world, clock);
    expect(captain.isTrackingPlayerEntity).toBe(true);
    expect(grunt.isTrackingPlayerEntity).toBe(false);
  });

  it("a touching grunt hits once (4 damage), then waits for the 1200 ms cooldown", () => {
    // Grunt at x=0.5 touches the player at the origin.
    // Frame 1: contact sets the flags and isAttackingEntity.
    // Frame 2: the blocked grunt attacks → 50 - 4 = 46.
    const world = new World();
    const clock = new GameClock();
    world.addEnemy(new Grunt(world.generateId(), 0.5, 0));

    step(world, clock); // frame 1
    step(world, clock); // frame 2
    expect(world.player.health).toBe(46);

    // Still within the cooldown after 1 s of game time.
    for (let i = 0; i < 60; i++) step(world, clock);
    expect(world.player.health).toBe(46);

    // Past 1200 ms of game time (advance 0.3 s more, so total > 1.2 s since the hit).
    clock.advance(0.3);
    world.update(DT, { x: 0, y: 0 }, clock);
    expect(world.player.health).toBe(42);
  });

  it("the attack cooldown does not finish while the clock is not advanced (pause)", () => {
    // Pausing means Game stops calling clock.advance. Frames run without time passing.
    const world = new World();
    const clock = new GameClock();
    world.addEnemy(new Grunt(world.generateId(), 0.5, 0));

    step(world, clock);
    step(world, clock); // hit → 46
    for (let i = 0; i < 600; i++) {
      world.update(DT, { x: 0, y: 0 }, clock); // no clock.advance: paused
    }
    expect(world.player.health).toBe(46);
  });

  it("removes an enemy destroyed during the frame, after the pass", () => {
    const world = new World();
    const clock = new GameClock();
    const grunt = new Grunt(world.generateId(), 6, 0);
    world.addEnemy(grunt);

    grunt.receiveHit(10); // 10 health → destroyed
    expect(grunt.isActive).toBe(false);
    expect(world.enemies.size).toBe(1);

    step(world, clock);
    expect(world.enemies.size).toBe(0);
  });
});
