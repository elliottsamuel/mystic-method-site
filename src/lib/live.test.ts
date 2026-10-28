import { describe, expect, it } from "vitest";
import { liveSignupRecord, MEDITATION_MINUTES } from "./live";

describe("live invitation signup", () => {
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