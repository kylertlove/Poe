import type { Camera } from "../engine/camera";
import type { Renderer } from "../engine/renderer";
import { DebugScreen } from "./screens/debug-screen";
import { GameOverScreen } from "./screens/game-over-screen";
import { PauseScreen } from "./screens/pause-screen";

/** Java `GuiManager`: holds the screens and gives them the renderer and camera. */
export class GuiManager {
  readonly pause: PauseScreen;
  readonly debug: DebugScreen;
  readonly gameOver: GameOverScreen;

  constructor(renderer: Renderer, camera: Camera, onResume: () => void) {
    this.pause = new PauseScreen(renderer, camera, onResume);
    this.debug = new DebugScreen(renderer);
    this.gameOver = new GameOverScreen(renderer, camera);
  }
}
