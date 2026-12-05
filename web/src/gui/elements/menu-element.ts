import type { Point } from "../../engine/camera";
import type { ElementClickAction } from "./element-click-action";

/** Java `MenuElement`: a clickable region in world units. */
export interface MenuElement {
  isClicked(p: Point): boolean;
  clickAction(action: ElementClickAction): void;
}
