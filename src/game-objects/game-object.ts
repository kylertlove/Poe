import { ScreenElement } from "./screen-element";

/**
 * Base for world objects with health. Removal is deferred: `destroy()` only marks the object
 * inactive, and the owning world removes it after its update pass (plan issue 2).
 */
export class GameObject extends ScreenElement {
  /** False once destroyed. Starts true (Java defaulted to false; the sweep needs live objects to be true). */
  isActive = true;
  rotation = 0;
  health: number;

  constructor(
    readonly id: number,
    x: number,
    y: number,
    width: number,
    height: number,
    health: number,
  ) {
    super(x, y, width, height);
    this.health = health;
  }

  /** Applies damage. Destroys the object when health reaches zero or below. */
  receiveHit(amount: number): void {
    this.health -= amount;
    if (this.health <= 0) {
      this.destroy();
    }
  }

  destroy(): void {
    this.isActive = false;
  }
}
