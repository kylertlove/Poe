/**
 * Radial light in world units. Java `LightSource` drew three translucent polygons at the origin.
 * The port draws one darkness overlay with a clear center (plan section 4).
 * The light follows the player (plan Phase 7 check).
 */
export class LightSource {
  x = 0;
  y = 0;

  constructor(
    /** Radius inside which the overlay is fully clear. */
    readonly innerRadius: number,
    /** Radius at which the overlay reaches full darkness. */
    readonly outerRadius: number,
  ) {
    if (innerRadius < 0 || outerRadius <= innerRadius) {
      throw new Error("LightSource needs 0 <= innerRadius < outerRadius");
    }
  }

  follow(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }
}
