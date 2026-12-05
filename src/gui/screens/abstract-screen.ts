import type { Camera, Point } from "../../engine/camera";
import type { Renderer } from "../../engine/renderer";

/**
 * Java `AbstractScreenHandler`. A screen draws in two passes (background, then foreground) and
 * may handle clicks in world space.
 */
export abstract class AbstractScreenHandler {
  constructor(
    protected readonly renderer: Renderer,
    protected readonly camera: Camera,
  ) {}

  /** Draws the screen. Background first, then foreground, as in Java `openGui`. */
  openGui(): void {
    this.renderBackground();
    this.renderForeground();
  }

  abstract renderBackground(): void;

  abstract renderForeground(): void;

  /** Handles a left click at `p`, in world units. No-op by default, as in Java. */
  clickHandler(_p: Point): void {}
}
