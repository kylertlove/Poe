/** Visible width in world units. Matches the Java renderer (`unitsWide = 50`). */
export const UNITS_WIDE = 50;

export interface Point {
  x: number;
  y: number;
}

/**
 * Maps world units to CSS pixels.
 * World Y points up, screen Y points down. The camera center is at (x, y) in world space.
 */
export class Camera {
  x = 0;
  y = 0;
  private viewWidthPx = 1;
  private viewHeightPx = 1;

  constructor(readonly unitsWide: number = UNITS_WIDE) {}

  setViewport(widthPx: number, heightPx: number): void {
    this.viewWidthPx = Math.max(1, widthPx);
    this.viewHeightPx = Math.max(1, heightPx);
  }

  /** Visible height in world units. Derived from the window aspect ratio, as in the Java `getUnitsTall`. */
  get unitsTall(): number {
    return this.unitsWide * (this.viewHeightPx / this.viewWidthPx);
  }

  get pixelsPerUnit(): number {
    return this.viewWidthPx / this.unitsWide;
  }

  follow(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  worldToScreen(wx: number, wy: number): Point {
    const s = this.pixelsPerUnit;
    return {
      x: (wx - this.x + this.unitsWide / 2) * s,
      y: (this.y + this.unitsTall / 2 - wy) * s,
    };
  }

  screenToWorld(px: number, py: number): Point {
    const s = this.pixelsPerUnit;
    return {
      x: px / s - this.unitsWide / 2 + this.x,
      y: this.y + this.unitsTall / 2 - py / s,
    };
  }
}
