import { describe, expect, it } from "vitest";
import { GameClock } from "../src/engine/timers";

describe("GameClock", () => {
  it("fires a timer only once its delay of game time has passed", () => {
    const clock = new GameClock();
    let fired = 0;
    clock.schedule(1000, () => {
      fired++;
    });
    clock.advance(0.5); // 500 ms
    expect(fired).toBe(0);
    clock.advance(0.5); // 1000 ms total, due
    expect(fired).toBe(1);
    clock.advance(1);
    expect(fired).toBe(1); // one-shot
  });

  it("does not move time unless advance is called (pause semantics)", () => {
    const clock = new GameClock();
    let fired = 0;
    clock.schedule(1200, () => {
      fired++;
    });
    // No advance calls: a paused game makes none, so the cooldown cannot finish.
    expect(clock.now).toBe(0);
    expect(fired).toBe(0);
  });

  it("runs due timers in due-time order", () => {
    const clock = new GameClock();
    const order: string[] = [];
    clock.schedule(300, () => order.push("slow"));
    clock.schedule(100, () => order.push("fast"));
    clock.advance(0.5); // 500 ms
    expect(order).toEqual(["fast", "slow"]);
  });

  it("cancel stops a pending timer", () => {
    const clock = new GameClock();
    let fired = 0;
    const id = clock.schedule(100, () => {
      fired++;
    });
    clock.cancel(id);
    clock.advance(1);
    expect(fired).toBe(0);
  });
});
