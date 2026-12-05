import { isCollidedWithAny } from "../detection/collision";
import { Building } from "../game-objects/structures/building";
import type { Wall } from "../game-objects/structures/wall";
import { randomIntInRange } from "./math";
import type { Random } from "./rng";

/**
 * Port of Java `StructureUtils.tryToBuildBuilding`. Draws a random 3 to 10 width and height, then
 * adds the walls only if the building box does not overlap an existing wall. Returns true if the
 * building was placed.
 */
export function tryToBuildBuilding(
  rng: Random,
  walls: Wall[],
  x: number,
  y: number,
  nextId: () => number,
): boolean {
  const building = new Building(x, y, randomIntInRange(rng, 3, 10), randomIntInRange(rng, 3, 10));
  if (isCollidedWithAny(building.footprint(), walls)) return false;
  walls.push(...building.buildStructure(nextId));
  return true;
}
