import { describe, expect, it } from "vitest";
import { blakeQuote, fireOpening, featuredProject } from "./fire-scroll";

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
    expect(featuredProject(2200, 1000, 400)).toMatchObject({ rise: -400, headline: 0, hold: 2200, cardOpacity: 1, label: 1 });
  });
  it("rises pixel-for-pixel without changing speed", () => {
    expect(featuredProject(800, 1000, 400).rise - featuredProject(700, 1000, 400).rise).toBe(-100);
  });
  it("reveals the label near arrival and fades it on exit", () => {
    expect(featuredProject(700, 1000, 400).label).toBe(0);
    expect(featuredProject(1000, 1000, 400).label).toBe(1);
    expect(featuredProject(3050, 1000, 400).label).toBe(0);
  });
  it("scales the outgoing card to 70% while the signup arrives", () => {
    expect(featuredProject(3050, 1000, 400)).toMatchObject({ cardScale: .7, cardOpacity: 0, signup: 1 });
    expect(featuredProject(2625, 1000, 400)).toMatchObject({ cardScale: .85, cardOpacity: .5, signup: .5 });
  });
});

describe("Blake quote", () => {
  it("preserves the initial reveal and extends drift until the white section", () => {
    expect(blakeQuote(.18).reveal).toBe(0);
    expect(blakeQuote(.35).reveal).toBeCloseTo(1);
    expect(blakeQuote(.87).exit).toBe(0);
    expect(blakeQuote(.9).drift).toBeGreaterThan(blakeQuote(.65).drift);
    expect(blakeQuote(1).exit).toBe(1);
  });
});