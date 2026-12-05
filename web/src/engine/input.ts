import type { Point } from "./camera";

/** One-shot actions raised by key presses and wheel scrolls. Drained once per update. */
export type InputAction = "toggleDebug" | "togglePause" | "weapon1" | "weapon2" | "cycleWeapon";

/** Keys mapped to one-shot actions. Uses `KeyboardEvent.code`, so layout does not matter. */
const KEY_ACTIONS: Readonly<Record<string, InputAction>> = {
  KeyP: "toggleDebug",
  Enter: "togglePause",
  Digit1: "weapon1",
  Digit2: "weapon2",
};

/** Keyboard and mouse state. Event listeners write here; the game reads it each update. */
export class Input {
  /** Pointer position in CSS pixels, relative to the window (the canvas fills the window). */
  readonly mouse = { x: 0, y: 0 };
  leftDown = false;
  rightDown = false;

  private readonly held = new Set<string>();
  private actions: InputAction[] = [];
  /** Left-button presses in CSS pixels, for GUI clicks. Drained once per update. */
  private clicks: Point[] = [];

  attach(target: Window): void {
    target.addEventListener("keydown", (e) => this.onKeyDown(e));
    target.addEventListener("keyup", (e) => {
      this.held.delete(e.code);
    });
    target.addEventListener("blur", () => this.releaseAll());
    target.addEventListener("mousedown", (e) => this.setButton(e, true));
    target.addEventListener("mouseup", (e) => this.setButton(e, false));
    target.addEventListener("mousedown", (e) => {
      if (e.button === 0) this.clicks.push({ x: e.clientX, y: e.clientY });
    });
    target.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    target.addEventListener(
      "wheel",
      () => {
        this.actions.push("cycleWeapon");
      },
      { passive: true },
    );
    target.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  isDown(code: string): boolean {
    return this.held.has(code);
  }

  /** Returns the actions raised since the last call, then clears the queue. */
  drainActions(): InputAction[] {
    const out = this.actions;
    this.actions = [];
    return out;
  }

  /** Returns the left-button presses (CSS pixels) since the last call, then clears the queue. */
  drainClicks(): Point[] {
    const out = this.clicks;
    this.clicks = [];
    return out;
  }

  private onKeyDown(e: KeyboardEvent): void {
    this.held.add(e.code);
    if (e.repeat) return;
    const action = KEY_ACTIONS[e.code];
    if (action) this.actions.push(action);
  }

  private setButton(e: MouseEvent, down: boolean): void {
    if (e.button === 0) this.leftDown = down;
    if (e.button === 2) this.rightDown = down;
  }

  private releaseAll(): void {
    this.held.clear();
    this.leftDown = false;
    this.rightDown = false;
  }
}
