import { describe, expect, it } from "vitest";
import { blakeQuote, fireOpening, fireSceneMotion, featuredProject, homepageJourney, PROJECT_START } from "./fire-scroll";

describe("fire opening", () => {
  it("gently lifts the fire while zooming toward its lower logs", () => {
    expect(fireSceneMotion(0)).toEqual({ scale: 1, lift: 0, originY: 64 });
    expect(fireSceneMotion(1).lift).toBeLessThan(0);
    expect(fireSceneMotion(3.95)).toEqual({ scale: 3.6, lift: -4, originY: 64 });
    const forward = fireSceneMotion(1);
    fireSceneMotion(3.95);
    expect(fireSceneMotion(1)).toEqual(forward);
    expect(fireSceneMotion(10).lift).toBe(-4);
  });
  it("responds immediately to the first scroll pixels", () => {
    expect(fireOpening(0).scale).toBe(1);
    expect(fireOpening(.1).scale).toBeGreaterThan(1.02);
    expect(fireOpening(.1).opacity).toBeLessThan(.96);
    expect(fireOpening(.75).scale).toBeCloseTo(1.35);
    expect(fireOpening(1.5).scale).toBeCloseTo(1.7);
  });
});
describe("featured project", () => {
  it("never stands still between arrival and exit", () => {
    for (let px = 1000; px < 3400; px += 200) expect(featuredProject(px + 100, 1000).rise).toBeLessThan(featuredProject(px, 1000).rise);
  });
  it("lands a little below centre before drifting", () => {
    expect(featuredProject(1200, 1000).rise).toBeGreaterThan(0);
  });
  it("reveals the label on arrival and fades it as the card drifts up", () => {
    expect(featuredProject(550, 1000).label).toBe(0);
    expect(featuredProject(1300, 1000).label).toBe(1);
    expect(featuredProject(2200, 1000).label).toBe(0);
  });
  it("scales the outgoing card to 70% while the signup arrives", () => {
    expect(featuredProject(3450, 1000)).toMatchObject({ cardScale: .7, cardOpacity: 0, signup: 1 });
    expect(featuredProject(3025, 1000).cardScale).toBeCloseTo(.85);
  });
});

