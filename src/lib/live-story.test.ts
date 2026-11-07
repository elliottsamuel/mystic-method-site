import { describe, expect, it } from "vitest";
import { activeChapter, coverProgress, liveChromeProgress, scrollPercent, STEVE_JOBS_QUOTE, FACT_ONE, FACT_ONE_FOOTNOTE } from "./live-story";

describe("live story", () => {
  it("blends the screen surround only as the first rounded card reaches the top, in either direction", () => {
    for (const top of [725, 96, 48, 0, -725, 0, 48, 96, 725]) {
      expect(liveChromeProgress(top)).toBe(top >= 96 ? 0 : top <= 0 ? 1 : .5);
    }
  });
  it("measures how far the next layer covers the current one", () => {
    expect(coverProgress(800, 800)).toBe(0);
    expect(coverProgress(400, 800)).toBe(0.5);
    expect(coverProgress(-50, 800)).toBe(1);
  });
  it("reports the chapter whose sheet crossed the middle of the screen", () => {
    expect(activeChapter([0, 900, 1800], 800)).toBe("question");
    expect(activeChapter([-900, 300, 1200], 800)).toBe("jobs");
  });
  it("reports scroll position as a 0–100 percentage", () => {
    expect(scrollPercent(0, 5000, 1000)).toBe(0);
    expect(scrollPercent(2000, 5000, 1000)).toBe(50);
    expect(scrollPercent(9000, 5000, 1000)).toBe(100);
  });
  it("leads with the spiritual-being fact and Mystic's footnote", () => {
    expect(FACT_ONE).toBe("You’re a spiritual being having a human experience.");
    expect(FACT_ONE_FOOTNOTE).toContain("probably not on my website");
  });
  it("uses the Steve Jobs quote about the soul of a man-made creation", () => {
    expect(STEVE_JOBS_QUOTE).toContain("fundamental soul of a man-made creation");
  });
});

import { holdProgress, finalCallProgress, shortCallDay } from "./live-story";
describe("live pauses and call label", () => {
  it("holds from 0 to 1 across the spacer", () => {
    expect(holdProgress(800, 1000, 800)).toBe(0);
    expect(holdProgress(300, 1000, 800)).toBe(0.5);
    expect(holdProgress(-200, 1000, 800)).toBe(1);
  });
  it("shortens the weekday", () => { expect(shortCallDay("Thursday, Nov 5, noon PST")).toBe("Thu, Nov 5, noon PST"); });
  it("holds the final call before revealing its invitation and reverses deterministically", () => {
    expect(finalCallProgress(800, 800)).toBe(0);
    expect(finalCallProgress(280, 800)).toBe(0);
    expect(finalCallProgress(0, 800)).toBe(.5);
    expect(finalCallProgress(-280, 800)).toBe(1);
    expect(finalCallProgress(280, 800)).toBe(0);
    expect(finalCallProgress(0, 0)).toBe(0);
  });
});
