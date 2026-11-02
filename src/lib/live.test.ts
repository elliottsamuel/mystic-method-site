import { describe, expect, it } from "vitest";
import { liveSignupRecord, MEDITATION_MINUTES } from "./live";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL, PROGRAM_CALL_TIME } from "./practice";
import { NEXT_CALL_LABEL, CALL_LINK } from "./callprep";

describe("live invitation signup", () => {
  it("announces the November 2 call at 10 a.m. Pacific consistently", () => {
    expect(NEXT_FREE_CALL).toBe("Monday, Nov 2, 10:00am PT");
    expect(NEXT_CALL_LABEL).toBe("Monday, November 2, 2026 at 10:00 a.m. Pacific Time");
    expect(PROGRAM_START_LABEL).toBe("Monday, November 2");
    expect(PROGRAM_CALL_TIME).toBe("10:00 a.m. Pacific");
  });
  it("supplies the joining link for the current call", () => {
    expect(CALL_LINK).toMatch(/^https:\/\/us\d+web\.zoom\.us\/j\/\d+\?pwd=[\w.-]+$/);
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