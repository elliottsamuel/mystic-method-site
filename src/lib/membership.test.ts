import { describe, expect, it } from "vitest";
import { canSeeCounts, emptyDraft, programs, shuffled, tallyWithPending } from "./membership";

describe("membership voting", () => {
  it("shuffles all five programs without losing any", () => {
    const out = shuffled(programs, () => 0);
    expect(out).toHaveLength(5);
    expect(new Set(out.map(p => p.id)).size).toBe(5);
    expect(out.map(p => p.id)).not.toEqual(programs.map(p => p.id));
  });
  it("hides counts until someone has voted", () => {
    expect(canSeeCounts([], null)).toBe(false);
    expect(canSeeCounts([], "midlife")).toBe(true);
    expect(canSeeCounts(["midlife"], null)).toBe(true);
  });
  it("counts a held vote locally", () => {
    expect(tallyWithPending({ midlife: 2 }, "midlife").midlife).toBe(3);
  });
  it("defaults the note to public and anonymous", () => {
    expect(emptyDraft.isPublic).toBe(true);
    expect(emptyDraft.anonymous).toBe(true);
  });
});
