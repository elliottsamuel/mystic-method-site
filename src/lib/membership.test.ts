import { describe, expect, it } from "vitest";
import { programs, shuffled } from "./membership";

describe("membership programs", () => {
  it("shuffles all five programs without losing any", () => {
    const out = shuffled(programs, () => 0);
    expect(out).toHaveLength(5);
    expect(new Set(out.map(p => p.id)).size).toBe(5);
    expect(out.map(p => p.id)).not.toEqual(programs.map(p => p.id));
  });
  it("has five programs with unique ids and titles", () => {
    expect(programs).toHaveLength(5);
    expect(new Set(programs.map(p => p.id)).size).toBe(5);
    expect(new Set(programs.map(p => p.title)).size).toBe(5);
  });
  it("gives every program at least two detail paragraphs", () => {
    for (const p of programs) expect(p.body.length).toBeGreaterThanOrEqual(2);
  });
});
