import { describe, expect, it, vi } from "vitest";
import { digestWindow, reportable, submittedFields, summarizeEvents, summarizeLiveFunnel, ownerTraffic, REPORT_TABLES } from "./owner-digest";

describe("daily owner reporting", () => {
  it("includes private MLAM form attribution with the subscriber email in the owner report", () => {
    expect(REPORT_TABLES).toContain('mlam_call_signups');
    expect(submittedFields({ email: 'student@example.com', form_id: 'mlam-after-testimonials', source: 'instagram' })).toEqual([{ label: 'email', value: 'student@example.com' }, { label: 'form id', value: 'mlam-after-testimonials' }, { label: 'source', value: 'instagram' }]);
  });
  it("reports precisely the prior 24 hours at Pacific midnight in winter", () => {
    expect(digestWindow(new Date("2026-11-10T08:05:20Z"))).toEqual({ start: "2026-11-09T08:00:00.000Z", end: "2026-11-10T08:00:00.000Z", previousStart: "2026-11-08T08:00:00.000Z", key: "2026-11-10" });
    expect(digestWindow(new Date("2026-11-10T07:05:00Z"))).toBeNull();
  });
  it("uses Pacific midnight in summer without an extra email", () => {
    expect(digestWindow(new Date("2027-06-10T07:05:00Z"))?.end).toBe("2027-06-10T07:00:00.000Z");
    expect(digestWindow(new Date("2027-06-10T08:05:00Z"))).toBeNull();
  });
  it("excludes creator signups and verification text", () => {
    expect(reportable({ email: "ELLIOTTLEMBERGER@gmail.com" }, "waitlist_signups")).toBe(false);
    expect(reportable({ note: "Internal verification replay note" }, "experience_notes")).toBe(false);
  });
  it("keeps unshared replay notes private", () => {
    expect(reportable({ note: "My private thought", share_with_mystic: false, share_with_students: false }, "replay_notes")).toBe(false);
    expect(reportable({ note: "Please share", share_with_mystic: true }, "replay_notes")).toBe(true);
  });
  it("includes submitted text including nested extra answers without session IDs", () => {
    expect(submittedFields({ details: "I want to change careers", extra: { challenge: "Confidence" }, session_id: "private" })).toEqual([{ label: "details", value: "I want to change careers" }, { label: "extra", value: '{\n  "challenge": "Confidence"\n}' }]);
  });
  it("pairs signup completions with observed traffic and conversion", () => {
    const event = { session_id: "visit-1", path: "/live", device: "mobile", referrer: null, properties: {}, created_at: "2026-11-10T01:00:00Z" };
    const report = summarizeEvents([{ ...event, event_name: "live_invitation_viewed" }, { ...event, event_name: "signup_completed", properties: { returning: false } }]);
    expect(report.pages[0]).toEqual({ path: "/live", views: 1, visits: 1, completions: 1, newCompletions: 1, conversion: "100.0%" });
  });
  it("does not send an individual owner signup email", async () => {
    const sender = vi.fn();
    vi.doMock("./email-templates/send-email", () => ({ sendTemplateEmail: sender }));
    const { notifyOwner } = await import("./owner-alert.server");
    await notifyOwner({ kind: "signup", email: "student@example.com" });
    expect(sender).not.toHaveBeenCalled();
    vi.doUnmock("./email-templates/send-email");
  });
});

