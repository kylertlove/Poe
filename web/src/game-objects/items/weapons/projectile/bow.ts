import type { ProjectileStats } from "./projectile";

/** Java `Bow`: 0.15 x 0.75, speed 45, damage 10, cooldown 1000 ms. */
export const BOW: ProjectileStats = {
  name: "Bow",
  width: 0.15,
  height: 0.75,
  speed: 45,
  damageAmount: 10,
  cooldownMs: 1000,
};
