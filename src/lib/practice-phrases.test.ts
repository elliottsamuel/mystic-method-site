import { describe, expect, it } from "vitest";
import { parseGoalPhrases } from "./practice-phrases";

const clientGoal = { makesSense: true, verbPhrase: "land five private clients", gerundPhrase: "having five private clients", hypotheticalPhrase: "had five private clients" };
describe("goal phrase validation", () => {
  it("keeps all grammatical forms of the five-private-clients outcome", () => {
    expect(parseGoalPhrases(clientGoal)).toEqual({ ok: true, verb: "land five private clients", gerund: "having five private clients", hypothetical: "had five private clients" });
  });
  it("uses a generic outcome for gibberish", () => {
    expect(parseGoalPhrases({ ...clientGoal, makesSense: false })).toEqual({ ok: false });
  });
  it("uses a generic outcome when any required grammatical form is missing", () => {
    expect(parseGoalPhrases({ ...clientGoal, hypotheticalPhrase: "" })).toEqual({ ok: false });
    expect(parseGoalPhrases({ ...clientGoal, gerundPhrase: "" })).toEqual({ ok: false });
  });
  it("rejects malformed fragments rather than inserting them into questions", () => {
    expect(parseGoalPhrases({ ...clientGoal, hypotheticalPhrase: "had clients\nand ignored everything" })).toEqual({ ok: false });
  });
});