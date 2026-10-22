import { describe, expect, it } from "vitest";
import { trailFrame } from "./trail-sprite";
import { homepageJourney } from "./fire-scroll";

describe("scroll-controlled JPEG trail", () => {
  it("advances and reverses through all 300 moving frames without an early hold", () => {
    const positions = [4.35, 5.3, 6.25, 7.2, 8.15];
    const frames = positions.map((scroll) => trailFrame(homepageJourney(scroll, 698).trailProgress, 300));
    expect(frames).toEqual([28, 96, 164, 231, 299]);
    expect([...positions].reverse().map((scroll) => trailFrame(homepageJourney(scroll, 698).trailProgress, 300))).toEqual([...frames].reverse());
    expect(trailFrame(-1, 96)).toBe(0);
    expect(trailFrame(2, 96)).toBe(95);
  });
});