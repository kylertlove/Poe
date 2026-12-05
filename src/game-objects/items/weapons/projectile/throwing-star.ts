import type { ProjectileStats } from "./projectile";

/** Java `ThrowingStar`: 0.5 x 0.5, speed 35, damage 6, cooldown 600 ms. */
export const THROWING_STAR: ProjectileStats = {
  name: "Throwing star",
  width: 0.5,
  height: 0.5,
  speed: 35,
  damageAmount: 6,
  cooldownMs: 600,
};
