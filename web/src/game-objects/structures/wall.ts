import { GameObject } from "../game-object";

/** Static, indestructible block. `x`, `y` is the center, as in Java `Wall`. */
export class Wall extends GameObject {
  constructor(id: number, x: number, y: number, width: number, height: number) {
    super(id, x, y, width, height, 0);
  }
}
