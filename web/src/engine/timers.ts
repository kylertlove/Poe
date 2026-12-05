interface PendingTimer {
  id: number;
  dueAt: number;
  fn: () => void;
}

/**
 * Game-clock scheduler. Time only moves when `advance()` is called, so timers pause with the game
 * (Java used wall-clock `GameUtils.setTimeout`, which kept ticking during pause; plan issue 4).
 */
export class GameClock {
  private time = 0;
  private pending: PendingTimer[] = [];
  private nextId = 1;

  /** Elapsed game time in milliseconds. */
  get now(): number {
    return this.time;
  }

  /** Runs `fn` once after `delayMs` of game time. Returns an id for `cancel()`. */
  schedule(delayMs: number, fn: () => void): number {
    const id = this.nextId++;
    this.pending.push({ id, dueAt: this.time + delayMs, fn });
    return id;
  }

  cancel(id: number): void {
    this.pending = this.pending.filter((t) => t.id !== id);
  }

  /** Advances game time by `dtSeconds` and runs every timer that is now due, in due order. */
  advance(dtSeconds: number): void {
    this.time += dtSeconds * 1000;
    let next = this.takeNextDue();
    while (next) {
      next.fn();
      next = this.takeNextDue();
    }
  }

  private takeNextDue(): PendingTimer | undefined {
    let best: PendingTimer | undefined;
    let bestIndex = -1;
    for (const [i, t] of this.pending.entries()) {
      if (t.dueAt > this.time) continue;
      if (!best || t.dueAt < best.dueAt || (t.dueAt === best.dueAt && t.id < best.id)) {
        best = t;
        bestIndex = i;
      }
    }
    if (best) this.pending.splice(bestIndex, 1);
    return best;
  }
}
