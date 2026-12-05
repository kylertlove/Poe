import { describe, expect, it } from "vitest";
import { Camera } from "../src/engine/camera";

describe("Camera", () => {
  it("shows 50 units across a 1000 x 500 window at 20 px per unit", () => {
    const cam = new Camera();
    cam.setViewport(1000, 500);
    expect(cam.pixelsPerUnit).toBe(20);
    expect(cam.unitsTall).toBe(25);
  });

  it("puts the camera target at the middle of the screen", () => {
    const cam = new Camera();
    cam.setViewport(1000, 500);
    cam.follow(3, -2);
    expect(cam.worldToScreen(3, -2)).toEqual({ x: 500, y: 250 });
  });

  it("puts +Y at the top of the screen", () => {
    const cam = new Camera();
    cam.setViewport(1000, 500);
    expect(cam.worldToScreen(0, 12.5).y).toBeCloseTo(0);
    expect(cam.worldToScreen(0, -12.5).y).toBeCloseTo(500);
  });

  it("puts +25 units at the right edge", () => {
    const cam = new Camera();
    cam.setViewport(1000, 500);
    expect(cam.worldToScreen(25, 0).x).toBeCloseTo(1000);
    expect(cam.worldToScreen(-25, 0).x).toBeCloseTo(0);
  });

  it("keeps square world units in a square window", () => {
    const cam = new Camera();
    cam.setViewport(500, 500);
    expect(cam.unitsTall).toBe(50);
    expect(cam.pixelsPerUnit).toBe(10);
  });

  it("round-trips screen and world coordinates", () => {
    const cam = new Camera();
    cam.setViewport(1280, 720);
    cam.follow(-4.5, 7.25);
    const screen = cam.worldToScreen(1.5, -3);
    const world = cam.screenToWorld(screen.x, screen.y);
    expect(world.x).toBeCloseTo(1.5);
    expect(world.y).toBeCloseTo(-3);
  });
});
