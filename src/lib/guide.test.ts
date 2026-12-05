import { describe, expect, it } from "vitest";
import { guideSignupRecord, HOLIDAY_GUIDE_URL } from "./guide";
import { summarizeEvents, type ReportEvent } from "./owner-digest";

describe("holiday guide signup", () => {
  it("adds a normalized email to the existing site list", () => {
    expect(guideSignupRecord("  PERSON@Example.COM ")).toEqual({ email: "person@example.com", interest: "general" });
  });

  it("rejects an invalid email before storage or delivery", () => {
    expect(() => guideSignupRecord("not-an-email")).toThrow();
  });

  it("delivers a secure Substack guide link", () => {
    expect(HOLIDAY_GUIDE_URL).toBe("https://midlifemystic.substack.com/p/how-to-market-like-a-mystic-transmission");
  });

  it("pairs guide signups with page traffic and conversion in owner reporting", () => {
    const base = { session_id: "guide-session", path: "/guide", device: "mobile", referrer: "instagram.com", created_at: "2026-12-04T06:00:00Z", properties: { channel: "ig-comment-guide" } };
    const events: ReportEvent[] = [
      { ...base, event_name: "guide_page_view" },
      { ...base, event_name: "signup_completed", properties: { channel: "ig-comment-guide", returning: false } },
    ];
    const report = summarizeEvents(events);
    expect(report.pages).toContainEqual(expect.objectContaining({ path: "/guide", views: 1, visits: 1, newCompletions: 1, conversion: "100.0%" }));
    expect(report.sources).toContainEqual(expect.objectContaining({ source: "ig-comment-guide", visits: 1, completions: 1, conversion: "100.0%" }));
  });
});
