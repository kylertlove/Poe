import type { Point } from "../../engine/camera";
import { isNearEntity } from "../../detection/player-detector";
import { Captain } from "../../game-objects/entities/intelligent/captain";
import type { IntelligentEntity } from "../../game-objects/entities/intelligent/intelligent-entity";
import { Grunt } from "../../game-objects/entities/intelligent/grunt";
import { Wall } from "../../game-objects/structures/wall";
import { randomIntInRange } from "../../utils/math";
import type { Random } from "../../utils/rng";
import { tryToBuildBuilding } from "../../utils/structure-utils";
import type { LevelBuilder, LevelContents } from "./level-builder";

/** Full width and height of the level, in world units (Java `maxWidth`, `maxHeight`). */
const MAX_SIZE = 100;
const HALF = MAX_SIZE / 2;
/** Spawns stay inside the border: Java `(maxWidth - 10) / 2`. */
const SPAWN_HALF = (MAX_SIZE - 10) / 2;
const GRUNT_COUNT = 50;
const CAPTAIN_COUNT = 15;

/**
 * Picks a random spawn inside the border, re-rolling until the enemy would not start within its
 * own view distance of the player. Enemies never start already spotting Poe.
 */
function spawnOutsideView<T extends IntelligentEntity>(
  rng: Random,
  playerStart: Point,
  create: (x: number, y: number) => T,
): T {
  for (;;) {
    const enemy = create(
      randomIntInRange(rng, -SPAWN_HALF, SPAWN_HALF),
      randomIntInRange(rng, -SPAWN_HALF, SPAWN_HALF),
    );
    if (!isNearEntity(playerStart, enemy, enemy.viewDistance)) return enemy;
  }
}

/**
 * Port of Java `Level1`. Border walls, random buildings, and 50 grunts and 15 captains spawned
 * inside the border. Order follows Java `init`: enemies, then walls.
 */
export class Level1 implements LevelBuilder {
  readonly name = "Level 1";
  readonly halfSize = HALF;

  build(rng: Random, nextId: () => number, playerStart: Point): LevelContents {
    const enemies = this.createEnemies(rng, nextId, playerStart);
    const walls = this.createWalls(rng, nextId);
    return { walls, enemies };
  }

  private createEnemies(rng: Random, nextId: () => number, playerStart: Point): IntelligentEntity[] {
    const enemies: IntelligentEntity[] = [];
    for (let i = 0; i < GRUNT_COUNT; i++) {
      const id = nextId();
      enemies.push(spawnOutsideView(rng, playerStart, (x, y) => new Grunt(id, x, y)));
    }
    for (let i = 0; i < CAPTAIN_COUNT; i++) {
      const id = nextId();
      enemies.push(spawnOutsideView(rng, playerStart, (x, y) => new Captain(id, x, y)));
    }
    return enemies;
  }

  private createWalls(rng: Random, nextId: () => number): Wall[] {
    const walls: Wall[] = [
      new Wall(nextId(), 0, HALF, MAX_SIZE, 1), // top
      new Wall(nextId(), 0, -HALF, MAX_SIZE, 1), // bottom
      new Wall(nextId(), HALF, 0, 1, MAX_SIZE), // right
      new Wall(nextId(), -HALF, 0, 1, MAX_SIZE), // left
    ];
    // Each grid cell has a 1 in 1001 chance to try a building (Java: nextInt(1001) < 1).
    for (let x = -HALF; x < HALF; x++) {
      for (let y = -HALF; y < HALF; y++) {
        if (randomIntInRange(rng, 0, 1000) < 1) {
          tryToBuildBuilding(rng, walls, x, y, nextId);
        }
      }
    }
    return walls;
  }
}
