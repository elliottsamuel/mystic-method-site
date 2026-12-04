import { describe, expect, it } from "vitest";
import { getNextCall } from "./call-schedule";

describe("next live call labels", () => {
  it("keeps Friday's 10:30 a.m. PST call through exactly one hour after start", () => {
    expect(getNextCall(Date.parse("2026-11-20T19:30:00Z")).timeLabel).toBe("10:30 a.m. PST");
    expect(getNextCall(Date.parse("2026-11-20T19:30:00.001Z")).shortLabel).toBe("Friday, Dec 4, 10:30 a.m. PST");
  });
  it("announces Friday November 20 at 10:30 a.m. PST with no link after the November 13 call", () => {
    const call = getNextCall(Date.parse("2026-11-13T19:30:00.001Z"));
    expect(call.label).toBe("Friday, November 20, 2026 at 10:30 a.m. PST");
    expect(call.shortLabel).toBe("Friday, Nov 20, 10:30 a.m. PST");
    expect(call.dayLabel).toBe("Friday, November 20");
    expect(call.timeLabel).toBe("10:30 a.m. PST");
    expect(call.link).toBeNull();
  });
  it("remains pending and never exposes an expired joining link until a new call is supplied", () => {
    const call = getNextCall(Date.parse("2027-01-01T12:00:00Z"));
    expect(call.link).toBeNull();
    expect(call.label).toBe("The next call will be announced shortly. Subscribe to be notified as soon as it is.");
  });
  it("keeps Thursday's noon call until 1 p.m. PST", () => {
    const call = getNextCall(Date.parse("2026-11-05T20:59:59.999Z"));
    expect(call.label).toBe("Thursday, November 5, 2026 at noon PST");
    expect(call.shortLabel).toBe("Thursday, Nov 5, noon PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/84736201462?pwd=ds4KwM6KaA4rCfClz7m312MjBHyxDp.1");
  });
  it("shows Tuesday November 10 at 10 a.m. PST from 1 p.m. PST Thursday", () => {
    const call = getNextCall(Date.parse("2026-11-05T21:00:00Z"));
    expect(call.label).toBe("Tuesday, November 10, 2026 at 10:00 a.m. PST");
    expect(call.shortLabel).toBe("Tuesday, Nov 10, 10:00 a.m. PST");
    expect(call.dayLabel).toBe("Tuesday, November 10");
    expect(call.timeLabel).toBe("10:00 a.m. PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/82711864171?pwd=9iAdjZTCQPjj5YsXP3KO6pY0RtkY3A.1");
  });
  it("announces Wednesday November 11 at 10 a.m. PST after Tuesday's call", () => {
    const call = getNextCall(Date.parse("2026-11-11T00:52:00Z"));
    expect(call.label).toBe("Wednesday, November 11, 2026 at 10:00 a.m. PST");
    expect(call.shortLabel).toBe("Wednesday, Nov 11, 10:00 a.m. PST");
    expect(call.dayLabel).toBe("Wednesday, November 11");
    expect(call.timeLabel).toBe("10:00 a.m. PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/85957970541?pwd=DPvwzXG4y4DiLBEtfMpzT7YMadVLKk.1");
  });
  it("announces Thursday November 12 at 10 a.m. PST after Wednesday's call", () => {
    const call = getNextCall(Date.parse("2026-11-11T19:00:00Z"));
    expect(call.label).toBe("Thursday, November 12, 2026 at 10:00 a.m. PST");
    expect(call.shortLabel).toBe("Thursday, Nov 12, 10:00 a.m. PST");
    expect(call.dayLabel).toBe("Thursday, November 12");
    expect(call.timeLabel).toBe("10:00 a.m. PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/83187651322?pwd=ade0mz8dlmJL2gKyhrbYy4ufmP9ucA.1");
  });
  it("announces Friday November 13 at 10:30 a.m. PST with no link after Thursday's call", () => {
    const call = getNextCall(Date.parse("2026-11-12T19:00:00Z"));
    expect(call.label).toBe("Friday, November 13, 2026 at 10:30 a.m. PST");
    expect(call.shortLabel).toBe("Friday, Nov 13, 10:30 a.m. PST");
    expect(call.dayLabel).toBe("Friday, November 13");
    expect(call.timeLabel).toBe("10:30 a.m. PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/84201853382?pwd=jbvbRjev4rrOs62lXTEl53waW9oHjT.1");
  });
});

import { getNextCall as gnc } from "./call-schedule";
describe("Nov 20 Zoom link timing", () => {
  it("hides the link before 10:20am PST", () => { expect(gnc(Date.parse("2026-11-20T18:19:59Z")).link).toBeNull(); });
  it("shows the link from 10:20am PST", () => { expect(gnc(Date.parse("2026-11-20T18:20:00Z")).link).toContain("88959335506"); });
  it("moves to Dec 4 after 11:30am PST", () => { expect(gnc(Date.parse("2026-11-20T19:30:01Z")).pending).toBeFalsy(); });
});

describe("Dec 4 holiday call", () => {
  it("shows Friday Dec 4 at 10:30 a.m. PST", () => { expect(gnc(Date.parse("2026-11-29T18:00:00Z")).label).toBe("Friday, December 4, 2026 at 10:30 a.m. PST"); });
  it("hides the Zoom link before 10:15 a.m. PST", () => {
    expect(gnc(Date.parse("2026-12-04T18:14:59.999Z")).link).toBeNull();
  });
  it("opens the supplied Zoom link at 10:15 a.m. PST", () => {
    expect(gnc(Date.parse("2026-12-04T18:15:00Z")).link).toBe("https://us06web.zoom.us/j/89033595466?pwd=irfacbOEyuHFu6mTMZWrdtjqdsuvkc.1");
  });
  it("stays through exactly one hour after start", () => { expect(gnc(Date.parse("2026-12-04T19:30:00Z")).pending).toBeFalsy(); });
  it("is pending with no Zoom link after 11:30 a.m. PST", () => {
    const call = gnc(Date.parse("2026-12-04T19:30:00.001Z"));
    expect(call.pending).toBe(true);
    expect(call.link).toBeNull();
  });
});
