import { describe, expect, it } from "vitest";
import { GameClock } from "../src/engine/timers";
import { Grunt } from "../src/game-objects/entities/intelligent/grunt";
import { World } from "../src/world/world";

const DT = 1 / 60;
const IDLE = { aim: { x: 10, y: 0 }, melee: false, ranged: false };
const SWING_RIGHT = { aim: { x: 10, y: 0 }, melee: true, ranged: false };

describe("Java parity: melee", () => {
  it("does not hit an enemy that is not tracking the player yet (Java filter)", () => {
    // Blade center sits 1.2 units right of the player, inside the grunt. The grunt is not
    // flagged as tracking on the first frame, so Java's `isTrackingPlayerEntity` filter skips it.
    const world = new World();
    const clock = new GameClock();
    const grunt = new Grunt(world.generateId(), 1.2, 0);
    world.addEnemy(grunt);
    const startHealth = grunt.health;

    clock.advance(DT);
    world.update(DT, { x: 0, y: 0 }, clock, SWING_RIGHT);
    expect(grunt.health).toBe(startHealth);
  });

  it("hits an enemy in the blade once it is tracking, with the 5 damage of the short sword", () => {
    const world = new World();
    const clock = new GameClock();
    const grunt = new Grunt(world.generateId(), 1.2, 0);
    world.addEnemy(grunt);
    const startHealth = grunt.health;

    // Frame 1 (no swing) sets the grunt's tracking flag for the next frame.
    clock.advance(DT);
    world.update(DT, { x: 0, y: 0 }, clock, IDLE);
    expect(grunt.isTrackingPlayerEntity).toBe(true);

    // Frame 2 swings. The blade reaches the tracking grunt.
    clock.advance(DT);
    world.update(DT, { x: 0, y: 0 }, clock, SWING_RIGHT);
    expect(grunt.health).toBe(startHealth - 5);
  });
});
