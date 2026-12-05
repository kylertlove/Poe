import { IntelligentEntity } from "./intelligent-entity";

/** Java `Captain`: 2.0 size, velocity 4, health 20, damage 7, view distance 14. */
export class Captain extends IntelligentEntity {
  constructor(id: number, x: number, y: number) {
    super(
      id,
      x,
      y,
      { width: 2, height: 2, health: 20, velocity: 4, attackDamage: 7 },
      14,
    );
  }
}
