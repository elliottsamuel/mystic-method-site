import { describe, expect, it } from "vitest";
import { fireOpening, featuredProject } from "./fire-scroll";

describe("fire opening", () => {
  it("scales continuously on the first scroll", () => {
    expect(fireOpening(0).scale).toBe(1);
    expect(fireOpening(.01).scale).toBeLessThan(1.001);
    expect(fireOpening(.75).scale).toBeCloseTo(1.35);
    expect(fireOpening(1.5).scale).toBeCloseTo(1.7);
  });
});
describe("featured project", () => {
  it("moves at normal scroll speed then holds for two swipes", () => {
    expect(featuredProject(700, 1000, 400).rise).toBe(-100);
    expect(featuredProject(1000, 1000, 400).rise).toBe(-400);
    expect(featuredProject(2200, 1000, 400)).toEqual({ rise: -400, headline: 0, hold: 2200 });
  });
});