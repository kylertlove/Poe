import { Animation } from "../drawable/animation";
import { loadImage } from "../drawable/sprite";

/** Player walk cycle speed, matching Java `Player` (fps = 6). */
export const PLAYER_WALK_FPS = 6;

/** Relative to the page URL, so it works at `/` in dev and `/Poe/` on GitHub Pages. */
const IMAGE_DIR = "assets/images/";

export interface GameSprites {
  playerWalk: Animation<HTMLImageElement>;
  grunt: HTMLImageElement;
  captain: HTMLImageElement;
}

/**
 * Loads every sprite the game draws. The Java `Captain` reuses `Poe_test_1.png`,
 * so the captain sprite is the first player frame.
 */
export async function loadSprites(): Promise<GameSprites> {
  const [frames, grunt] = await Promise.all([
    Promise.all(
      ["Poe_test_1.png", "Poe_test_2.png", "Poe_test_3.png", "Poe_test_4.png"].map((name) =>
        loadImage(IMAGE_DIR + name),
      ),
    ),
    loadImage(IMAGE_DIR + "Grunt.png"),
  ]);
  return {
    playerWalk: new Animation(frames, PLAYER_WALK_FPS),
    grunt,
    captain: frames[0],
  };
}
