import { Animation } from "../drawable/animation";
import { loadImage } from "../drawable/sprite";

/** Player walk cycle speed, matching Java `Player` (fps = 6). */
export const PLAYER_WALK_FPS = 6;

/** Relative to the page URL, so it works at `/` in dev and `/Poe/` on GitHub Pages. */
const IMAGE_DIR = "assets/images/";

/** Poe's sprite sheet: columns are walk frames, rows are facing directions. */
export const PLAYER_SHEET = { frameWidth: 380, frameHeight: 360, columns: 4 } as const;

export const PLAYER_ROW = { down: 0, up: 1, left: 2, right: 3 } as const;

export interface GameSprites {
  playerSheet: HTMLImageElement;
  /** Walk frame column, 0 to 3. */
  playerWalk: Animation<number>;
  grunt: HTMLImageElement;
}

/**
 * Picks the sheet row for Poe's aim angle from `getAngle`. World y points up the screen, so an
 * angle near 0 means aiming up the screen, and near 180 means aiming down.
 */
export function facingRow(aimAngleDeg: number): number {
  const a = Math.abs(aimAngleDeg);
  if (a <= 45) return PLAYER_ROW.up;
  if (a >= 135) return PLAYER_ROW.down;
  return aimAngleDeg < 0 ? PLAYER_ROW.left : PLAYER_ROW.right;
}

/**
 * Loads every sprite the game draws. The Java `Captain` reuses Poe's front frame from the sheet.
 */
export async function loadSprites(): Promise<GameSprites> {
  const [playerSheet, grunt] = await Promise.all([
    loadImage(IMAGE_DIR + "Poe_sheet.png"),
    loadImage(IMAGE_DIR + "Grunt.png"),
  ]);
  return {
    playerSheet,
    playerWalk: new Animation([0, 1, 2, 3], PLAYER_WALK_FPS),
    grunt,
  };
}
