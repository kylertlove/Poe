import { describe, expect, it } from "vitest";
import { Animation } from "../src/drawable/animation";

// fps 10 gives a 0.1 s period. Test steps use margins so float rounding cannot flip a frame.
describe("Animation", () => {
  it("starts on the first frame", () => {
    const anim = new Animation(["a", "b", "c"], 10);
    expect(anim.current()).toBe("a");
  });

  it("holds the frame until one full period has passed", () => {
    const anim = new Animation(["a", "b", "c"], 10);
    anim.update(0.09);
    expect(anim.current()).toBe("a");
    anim.update(0.02); // 0.11 s total
    expect(anim.current()).toBe("b");
  });

  it("carries leftover time into the next frame", () => {
    const anim = new Animation(["a", "b", "c", "d"], 10);
    anim.update(0.25); // 2 periods used, 0.05 s left over
    expect(anim.current()).toBe("c");
    anim.update(0.06); // 0.11 s of carried time, one more period
    expect(anim.current()).toBe("d");
  });

  it("loops back to the first frame after the last", () => {
    const anim = new Animation(["a", "b", "c"], 10);
    anim.update(0.35); // 3 periods, wraps to index 0
    expect(anim.current()).toBe("a");
    anim.update(0.06); // 0.11 s total leftover, one period -> index 1
    expect(anim.current()).toBe("b");
  });

  it("keeps a single frame steady", () => {
    const anim = new Animation(["only"], 6);
    anim.update(5);
    expect(anim.current()).toBe("only");
  });

  it("rejects an empty frame list", () => {
    expect(() => new Animation([], 6)).toThrow();
  });

  it("rejects a non-positive fps", () => {
    expect(() => new Animation(["a"], 0)).toThrow();
  });
});
