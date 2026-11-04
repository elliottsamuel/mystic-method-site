import { describe, expect, it } from "vitest";
import { emptyCurrent, type JourneyMap } from "./circles";
import {
  addDrop, addSubCurrent, allCurrents, emptyPlan, firstOpenCircle, parsePlan, removeSubCurrent,
  setPriority, sortByPriority, subKey, toISODate, weekDays,
} from "./circles-plan";

const journeys: JourneyMap = {
  self: { feelings: ["joy"], lake: "A life", completedAt: "x", currents: [emptyCurrent("Run"), emptyCurrent("Read")] },
};

describe("drops", () => {
  it("can be unassigned", () => {
    const plan = addDrop(emptyPlan(), "Call mom", null)!;
    expect(plan.drops[0]).toMatchObject({ text: "Call mom", parent: null });
  });
  it("keeps a valid date and drops an invalid one", () => {
    expect(addDrop(emptyPlan(), "a", null, "2026-11-05")!.drops[0]!.date).toBe("2026-11-05");
    expect(addDrop(emptyPlan(), "a", null, "soon")!.drops[0]!.date).toBeUndefined();
  });
});

describe("sub-currents", () => {
  it("allows five per parent current", () => {
    let plan = emptyPlan();
    for (let i = 0; i < 5; i++) plan = addSubCurrent(plan, "self:0", `s${i}`)!;
    expect(addSubCurrent(plan, "self:0", "sixth")).toBeNull();
  });
  it("cannot nest under another sub-current", () => {
    expect(addSubCurrent(emptyPlan(), "sub:abc", "deep")).toBeNull();
  });
  it("unassigns its drops when removed", () => {
    const plan = addSubCurrent(emptyPlan(), "self:0", "s")!;
    const id = plan.subCurrents[0]!.id;
    const withDrop = addDrop(plan, "d", subKey(id))!;
    expect(removeSubCurrent(withDrop, id).drops[0]!.parent).toBeNull();
  });
});

describe("priorities", () => {
  it("lists prioritized currents first, then the rest", () => {
    const { journeys: j, plan } = setPriority(journeys, emptyPlan(), "self:1", 1);
    const { ranked, unranked } = sortByPriority(allCurrents(j, plan));
    expect(ranked.map((c) => c.text)).toEqual(["Read"]);
    expect(unranked.map((c) => c.text)).toEqual(["Run"]);
  });
  it("shifts others to keep ranks unique", () => {
    let state = setPriority(journeys, emptyPlan(), "self:0", 1);
    state = setPriority(state.journeys, state.plan, "self:1", 1);
    expect(state.journeys["self"]!.currents.map((c) => c.priority)).toEqual([2, 1]);
  });
});

describe("firstOpenCircle", () => {
  it("returns the lowest-numbered unfinished circle", () => {
    expect(firstOpenCircle(journeys)?.id).toBe("ohana");
    expect(firstOpenCircle({})?.id).toBe("self");
  });
});

describe("weekDays", () => {
  it("starts on Monday", () => {
    const days = weekDays(new Date(2026, 10, 4));
    expect(toISODate(days[0]!)).toBe("2026-11-02");
    expect(toISODate(days[6]!)).toBe("2026-11-08");
  });
});

describe("parsePlan", () => {
  it("ignores junk", () => {
    expect(parsePlan("nope")).toEqual(emptyPlan());
    expect(parsePlan({ drops: [{ text: "" }, { text: "ok" }] }).drops).toHaveLength(1);
  });
});
