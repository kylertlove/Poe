import { GameObject } from "../game-object";

/**
 * Base for held and thrown items (Java `Item`). Items are not in the world's enemy map, so they
 * use id 0. Health is a placeholder of 1.
 */
export abstract class Item extends GameObject {
  constructor(width: number, height: number) {
    super(0, 0, 0, width, height, 1);
  }
}
