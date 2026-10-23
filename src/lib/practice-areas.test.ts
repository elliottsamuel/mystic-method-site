import { describe, expect, it } from "vitest";
import { canStartPractice, getPracticeArea, practiceAreas, practiceStorageKey } from "./practice-areas";

describe("practice area selection", () => {
  it("offers five distinct areas", () => {
    expect(practiceAreas.map(area => area.id)).toEqual(["personal", "relationship", "business", "career", "spirituality"]);
  });
  it("prefaces goal questions with the sky phrase, and spirituality with the possible phrase", () => {
    for (const area of practiceAreas) {
      const expected = area.id === "spirituality" ? "If anything were possible, " : "If the sky were the limit, ";
      expect(area.title.startsWith(expected)).toBe(true);
    }
  });
  it("uses the renamed area labels", () => {
    expect(practiceAreas.map(area => area.label)).toEqual(["My personal life", "A relationship", "Money", "Work", "My spirituality"]);
    expect(getPracticeArea("business")?.title).toContain("money-related goal");
  });
  it("requires a valid selection before continuing", () => {
    expect(canStartPractice("spirituality")).toBe(true);
    expect(canStartPractice("wellbeing")).toBe(false);
    expect(canStartPractice(undefined)).toBe(false);
    expect(canStartPractice("unknown")).toBe(false);
    for (const area of practiceAreas) expect(canStartPractice(area.id)).toBe(true);
  });
  it("resolves each selection to its own opening and falls back for unknown input", () => {
    for (const area of practiceAreas) expect(getPracticeArea(area.id)).toBe(area);
    expect(getPracticeArea("unknown")).toBeUndefined();
  });
  it("keeps reflections for separate areas separate", () => {
    expect(practiceStorageKey("business")).toBe("mystic-practice-step-one-business");
    expect(practiceStorageKey("personal")).toBe("mystic-practice-step-one-personal");
    expect(practiceStorageKey(undefined)).toBe("mystic-practice-step-one");
    expect(new Set(practiceAreas.map(area => practiceStorageKey(area.id))).size).toBe(5);
  });
});