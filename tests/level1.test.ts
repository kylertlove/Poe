import { describe, expect, it } from "vitest";
import { Captain } from "../src/game-objects/entities/intelligent/captain";
import { Grunt } from "../src/game-objects/entities/intelligent/grunt";
import { Level1 } from "../src/world/levels/level1";
import { World } from "../src/world/world";
import { getDistance } from "../src/utils/math";

const SEED = 1;

type Box4 = [number, number, number, number];

/** Wall boxes and enemy positions, for comparing two levels. */
function geometry(world: World): { walls: Box4[]; enemies: Array<[string, number, number]> } {
  return {
    walls: world.walls.map((w): Box4 => [w.x, w.y, w.width, w.height]),
    enemies: [...world.enemies.values()].map((e): [string, number, number] => [
      e instanceof Captain ? "Captain" : "Grunt",
      e.x,
      e.y,
    ]),
  };
}

describe("Level1 border", () => {
  it("builds the four border walls on the 100 x 100 edge, in Java order", () => {
    const world = World.fromLevel(new Level1(), SEED);
    expect(world.halfSize).toBe(50);
    expect(world.walls.slice(0, 4).map((w): Box4 => [w.x, w.y, w.width, w.height])).toEqual([
      [0, 50, 100, 1],
      [0, -50, 100, 1],
      [50, 0, 1, 100],
      [-50, 0, 1, 100],
    ]);
  });
});

describe("Level1 enemies", () => {
  it("spawns 50 grunts and 15 captains", () => {
    const enemies = [...World.fromLevel(new Level1(), SEED).enemies.values()];
    expect(enemies.filter((e) => e instanceof Grunt)).toHaveLength(50);
    expect(enemies.filter((e) => e instanceof Captain)).toHaveLength(15);
  });

  it("spawns every enemy within -45 to 45 on both axes", () => {
    const enemies = [...World.fromLevel(new Level1(), SEED).enemies.values()];
    for (const e of enemies) {
      expect(e.x).toBeGreaterThanOrEqual(-45);
      expect(e.x).toBeLessThanOrEqual(45);
      expect(e.y).toBeGreaterThanOrEqual(-45);
      expect(e.y).toBeLessThanOrEqual(45);
    }
  });

  it("gives every object a unique id (player, enemies, walls)", () => {
    const world = World.fromLevel(new Level1(), SEED);
    const ids = [
      world.player.id,
      ...[...world.enemies.values()].map((e) => e.id),
      ...world.walls.map((w) => w.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Level1 seeds", () => {
  it("the same seed gives the same level", () => {
    expect(geometry(World.fromLevel(new Level1(), 7))).toEqual(
      geometry(World.fromLevel(new Level1(), 7)),
    );
  });

  it("different seeds give different levels", () => {
    expect(geometry(World.fromLevel(new Level1(), 7))).not.toEqual(
      geometry(World.fromLevel(new Level1(), 8)),
    );
  });

  it("matches the recorded layout for seed 1", () => {
    const g = geometry(World.fromLevel(new Level1(), SEED));
    expect({
      wallCount: g.walls.length,
      enemyCount: g.enemies.length,
      firstBuildingWalls: g.walls.slice(4, 10),
      firstEnemies: g.enemies.slice(0, 5),
    }).toMatchSnapshot();
  });

  it("never spawns an enemy within its view distance of the player start", () => {
    for (const seed of [1, 7, 8, 42]) {
      const world = World.fromLevel(new Level1(), seed);
      for (const enemy of world.enemies.values()) {
        expect(getDistance(world.player, enemy)).toBeGreaterThanOrEqual(enemy.viewDistance);
      }
    }
  });
});
