/** Fixed simulation step in seconds (60 Hz, same as the Java loop). */
export const FIXED_DT = 1 / 60;

/** Max simulation steps per rendered frame. Remaining backlog is dropped to avoid a spiral after a stall. */
export const MAX_UPDATES_PER_FRAME = 5;

/** Tolerance for floating-point error when comparing the accumulator to the step. */
const EPSILON = 1e-9;

export interface LoopHandlers {
  update(dt: number): void;
  render(): void;
}

/**
 * Fixed-timestep loop driven by requestAnimationFrame.
 * Updates run at a constant step; rendering runs once per frame.
 */
export class FixedStepLoop {
  private accumulator = 0;
  private lastTimeMs: number | null = null;
  private rafId: number | null = null;
  private fpsFrames = 0;
  private fpsWindowStartMs = 0;
  private fpsValue = 0;

  constructor(
    private readonly handlers: LoopHandlers,
    private readonly step: number = FIXED_DT,
  ) {}

  get fps(): number {
    return this.fpsValue;
  }

  start(): void {
    if (this.rafId !== null) return;
    const tick = (timeMs: number): void => {
      this.frame(timeMs);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  /** Runs fixed updates for the elapsed time, then one render. Takes a timestamp in milliseconds. */
  frame(timeMs: number): void {
    if (this.lastTimeMs === null) {
      this.lastTimeMs = timeMs;
      this.fpsWindowStartMs = timeMs;
    }
    this.accumulator += (timeMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = timeMs;

    let updates = 0;
    while (this.accumulator + EPSILON >= this.step) {
      if (updates === MAX_UPDATES_PER_FRAME) {
        this.accumulator = 0;
        break;
      }
      this.handlers.update(this.step);
      this.accumulator -= this.step;
      updates++;
    }

    this.handlers.render();
    this.trackFps(timeMs);
  }

  private trackFps(timeMs: number): void {
    this.fpsFrames++;
    const span = timeMs - this.fpsWindowStartMs;
    if (span >= 1000) {
      this.fpsValue = (this.fpsFrames * 1000) / span;
      this.fpsFrames = 0;
      this.fpsWindowStartMs = timeMs;
    }
  }
}
