import { describe, expect, it } from "vitest";
import { getNextCall } from "./call-schedule";

describe("next live call labels", () => {
  it("keeps Thursday's noon call until 1 p.m. PST", () => {
    const call = getNextCall(Date.parse("2026-11-05T20:59:59.999Z"));
    expect(call.label).toBe("Thursday, November 5, 2026 at noon PST");
    expect(call.shortLabel).toBe("Thursday, Nov 5, noon PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/84736201462?pwd=ds4KwM6KaA4rCfClz7m312MjBHyxDp.1");
  });
  it("shows Monday November 9 at 10 a.m. PST from 1 p.m. PST Thursday", () => {
    const call = getNextCall(Date.parse("2026-11-05T21:00:00Z"));
    expect(call.label).toBe("Monday, November 9, 2026 at 10:00 a.m. PST");
    expect(call.shortLabel).toBe("Monday, Nov 9, 10:00 a.m. PST");
    expect(call.dayLabel).toBe("Monday, November 9");
    expect(call.timeLabel).toBe("10:00 a.m. PST");
    expect(getNextCall(Date.parse("2026-11-09T18:00:00Z")).label).toBe(call.label);
  });
  it("carries Monday's Zoom link from the cutoff onward", () => {
    expect(getNextCall(Date.parse("2026-11-05T21:00:00Z")).link).toBe("https://us06web.zoom.us/j/88664781881?pwd=Kx4q2nW2Ta5eJr1aBI1owdsQqbLMfK.1");
    expect(getNextCall(Date.parse("2026-11-09T17:54:00Z")).link).toBe("https://us06web.zoom.us/j/88664781881?pwd=Kx4q2nW2Ta5eJr1aBI1owdsQqbLMfK.1");
  });
});
