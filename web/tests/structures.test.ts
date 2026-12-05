import { describe, expect, it } from "vitest";
import { getLeft, getRight, getTop, isCollidedWithAny } from "../src/detection/collision";
import { Building } from "../src/game-objects/structures/building";
import { Wall } from "../src/game-objects/structures/wall";
import { mulberry32 } from "../src/utils/rng";
import { tryToBuildBuilding } from "../src/utils/structure-utils";

describe("Building walls (Java layout)", () => {
  // Building at X=0, Y=0, w=4, h=3. Java places the top wall at (X + w/2, Y + h/2), the left
  // wall at X, and the right wall at X + w. There is no bottom wall.
  it("produces top, left, and right walls, in that order, with no bottom wall", () => {
    let id = 1;
    const walls = new Building(0, 0, 4, 3).buildStructure(() => id++);
    expect(walls.map((w): number[] => [w.x, w.y, w.width, w.height])).toEqual([
      [2, 1.5, 4, 1],
      [0, 0, 1, 3],
      [4, 0, 1, 3],
    ]);
  });

  it("centers the top wall on the top edge (Y + h/2)", () => {
    const building = new Building(0, 0, 4, 3);
    const [top] = building.buildStructure(() => 0);
    expect(top?.y).toBe(getTop(building)); // 1.5
  });

  it("placement footprint spans X..X+w, so it covers the building's drawn area", () => {
    const building = new Building(0, 0, 4, 3);
    expect(getLeft(building.footprint())).toBe(0);
    expect(getRight(building.footprint())).toBe(4);
  });

  it("placement rejects a wall that sits inside the right half of the footprint", () => {
    // Wall spans x 3..4, y -0.5..0.5. It is inside the footprint (0..4) but outside a box
    // centered on X (-2..2).
    const building = new Building(0, 0, 4, 3);
    const wall = new Wall(9, 3.5, 0, 1, 1);
    expect(isCollidedWithAny(building.footprint(), [wall])).toBe(true);
  });
});

describe("tryToBuildBuilding", () => {
  it("places a building when there is nothing in the way", () => {
    const walls: Wall[] = [];
    let id = 1;
    const placed = tryToBuildBuilding(mulberry32(3), walls, 0, 0, () => id++);
    expect(placed).toBe(true);
    expect(walls).toHaveLength(3);
  });

  it("does not place a building that overlaps an existing wall", () => {
    // A 10 x 10 wall at the origin overlaps any building (sides 3 to 10) centered there.
    const blocker = new Wall(99, 0, 0, 10, 10);
    const walls: Wall[] = [blocker];
    let id = 100;
    const placed = tryToBuildBuilding(mulberry32(3), walls, 0, 0, () => id++);
    expect(placed).toBe(false);
    expect(walls).toHaveLength(1);
    expect(walls[0]).toBe(blocker);
  });
});
