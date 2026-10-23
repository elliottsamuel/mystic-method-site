import { describe, expect, it } from "vitest";
import { skywritingFrame } from "./skywriting-motion";

describe("scenic flame playback", () => {
  it("writes once before looping only completed lettering", () => {
    expect(skywritingFrame(0)).toBe(0);
    expect(skywritingFrame(180 / .048)).toBeCloseTo(180);
    for (let ms = 3800; ms < 60000; ms += 100) {
      expect(skywritingFrame(ms)).toBeGreaterThanOrEqual(180);
      expect(skywritingFrame(ms)).toBeLessThanOrEqual(295);
    }
    expect(skywritingFrame(9000)).not.toBe(skywritingFrame(10000));
  });
  it("turns smoothly without a frame jump at either loop endpoint", () => {
    const end = 180 / .048 + 115 / .032;
    expect(Math.abs(skywritingFrame(end + 16) - skywritingFrame(end))).toBeLessThan(.02);
    expect(Math.abs(skywritingFrame(end - 16) - skywritingFrame(end))).toBeLessThan(.02);
  });
  it("holds a readable still for reduced motion", () => {
    expect(skywritingFrame(0, true)).toBe(210);
    expect(skywritingFrame(60000, true)).toBe(210);
  });
});