/** Anything that deals damage on a cooldown (Java `AttackItems`). */
export interface AttackItem {
  readonly damageAmount: number;
  /** Delay before the next use, in game time (paused with the game). */
  readonly cooldownMs: number;
}
