import type { Camera, Point } from "../../engine/camera";
import type { Renderer } from "../../engine/renderer";
import { RectangleGui } from "../elements/rectangle-gui";
import { AbstractScreenHandler } from "./abstract-screen";

/** Java `PauseScreen.buttonColor` (0.3, 0.3, 0.3, 0.8). */
const MENU_BOX_COLOR = "rgba(77, 77, 77, 0.8)";
const RESUME_BUTTON_COLOR = "rgba(77, 77, 77, 0.8)";
const TITLE_FONT = "bold 28px sans-serif";
const LABEL_FONT = "18px sans-serif";
const TEXT_COLOR = "#ffffff";

/** Java `resumeBtn` size, in world units. */
const RESUME_WIDTH = 4;
const RESUME_HEIGHT = 2;

/**
 * Java `PauseScreen`: a box at the camera center (half the visible width, three quarters of the
 * visible height), a title near the top, and a Resume button at the box center. Clicking the
 * button calls `onResume`.
 */
export class PauseScreen extends AbstractScreenHandler {
  private readonly menuBox = new RectangleGui(0, 0, 0, 0);
  private readonly resumeBtn = new RectangleGui(0, 0, RESUME_WIDTH, RESUME_HEIGHT);

  constructor(
    renderer: Renderer,
    camera: Camera,
    private readonly onResume: () => void,
  ) {
    super(renderer, camera);
  }

  renderBackground(): void {
    this.layout();
    const box = this.menuBox;
    this.renderer.fillWorldRect(
      box.x - box.width / 2,
      box.y - box.height / 2,
      box.width,
      box.height,
      MENU_BOX_COLOR,
    );
  }

  renderForeground(): void {
    this.layout();
    const r = this.renderer;
    r.drawTextAt("Paused", r.widthPx / 2, r.heightPx / 3, TITLE_FONT, TEXT_COLOR);

    const btn = this.resumeBtn;
    r.fillWorldRect(
      btn.x - btn.width / 2,
      btn.y - btn.height / 2,
      btn.width,
      btn.height,
      RESUME_BUTTON_COLOR,
    );
    const label = this.camera.worldToScreen(btn.x, btn.y);
    r.drawTextAt("Resume", label.x, label.y, LABEL_FONT, TEXT_COLOR);
  }

  override clickHandler(p: Point): void {
    this.layout();
    if (this.resumeBtn.isClicked(p)) {
      this.resumeBtn.clickAction(this.onResume);
    }
  }

  /** Places the box and button at the current camera. Java `updateLocation` each frame. */
  private layout(): void {
    const cam = this.camera;
    this.menuBox.updateLocation(
      cam.x,
      cam.y,
      cam.unitsWide / 2,
      cam.unitsTall - cam.unitsTall / 4,
    );
    this.resumeBtn.updateLocation(
      this.menuBox.x,
      this.menuBox.y,
      RESUME_WIDTH,
      RESUME_HEIGHT,
    );
  }
}
