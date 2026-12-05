import type { IntelligentEntity } from "../../game-objects/entities/intelligent/intelligent-entity";
import type { Wall } from "../../game-objects/structures/wall";
import type { Random } from "../../utils/rng";

/** Static and spawned content of one level. */
export interface LevelContents {
  readonly walls: Wall[];
  readonly enemies: IntelligentEntity[];
}

/** Port of Java `LevelBuilder`. Builds the walls and enemies of one level. */
export interface LevelBuilder {
  readonly name: string;
  /** Half the playable width and height. The border walls sit on this edge. */
  readonly halfSize: number;
  /** Builds walls and enemies. Every object id comes from `nextId`, in build order. */
  build(rng: Random, nextId: () => number): LevelContents;
}
