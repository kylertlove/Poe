/** Default detection radius in world units (Java `DetectableEntity.getViewDistance`). */
export const DEFAULT_VIEW_DISTANCE = 4;

export interface DetectableEntity {
  readonly viewDistance: number;
}
