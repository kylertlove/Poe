import { describe, expect, it } from "vitest";
import { FIXED_DT, FixedStepLoop, MAX_UPDATES_PER_FRAME } from "../src/engine/loop";

const FRAME_MS = 1000 / 60;

function makeLoop() {
  const calls = { updates: 0, renders: 0, dts: [] as number[] };
  const loop = new FixedStepLoop({
    update: (dt) => {
      calls.updates++;
      calls.dts.push(dt);
    },
    render: () => {
      calls.renders++;
    },
  });
  return { loop, calls };
}

describe("FixedStepLoop", () => {
  it("runs one update per 1/60 s of elapsed time", () => {
    const { loop, calls } = makeLoop();
    loop.frame(0);
    loop.frame(FRAME_MS);
    expect(calls.updates).toBe(1);
    expect(calls.dts[0]).toBeCloseTo(FIXED_DT);
  });

  it("runs 60 fixed updates over one second of 60 Hz frames", () => {
    const { loop, calls } = makeLoop();
    loop.frame(0);
    for (let k = 1; k <= 60; k++) {
      loop.frame(k * FRAME_MS);
    }
    expect(calls.updates).toBe(60);
  });

  it("caps catch-up updates per frame and drops the backlog", () => {
    const { loop, calls } = makeLoop();
    loop.frame(0);
    loop.frame(1000);
    expect(calls.updates).toBe(MAX_UPDATES_PER_FRAME);

    loop.frame(1000 + FRAME_MS);
    expect(calls.updates).toBe(MAX_UPDATES_PER_FRAME + 1);
  });

  it("renders once per frame even when no update runs", () => {
    const { loop, calls } = makeLoop();
    loop.frame(0);
    loop.frame(5);
    expect(calls.renders).toBe(2);
    expect(calls.updates).toBe(0);
  });

  it("reports about 60 fps for 60 Hz frames", () => {
    const { loop } = makeLoop();
    for (let k = 0; k <= 120; k++) {
      loop.frame(k * FRAME_MS);
    }
    expect(loop.fps).toBeGreaterThanOrEqual(58);
    expect(loop.fps).toBeLessThanOrEqual(62);
  });
});
