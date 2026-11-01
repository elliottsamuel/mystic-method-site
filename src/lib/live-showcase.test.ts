import { describe, expect, it } from "vitest";
import { presenterApplicationRecord, SHOWCASE_DATE, SHOWCASE_DURATION_MINUTES, SHOWCASE_PRESENTER_COUNT } from "./live-showcase";

describe("Monday showcase", () => {
  it("lasts one hour", () => expect(SHOWCASE_DURATION_MINUTES).toBe(60));
  it("invites five presenters", () => expect(SHOWCASE_PRESENTER_COUNT).toBe(5));
  it("takes place on Monday November 2", () => expect(SHOWCASE_DATE).toBe("2026-11-02"));
  it("captures name, email and a single answer separately from signup", () => {
    expect(presenterApplicationRecord({ name: " Alex ", email: " Alex@Example.com ", message: " I design gardens and want to explain my work confidently. ", interest: "general" })).toEqual({ name: "Alex", email: "alex@example.com", message: "I design gardens and want to explain my work confidently.", call_date: "2026-11-02" });
  });
  it("rejects incomplete applications", () => {
    for (const input of [{ name: "", email: "alex@example.com", message: "My work" }, { name: "Alex", email: "invalid", message: "My work" }, { name: "Alex", email: "alex@example.com", message: " " }]) expect(() => presenterApplicationRecord(input)).toThrow();
  });
});