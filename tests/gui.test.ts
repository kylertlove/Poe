import { describe, expect, it, vi } from "vitest";
import { GameState } from "../src/engine/game";
import { Camera } from "../src/engine/camera";
import { Renderer } from "../src/engine/renderer";
import { RectangleGui } from "../src/gui/elements/rectangle-gui";
import { debugLines, type DebugInfo } from "../src/gui/screens/debug-screen";
import { PauseScreen } from "../src/gui/screens/pause-screen";

/** Real camera with a 1000 x 500 px window: 50 x 25 world units, centered on (0, 0). */
function makeCamera(): Camera {
  const cam = new Camera();
  cam.setViewport(1000, 500);
  return cam;
}

/** Renderer for click tests. Click handling never touches the canvas, so stubs are enough. */
function makeRenderer(camera: Camera): Renderer {
  return new Renderer({} as HTMLCanvasElement, {} as CanvasRenderingContext2D, camera);
}

describe("RectangleGui hit test", () => {
  const button = new RectangleGui(0, 0, 4, 2);

  it("hits the center", () => {
    expect(button.isClicked({ x: 0, y: 0 })).toBe(true);
  });

  it("hits just inside each edge", () => {
    expect(button.isClicked({ x: 1.9, y: 0.9 })).toBe(true);
    expect(button.isClicked({ x: -1.9, y: -0.9 })).toBe(true);
  });

  it("misses exactly on each edge (strict inequality, as in Java checkClick)", () => {
    expect(button.isClicked({ x: 2, y: 0 })).toBe(false);
    expect(button.isClicked({ x: -2, y: 0 })).toBe(false);
    expect(button.isClicked({ x: 0, y: 1 })).toBe(false);
    expect(button.isClicked({ x: 0, y: -1 })).toBe(false);
  });

  it("misses outside", () => {
    expect(button.isClicked({ x: 2.5, y: 0 })).toBe(false);
    expect(button.isClicked({ x: 0, y: 3 })).toBe(false);
  });

  it("follows updateLocation", () => {
    const moved = new RectangleGui(0, 0, 4, 2);
    moved.updateLocation(10, 5, 4, 2);
    expect(moved.isClicked({ x: 10, y: 5 })).toBe(true);
    expect(moved.isClicked({ x: 0, y: 0 })).toBe(false);
  });

  it("runs its click action once per call", () => {
    const action = vi.fn();
    button.clickAction(action);
    expect(action).toHaveBeenCalledTimes(1);
  });
});

describe("PauseScreen click handling", () => {
  it("calls onResume when Resume is clicked at the box center", () => {
    const camera = makeCamera();
    const onResume = vi.fn();
    const pause = new PauseScreen(makeRenderer(camera), camera, onResume);

    pause.clickHandler({ x: 0, y: 0 });

    expect(onResume).toHaveBeenCalledTimes(1);
  });

  it("ignores a click inside the box but outside the Resume button", () => {
    const camera = makeCamera();
    const onResume = vi.fn();
    const pause = new PauseScreen(makeRenderer(camera), camera, onResume);

    pause.clickHandler({ x: 10, y: 0 });

    expect(onResume).not.toHaveBeenCalled();
  });

  it("ignores a click on the Resume button edge", () => {
    const camera = makeCamera();
    const onResume = vi.fn();
    const pause = new PauseScreen(makeRenderer(camera), camera, onResume);

    pause.clickHandler({ x: 2, y: 0 });

    expect(onResume).not.toHaveBeenCalled();
  });

  it("follows the camera when the menu moves", () => {
    const camera = makeCamera();
    const onResume = vi.fn();
    const pause = new PauseScreen(makeRenderer(camera), camera, onResume);
    camera.x = 10;
    camera.y = 5;

    pause.clickHandler({ x: 0, y: 0 });
    expect(onResume).not.toHaveBeenCalled();

    pause.clickHandler({ x: 10, y: 5 });
    expect(onResume).toHaveBeenCalledTimes(1);
  });
});

describe("debugLines", () => {
  const info: DebugInfo = {
    fps: 59.6,
    playerX: 1.4,
    playerY: -2.4,
    health: 49.6,
    enemyCount: 3,
    levelName: "Level 1",
    windowWidthPx: 1280,
    windowHeightPx: 720,
    unitsWide: 50,
    unitsTall: 28.125,
    meleeAttacking: true,
    meleeName: "Short sword",
    rangedName: "Throwing star",
    canRangedAttack: false,
    state: GameState.Playing,
  };

  it("formats each debug line", () => {
    expect(debugLines(info)).toEqual([
      "FPS: 60",
      "Player: X:1, Y:-2",
      "Player Health: 50",
      "Enemies: 3",
      "Level: Level 1",
      "Window: 1280 x 720 px, Units: 50.0 x 28.1",
      "Attacking: true with Short sword",
      "Range Weapon: Throwing star",
      "Can Range Attack: false",
      "State: playing",
    ]);
  });
});
