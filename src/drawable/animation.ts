/**
 * Looping frame animation driven by game time (seconds).
 * Replaces Java `Animation`, which used `System.nanoTime` and integer division.
 * Time left over after a frame change carries into the next one, so the frame rate stays exact.
 */
export class Animation<T> {
  private index = 0;
  private elapsed = 0;
  private readonly period: number;

  constructor(
    private readonly frames: readonly T[],
    fps: number,
  ) {
    if (frames.length === 0) {
      throw new Error("Animation needs at least one frame");
    }
    if (fps <= 0) {
      throw new Error("Animation fps must be positive");
    }
    this.period = 1 / fps;
  }

  update(dt: number): void {
    this.elapsed += dt;
    while (this.elapsed >= this.period) {
      this.elapsed -= this.period;
      this.index = (this.index + 1) % this.frames.length;
    }
  }

  current(): T {
    return this.frames[this.index];
  }

  /** Returns to the first frame, so the next movement starts from the standing pose. */
  reset(): void {
    this.index = 0;
    this.elapsed = 0;
  }
}
