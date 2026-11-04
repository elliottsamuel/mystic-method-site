import { describe, expect, it } from "vitest";
import { liveSignupRecord, MEDITATION_MINUTES } from "./live";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL, PROGRAM_CALL_TIME } from "./practice";
import { NEXT_CALL_LABEL, CALL_LINK } from "./callprep";

describe("live invitation signup", () => {
  it("announces the Wednesday November 4 call at 10 a.m. PST consistently", () => {
    expect(NEXT_FREE_CALL).toBe("Wednesday, Nov 4, 10:00am PST");
    expect(NEXT_CALL_LABEL).toBe("Wednesday, November 4, 2026 at 10:00 a.m. PST");
    expect(PROGRAM_START_LABEL).toBe("Wednesday, November 4");
    expect(PROGRAM_CALL_TIME).toBe("10:00 a.m. PST");
  });
  it("points the joining link at today's Zoom room", () => {
    expect(CALL_LINK).toBe("https://us06web.zoom.us/j/86539924170?pwd=BbUtwfRmJqXrPgqVQp5yRVuyHaZ0uU.1");
  });
  it("saves only the normalized email and supported signup category, not personal answers", () => {
    expect(liveSignupRecord("  Visitor@Example.com  ")).toEqual({ email: "visitor@example.com", interest: "general" });
  });
  it("requires a valid email before granting signup", () => {
    expect(() => liveSignupRecord("")).toThrow();
    expect(() => liveSignupRecord("not-an-email")).toThrow();
  });
  it("offers the requested five-minute meditation", () => {
    expect(MEDITATION_MINUTES).toBe(5);
  });
});