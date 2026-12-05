import type { Box } from "../../detection/collision";
import { GameObject } from "../game-object";
import { Wall } from "./wall";

/**
 * Port of Java `Building`. It is not stored in the world. It produces the walls, and `footprint()`
 * gives the box used to test placement. The layout matches Java: the top wall at `Y + h/2`, the
 * left and right walls at `X` and `X + w`, and no bottom wall (open on the bottom, by choice).
 * Placement uses the footprint, not a box centered on `X` (fixed, see plan section 6).
 */
export class Building extends GameObject {
  constructor(x: number, y: number, width: number, height: number) {
    super(0, x, y, width, height, 0);
  }

  /** Box covering X..X+w horizontally and Y-h/2..Y+h/2 vertically, for placement checks. */
  footprint(): Box {
    return { x: this.x + this.width / 2, y: this.y, width: this.width, height: this.height };
  }

  /** Walls in Java order: top, left, right. Ids come from `nextId`. */
  buildStructure(nextId: () => number): Wall[] {
    const top = new Wall(nextId(), this.x + this.width / 2, this.y + this.height / 2, this.width, 1);
    const left = new Wall(nextId(), this.x, this.y, 1, this.height);
    const right = new Wall(nextId(), this.x + this.width, this.y, 1, this.height);
    return [top, left, right];
  }
}
