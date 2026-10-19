import { describe, expect, it } from "vitest";
import { trailFrame } from "./trail-sprite";
import { homepageJourney } from "./fire-scroll";

describe("scroll-controlled JPEG trail", () => {
  it("advances and reverses through denser 240-frame footage at a slower rate", () => {
    const positions = [4.35, 5.3, 6.25, 7.2, 8.15];
    const frames = positions.map((scroll) => trailFrame(homepageJourney(scroll, 698).trailProgress, 240));
    expect(frames).toEqual([17, 58, 98, 139, 179]);
    expect([...positions].reverse().map((scroll) => trailFrame(homepageJourney(scroll, 698).trailProgress, 240))).toEqual([...frames].reverse());
    expect(trailFrame(-1, 96)).toBe(0);
    expect(trailFrame(2, 96)).toBe(95);
  });
});