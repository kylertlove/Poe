import { IntelligentEntity } from "./intelligent-entity";

/** Java `Grunt`: 1.5 size, velocity 3, health 10, damage 4, view distance 8. */
export class Grunt extends IntelligentEntity {
  constructor(id: number, x: number, y: number) {
    super(
      id,
      x,
      y,
      { width: 1.5, height: 1.5, health: 10, velocity: 3, attackDamage: 4 },
      8,
    );
  }
}
