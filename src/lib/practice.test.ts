import { describe, expect, it } from "vitest";
import { PROGRAM_DAYS, PROGRAM_START, practiceReport, emptyPracticeAnswers } from "./practice";

describe("practice program", () => {
  it("starts Monday October 26 2026", () => {
    expect(PROGRAM_START).toBe("2026-10-26");
    expect(new Date(`${PROGRAM_START}T12:00:00Z`).getUTCDay()).toBe(1);
  });
  it("runs for five days", () => { expect(PROGRAM_DAYS).toBe(5); });
  it("reflects all five answers without inventing interpretation", () => {
    const answers = { goal: "Launch my studio", outcome: "Three clients", feeling: "Calm", present: "One client", barriers: "Fear of outreach" };
    const report = practiceReport(answers);
    for (const answer of Object.values(answers)) expect(report).toContain(answer);
    expect(practiceReport(emptyPracticeAnswers)).not.toContain("Three clients");
  });
});