import type { LightSource } from "../detection/light-source";
import type { Camera } from "./camera";

const CLEAR_COLOR = "#808080";
const GRID_COLOR = "rgba(0, 0, 0, 0.15)";
/** Darkness at the outer edge of the light. Clear inside the inner radius. */
const DARKNESS_COLOR = "rgba(0, 0, 0, 0.7)";

/**
 * Canvas 2D drawing. Sizes the backing store for devicePixelRatio.
 * Drawing calls use CSS pixels and world units; the transform handles the rest.
 */
export class Renderer {
  private cssWidth = 1;
  private cssHeight = 1;
  private dpr = 1;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly ctx: CanvasRenderingContext2D,
    private readonly camera: Camera,
  ) {}

  resize(): void {
    this.dpr = window.devicePixelRatio || 1;
    this.cssWidth = window.innerWidth;
    this.cssHeight = window.innerHeight;
    this.canvas.width = Math.floor(this.cssWidth * this.dpr);
    this.canvas.height = Math.floor(this.cssHeight * this.dpr);
    this.camera.setViewport(this.cssWidth, this.cssHeight);
  }

  beginFrame(): void {
    const { ctx } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = CLEAR_COLOR;
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
  }

  /** Fills an axis-aligned rectangle given in world units (x, y is the bottom-left corner). */
  fillWorldRect(x: number, y: number, w: number, h: number, color: string): void {
    const topLeft = this.camera.worldToScreen(x, y + h);
    const s = this.camera.pixelsPerUnit;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(topLeft.x, topLeft.y, w * s, h * s);
  }

  /**
   * Draws an image centered on (x, y) in world units, sized w x h world units.
   * Positive rotation turns clockwise on screen, as in the Java renderer.
   */
  drawSprite(
    image: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    rotationDeg: number,
    src?: { sx: number; sy: number; sw: number; sh: number },
  ): void {
    const { ctx } = this;
    const center = this.camera.worldToScreen(x, y);
    const s = this.camera.pixelsPerUnit;
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    const dx = (-w * s) / 2;
    const dy = (-h * s) / 2;
    if (src) {
      ctx.drawImage(image, src.sx, src.sy, src.sw, src.sh, dx, dy, w * s, h * s);
    } else {
      ctx.drawImage(image, dx, dy, w * s, h * s);
    }
    ctx.restore();
  }

  /**
   * Darkens the screen outside the light. The gradient is clear inside the inner radius
   * and reaches DARKNESS_COLOR at the outer radius.
   */
  drawLight(light: LightSource): void {
    const { ctx, camera } = this;
    const center = camera.worldToScreen(light.x, light.y);
    const s = camera.pixelsPerUnit;
    const gradient = ctx.createRadialGradient(
      center.x,
      center.y,
      light.innerRadius * s,
      center.x,
      center.y,
      light.outerRadius * s,
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(1, DARKNESS_COLOR);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
  }

  /** Draws grid lines at each whole world unit that is visible. */
  drawGrid(): void {
    const { camera, ctx } = this;
    const halfW = camera.unitsWide / 2;
    const halfH = camera.unitsTall / 2;
    const minX = Math.ceil(camera.x - halfW);
    const maxX = Math.floor(camera.x + halfW);
    const minY = Math.ceil(camera.y - halfH);
    const maxY = Math.floor(camera.y + halfH);

    ctx.beginPath();
    for (let gx = minX; gx <= maxX; gx++) {
      const a = camera.worldToScreen(gx, minY);
      const b = camera.worldToScreen(gx, maxY);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    for (let gy = minY; gy <= maxY; gy++) {
      const a = camera.worldToScreen(minX, gy);
      const b = camera.worldToScreen(maxX, gy);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /** Draws text lines in the top-left corner, in screen pixels. */
  drawHudText(lines: readonly string[]): void {
    const { ctx } = this;
    ctx.font = "14px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    lines.forEach((line, i) => {
      ctx.fillText(line, 10, 20 + i * 18);
    });
  }

  /** Draws text centered on (xPx, yPx) in CSS pixels. */
  drawTextAt(text: string, xPx: number, yPx: number, font: string, color: string): void {
    const { ctx } = this;
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, xPx, yPx);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  /** Fills the whole window in CSS pixels. Used for full-screen overlays. */
  fillScreen(color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
  }

  get widthPx(): number {
    return this.cssWidth;
  }

  get heightPx(): number {
    return this.cssHeight;
  }
}