describe("continuous homepage journey", () => {
  it("keeps the badge through paint and credentials and exits with the poster", () => {
    expect(homepageJourney(5, 725).badgeVisible).toBe(false);
    expect(homepageJourney(5.1, 725).badgeVisible).toBe(true);
    expect(homepageJourney(9.5, 725).badgeVisible).toBe(true);
    expect(homepageJourney(13.5, 725).badgeVisible).toBe(true);
    expect(homepageJourney(14, 725).badgeExit).toBe(homepageJourney(14, 725).credentials.exit);
    expect(homepageJourney(14.3, 725).badgeVisible).toBe(false);
  });
  it("fades clouds in only during the final Take Five transition", () => {
    expect(homepageJourney(PROJECT_START + 2.6, 1000).sky).toBe(0);
    expect(homepageJourney(PROJECT_START + 3.025, 1000).sky).toBeCloseTo(.5);
    expect(homepageJourney(PROJECT_START + 3.45, 1000).sky).toBe(1);
  });
  it("crossfades fire straight into the trail with white only behind it", () => {
    expect(homepageJourney(4.7, 1000).trail).toBe(1);
    expect(homepageJourney(4.7, 1000).white).toBe(0);
    expect(homepageJourney(4.9, 1000).white).toBe(1);
    expect(homepageJourney(4.7, 1000).quote.exit).toBe(1);
  });
  it("gives agency and mystical copy the same drift speed as Blake", () => {
    expect(homepageJourney(5.4, 1000).agency.drift).toBeCloseTo(blakeQuote((.72 + 1) / 4).drift);
    expect(homepageJourney(8.95, 1000).mystical.drift).toBeCloseTo(homepageJourney(5.4, 1000).agency.drift);
  });
  it("shows rain with the mystical line then returns to white for the project", () => {
    expect(homepageJourney(8.7, 1000).rain).toBe(1);
    expect(homepageJourney(11.45, 1000).rain).toBe(0);
    expect(homepageJourney(PROJECT_START + 1.3, 1000).project.label).toBe(1);
  });
  it("returns identical states after scrolling backwards", () => {
    const initial = homepageJourney(8.9, 725);
    homepageJourney(17.5, 725);
    expect(homepageJourney(8.9, 725)).toEqual(initial);
  });
  it("moves along the trail with scrolling and clears it when paint fills the frame", () => {
    expect(homepageJourney(3.95, 1000).trailProgress).toBe(0);
    expect(homepageJourney(6.05, 1000).trailProgress).toBeCloseTo(.5);
    expect(homepageJourney(8.15, 1000).trail).toBe(0);
  });
  it("reveals the lake with methodology then keeps moving through the sky exit", () => {
    const arrival = homepageJourney(6.35, 1000);
    expect(arrival.trailProgress).toBeCloseTo(2.4 / 4.2);
    expect(arrival.agency.increase[2]?.t).toBeCloseTo(1);
    expect(homepageJourney(7.45, 1000).trailProgress).toBeGreaterThan(arrival.trailProgress);
    expect(homepageJourney(8.1, 1000).trailProgress).toBeLessThan(1);
    expect(homepageJourney(8.1, 1000).trailProgress).toBeGreaterThan(homepageJourney(8, 1000).trailProgress);
  });
  it("moves the trail from its first hint of visibility", () => {
    const first = homepageJourney(3.96, 1000);
    expect(first.trail).toBeGreaterThan(0);
    expect(first.trailProgress).toBeGreaterThan(0);
    expect(homepageJourney(4, 1000).trailProgress).toBeGreaterThan(first.trailProgress);
  });
  it("starts the agency entrance earlier during the trail arrival", () => {
    expect(homepageJourney(4.4, 1000).agency.reveal).toBe(0);
    expect(homepageJourney(4.5, 1000).agency.reveal).toBeGreaterThan(0);
  });
  it("holds the completely painted frame without looping before fading it out", () => {
    expect(homepageJourney(7.45, 1000).paintProgress).toBe(0);
    expect(homepageJourney(8.6, 1000).paintProgress).toBeCloseTo(Math.pow(.5, 1.7));
    expect(homepageJourney(9.75, 1000).paintProgress).toBeCloseTo(1);
    expect(homepageJourney(10.7, 1000)).toMatchObject({ paintProgress: 1, rain: 1 });
    expect(homepageJourney(11.45, 1000)).toMatchObject({ paintProgress: 1, rain: 0 });
    homepageJourney(11.45, 1000);
    expect(homepageJourney(8.6, 1000).paintProgress).toBeCloseTo(Math.pow(.5, 1.7));
  });
  it("starts the paint slowly and darkens it once filled", () => {
    expect(homepageJourney(7.9, 1000).paintProgress).toBeLessThan(.1);
    expect(homepageJourney(8.5, 1000).paintDark).toBe(0);
    expect(homepageJourney(9.7, 1000).paintDark).toBe(1);
  });
  it("keeps the Blake quote until the flames fade", () => {
    expect(homepageJourney(4, 1000).quote.exit).toBe(0);
    expect(homepageJourney(4.65, 1000).quote.exit).toBe(1);
  });
  it("pops design thinking methodology in one at a time on the same rhythm as creativity, productivity, and impact", () => {
    expect(homepageJourney(5.0, 1000).agency.increase[0]!.t).toBe(0);
    const mid = homepageJourney(5.7, 1000).agency.increase;
    expect(mid[0]!.t).toBe(1);
    expect(mid[1]!.t).toBeGreaterThan(0);
    expect(mid[1]!.t).toBeLessThan(1);
    expect(mid[2]!.t).toBe(0);
    expect(homepageJourney(6.8, 1000).agency.increase[2]!.t).toBe(1);
    expect(homepageJourney(5.7, 1000).agency.increase[1]!.t).toBeCloseTo(homepageJourney(9.25, 1000).mystical.increase[1]!.t);
  });
  it("pops creativity, productivity, and impact in sequence while the paint continues", () => {
    expect(homepageJourney(8.6, 1000).mystical.increase[0]!.t).toBe(0);
    const mid = homepageJourney(9.3, 1000).mystical.increase;
    expect(mid[0]!.t).toBe(1);
    expect(mid[1]!.t).toBeGreaterThan(0);
    expect(mid[1]!.t).toBeLessThan(1);
    expect(mid[1]!.scale).toBeGreaterThan(1);
    expect(mid[2]!.t).toBe(0);
    expect(homepageJourney(10.6, 1000).mystical.increase[2]!.t).toBe(1);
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
});import { CREDENTIALS_START } from "./fire-scroll";
describe("credentials frame", () => {
  it("appears after paint clears and leaves as the project arrives", () => {
    expect(homepageJourney(CREDENTIALS_START, 1000).credentials.reveal).toBe(0);
    expect(homepageJourney(CREDENTIALS_START + 1, 1000).credentials.reveal).toBe(1);
    expect(homepageJourney(11.45, 1000).rain).toBe(0);
    expect(homepageJourney(CREDENTIALS_START + 3.3, 1000).credentials.exit).toBe(1);
  });
});

import { homepageJourney as hj } from "./fire-scroll";
import { it as it2, expect as ex2 } from "vitest";
it2("holds the design thinking line on screen longer before it exits", () => {
  ex2(hj(7.5, 1000).agency.exit).toBe(0);
});
