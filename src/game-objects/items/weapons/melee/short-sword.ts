import type { MeleeStats } from "./melee";

/** Java `ShortSword`: 1 x 1, striking distance 0.2, damage 5, cooldown 200 ms. */
export const SHORT_SWORD: MeleeStats = {
  name: "Short sword",
  width: 1,
  height: 1,
  strikingDistance: 0.2,
  damageAmount: 5,
  cooldownMs: 200,
};
