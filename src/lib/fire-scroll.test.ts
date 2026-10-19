import { describe, expect, it } from "vitest";
import { blakeQuote, fireOpening, featuredProject, homepageJourney, PROJECT_START } from "./fire-scroll";

describe("fire opening", () => {
  it("scales continuously on the first scroll", () => {
    expect(fireOpening(0).scale).toBe(1);
    expect(fireOpening(.01).scale).toBeLessThan(1.001);
    expect(fireOpening(.75).scale).toBeCloseTo(1.35);
    expect(fireOpening(1.5).scale).toBeCloseTo(1.7);
  });
});
describe("featured project", () => {
  it("rises pixel-for-pixel without changing speed", () => {
    expect(featuredProject(800, 1000).rise - featuredProject(700, 1000).rise).toBe(-100);
  });
  it("holds for exactly one viewport of scrolling after arrival", () => {
    expect(featuredProject(1000, 1000).rise).toBe(0);
    expect(featuredProject(1500, 1000).rise).toBe(0);
    expect(featuredProject(2000, 1000).rise).toBe(0);
    expect(featuredProject(2010, 1000).rise).toBeLessThan(0);
  });
  it("moves slightly after the hold before the signup arrives", () => {
    expect(featuredProject(2600, 1000).rise).toBe(-45);
    expect(featuredProject(2600, 1000).signup).toBe(0);
  });
  it("reveals the label on arrival and fades it on exit", () => {
    expect(featuredProject(550, 1000).label).toBe(0);
    expect(featuredProject(1000, 1000).label).toBe(1);
    expect(featuredProject(3450, 1000).label).toBe(0);
  });
  it("scales the outgoing card to 70% while the signup arrives", () => {
    expect(featuredProject(3450, 1000)).toMatchObject({ cardScale: .7, cardOpacity: 0, signup: 1 });
    expect(featuredProject(3025, 1000).cardScale).toBeCloseTo(.85);
  });
});

describe("continuous homepage journey", () => {
  it("fades to white after Blake exits without a sliding section", () => {
    expect(homepageJourney(3.95, 1000).white).toBe(0);
    expect(homepageJourney(4.7, 1000).white).toBe(1);
    expect(homepageJourney(4.7, 1000).quote.exit).toBe(1);
  });
  it("gives agency and mystical copy the same drift speed as Blake", () => {
    expect(homepageJourney(5.65, 1000).agency.drift).toBeCloseTo(blakeQuote((.72 + 1) / 4).drift);
    expect(homepageJourney(8.95, 1000).mystical.drift).toBeCloseTo(homepageJourney(5.65, 1000).agency.drift);
  });
  it("shows rain with the mystical line then returns to white for the project", () => {
    expect(homepageJourney(8.7, 1000).rain).toBe(1);
    expect(homepageJourney(11.45, 1000).rain).toBe(0);
    expect(homepageJourney(PROJECT_START + 1, 1000).project.label).toBe(1);
  });
  it("returns identical states after scrolling backwards", () => {
    const initial = homepageJourney(8.9, 725);
    homepageJourney(14.5, 725);
    expect(homepageJourney(8.9, 725)).toEqual(initial);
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