import { describe, expect, it } from "vitest";
import { trailFrame } from "./trail-sprite";
import { homepageJourney } from "./fire-scroll";

describe("scroll-controlled JPEG trail", () => {
  it("advances and reverses through the same 96 frames without time-based playback", () => {
    const positions = [4.35, 5.3, 6.25, 7.2, 8.15];
    const frames = positions.map((scroll) => trailFrame(homepageJourney(scroll, 698).trailProgress, 96));
    expect(frames).toEqual([0, 24, 48, 71, 95]);
    expect([...positions].reverse().map((scroll) => trailFrame(homepageJourney(scroll, 698).trailProgress, 96))).toEqual([...frames].reverse());
    expect(trailFrame(-1, 96)).toBe(0);
    expect(trailFrame(2, 96)).toBe(95);
  });
});