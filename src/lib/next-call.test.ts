import { describe, expect, it } from "vitest";
import { getNextCall } from "./call-schedule";

describe("next live call labels", () => {
  it("keeps Thursday's noon call until 1 p.m. PST", () => {
    const call = getNextCall(Date.parse("2026-11-05T20:59:59.999Z"));
    expect(call.label).toBe("Thursday, November 5, 2026 at noon PST");
    expect(call.shortLabel).toBe("Thursday, Nov 5, noon PST");
    expect(call.link).toBe("https://us06web.zoom.us/j/84736201462?pwd=ds4KwM6KaA4rCfClz7m312MjBHyxDp.1");
  });
  it("switches to Friday at 10:30 a.m. PST exactly at 1 p.m. PST Thursday", () => {
    const call = getNextCall(Date.parse("2026-11-05T21:00:00Z"));
    expect(call.label).toBe("Friday, November 6, 2026 at 10:30 a.m. PST");
    expect(call.shortLabel).toBe("Friday, Nov 6, 10:30 a.m. PST");
    expect(call.dayLabel).toBe("Friday, November 6");
    expect(call.timeLabel).toBe("10:30 a.m. PST");
  });
  it("removes the previous Zoom link at the same cutoff", () => {
    expect(getNextCall(Date.parse("2026-11-05T21:00:00Z")).link).toBeNull();
    expect(getNextCall(Date.parse("2026-11-06T18:30:00Z")).link).toBeNull();
  });
});
