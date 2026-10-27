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

import { parseGoalPhrases } from "./practice-phrases";

describe("goal safety parsing", () => {
  it("flags unsafe goals and suppresses phrases", () => {
    expect(parseGoalPhrases({ makesSense: false, safe: false, verbPhrase: "", gerundPhrase: "", hypotheticalPhrase: "" })).toEqual({ ok: false, safe: false });
  });
  it("treats missing safe as safe", () => {
    const r = parseGoalPhrases({ makesSense: true, verbPhrase: "run a marathon", gerundPhrase: "running a marathon", hypotheticalPhrase: "could run a marathon" });
    expect(r).toMatchObject({ ok: true, safe: true });
  });
});
