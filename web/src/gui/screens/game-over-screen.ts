import type { Camera } from "../../engine/camera";
import type { Renderer } from "../../engine/renderer";
import { AbstractScreenHandler } from "./abstract-screen";

/** Overlay color over the whole window. */
const DIM_COLOR = "rgba(0, 0, 0, 0.6)";
const TITLE_FONT = "bold 32px sans-serif";
const HINT_FONT = "16px sans-serif";
const TEXT_COLOR = "#ffffff";

/**
 * Game-over screen (plan section 5, issue 1). Java had no screen here. It dims the window and
 * shows the title and a hint to reload.
 */
export class GameOverScreen extends AbstractScreenHandler {
  constructor(renderer: Renderer, camera: Camera) {
    super(renderer, camera);
  }

  renderBackground(): void {
    this.renderer.fillScreen(DIM_COLOR);
  }

  renderForeground(): void {
    const r = this.renderer;
    r.drawTextAt("GAME OVER", r.widthPx / 2, r.heightPx / 2, TITLE_FONT, TEXT_COLOR);
    r.drawTextAt(
      "Reload the page to play again",
      r.widthPx / 2,
      r.heightPx / 2 + 40,
      HINT_FONT,
      TEXT_COLOR,
    );
  }
}
