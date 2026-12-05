import type { Point } from "../../engine/camera";
import type { ElementClickAction } from "./element-click-action";
import type { MenuElement } from "./menu-element";

/**
 * Java `RectangleGui`. `x` and `y` are the center, in world units. The hit test uses strict
 * inequalities, as in Java `MenuElement.checkClick`, so an edge point is not a hit.
 */
export class RectangleGui implements MenuElement {
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {}

  updateLocation(x: number, y: number, width: number, height: number): void {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  isClicked(p: Point): boolean {
    return (
      p.x < this.x + this.width / 2 &&
      p.x > this.x - this.width / 2 &&
      p.y < this.y + this.height / 2 &&
      p.y > this.y - this.height / 2
    );
  }

  clickAction(action: ElementClickAction): void {
    action();
  }
}