describe("live-first daily funnel", () => {
  const event = (session: string, name: string, path = "/live", properties: Record<string, unknown> = {}, time = "2026-11-23T09:00:00Z") => ({ session_id: session, event_name: name, path, properties, created_at: time, device: "mobile", referrer: null });
  it("omits retired course voting from the report's source tables", () => {
    expect(REPORT_TABLES).not.toContain("membership_votes");
  });
  it("uses observed arrivals, dedupes sessions, and separates new from returning", () => {
    const report = summarizeLiveFunnel([
      event("new", "page_view"), event("new", "live_invitation_viewed"), event("new", "page_view"),
      event("new", "signup_completed", "/live", { returning: false }), event("new", "signup_completed", "/live", { returning: false }),
      event("returning", "page_view"), event("returning", "signup_completed", "/live", { returning: true }),
      event("no-arrival", "signup_completed", "/live", { returning: false }),
    ]);
    expect(report.visits).toBe(2); expect(report.views).toBe(3);
    expect(report.newSignups).toBe(1); expect(report.returning).toBe(1);
    expect(report.conversion).toBe("50.0%"); expect(report.unpairedCompletions).toBe(1);
  });
  it("requires preparation after signup in the same session", () => {
    const report = summarizeLiveFunnel([
      event("a", "page_view"), event("a", "page_view", "/callprep", {}, "2026-11-23T08:00:00Z"),
      event("a", "signup_completed", "/live", { returning: false }),
      event("a", "page_view", "/callprep", {}, "2026-11-23T10:00:00Z"),
      event("b", "page_view"), event("b", "page_view", "/callprep", {}, "2026-11-23T08:00:00Z"),
      event("b", "signup_completed", "/live", { returning: false }),
      event("separate", "page_view", "/callprep"),
    ]);
    expect(report.prepAfterSignup).toBe(1); expect(report.prepVisits).toBe(3);
  });
  it("counts only explicit Zoom openings as joining actions", () => {
    const report = summarizeLiveFunnel([
      event("a", "page_view"), event("a", "signup_completed", "/live", { returning: false }),
      event("a", "callprep_join_tapped", "/callprep", { outcome: "zoom_opened" }, "2026-11-23T10:00:00Z"),
      event("b", "callprep_join_tapped", "/callprep", { outcome: "check_back" }),
      event("c", "callprep_join_tapped", "/callprep", { outcome: "pending_navigation" }),
      event("d", "callprep_join_tapped", "/callprep"),
    ]);
    expect(report.join).toEqual({ zoom: 1, checkBack: 1, pending: 1, unknown: 1 });
    expect(report.zoomAfterSignup).toBe(1);
  });
  it("does not treat signup-panel opening as scrolling to the end", () => {
    const report = summarizeLiveFunnel([event("a", "page_view"), event("a", "live_footer_open", "/live", { chapter: "question" }), event("a", "live_chapter_reached", "/live", { chapter: "question" })]);
    expect(report.opened).toBe(1); expect(report.endReached).toBe(0);
    expect(report.chapters.find(c => c.id === "call")?.visits).toBe(0);
  });
  it("uses one arrival source per session, not one per event", () => {
    const report = summarizeLiveFunnel([event("a", "page_view", "/live", { visit_source: "ig-comment-mystic" }), event("a", "signup_completed", "/live", { returning: false, channel: "ig-bio" }, "2026-11-23T10:00:00Z")]);
    expect(report.sources).toEqual([{ source: 'Instagram “Mystic” comment', visits: 1, newSignups: 1, completions: 1, conversion: "100.0%" }]);
  });
  it("labels absent reading coverage rather than claiming no one scrolled", () => {
    expect(summarizeLiveFunnel([event("a", "page_view")]).hasReading).toBe(false);
  });
  it("excludes preview-origin traffic while preserving older unknown-origin rows", () => {
    expect(ownerTraffic([event("a", "page_view", "/live", { host: "localhost" }), event("b", "page_view", "/live", { host: "mysticmethod.com" }), event("c", "page_view")]).map(e => e.session_id)).toEqual(["b", "c"]);
  });
  it("turns saved optional answers into readable question-answer fields without inferred email", () => {
    expect(submittedFields({ name: "Iffy", extra: [{ question: "What would help?", answer: "Clarity" }], session_id: "private" })).toEqual([{ label: "name", value: "Iffy" }, { label: "What would help?", value: "Clarity" }]);
  });
});