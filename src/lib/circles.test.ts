import { describe, expect, it } from "vitest";
import {
  addCurrent,
  CIRCLE_GUIDES,
  CIRCLES,
  isJourneyComplete,
  MAX_CURRENTS,
  nextOpenCircle,
  parseJourneys,
  removeCurrent,
} from "./circles";

describe("CIRCLES", () => {
  it("defines exactly five circles in order", () => {
    expect(CIRCLES.map((c) => c.name)).toEqual(["Self", "Ohana", "Collective", "Afterglow", "Kumara"]);
  });
});

describe("addCurrent", () => {
  it("adds a trimmed current", () => {
    expect(addCurrent([], "  Morning walk  ")).toEqual(["Morning walk"]);
  });

  it("rejects empty text", () => {
    expect(addCurrent([], "   ")).toBeNull();
  });

  it("allows up to five currents", () => {
    let list: string[] = [];
    for (let i = 1; i <= MAX_CURRENTS; i++) {
      const next = addCurrent(list, `Current ${i}`);
      expect(next).not.toBeNull();
      list = next!;
    }
    expect(list).toHaveLength(5);
  });

  it("rejects a sixth current", () => {
    const full = ["a", "b", "c", "d", "e"];
    expect(addCurrent(full, "f")).toBeNull();
    expect(full).toHaveLength(5);
  });
});

describe("removeCurrent", () => {
  it("removes only the chosen item", () => {
    expect(removeCurrent(["a", "b", "c"], 1)).toEqual(["a", "c"]);
  });
});

describe("parseJourneys", () => {
  it("returns an empty map for missing or broken data", () => {
    expect(parseJourneys(null)).toEqual({});
    expect(parseJourneys("nope")).toEqual({});
    expect(parseJourneys("[1]")).toEqual({});
  });

  it("keeps only known circles with a lake or currents, trimmed and capped", () => {
    const raw = JSON.stringify({
      self: { lake: "  I feel calm  ", currents: ["slow mornings", "  ", 7], completedAt: "2026-11-03" },
      unknown: { lake: "x", currents: ["y"] },
      ohana: { lake: "", currents: [] },
      collective: { lake: "a".repeat(400), currents: ["a", "b", "c", "d", "e", "f"] },
    });
    const map = parseJourneys(raw);
    expect(map["self"]).toEqual({ lake: "I feel calm", currents: ["slow mornings"], completedAt: "2026-11-03" });
    expect(map["unknown"]).toBeUndefined();
    expect(map["ohana"]).toBeUndefined();
    expect(map["collective"]?.lake).toHaveLength(280);
    expect(map["collective"]?.currents).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("keeps a journey that has currents but no lake yet", () => {
    const map = parseJourneys(JSON.stringify({ self: { lake: "", currents: ["one"], completedAt: "" } }));
    expect(map["self"]?.currents).toEqual(["one"]);
    expect(isJourneyComplete(map["self"])).toBe(false);
  });
});

describe("isJourneyComplete", () => {
  it("requires a lake and a completion stamp", () => {
    expect(isJourneyComplete(undefined)).toBe(false);
    expect(isJourneyComplete({ lake: "", currents: ["a"], completedAt: "2026-11-03" })).toBe(false);
    expect(isJourneyComplete({ lake: "calm", currents: [], completedAt: "" })).toBe(false);
    expect(isJourneyComplete({ lake: "calm", currents: [], completedAt: "2026-11-03" })).toBe(true);
  });
});

describe("nextOpenCircle", () => {
  const complete = { lake: "calm", currents: ["a"], completedAt: "2026-11-03" };

  it("points to the next incomplete circle after the current one", () => {
    expect(nextOpenCircle({ self: complete }, "self")?.id).toBe("ohana");
    expect(nextOpenCircle({ self: complete, ohana: complete }, "self")?.id).toBe("collective");
  });

  it("wraps around to earlier incomplete circles", () => {
    const journeys = { ohana: complete, collective: complete, afterglow: complete, kumara: complete };
    expect(nextOpenCircle(journeys, "kumara")?.id).toBe("self");
  });

  it("returns null when every other circle is complete", () => {
    const journeys = { self: complete, ohana: complete, collective: complete, afterglow: complete, kumara: complete };
    expect(nextOpenCircle(journeys, "self")).toBeNull();
  });
});

describe("CIRCLE_GUIDES", () => {
  it("has a headline and lake question for every circle", () => {
    for (const circle of CIRCLES) {
      const guide = CIRCLE_GUIDES[circle.id];
      expect(guide, circle.id).toBeDefined();
      expect(guide!.headline.length).toBeGreaterThan(0);
      expect(guide!.lakeQuestion.length).toBeGreaterThan(0);
    }
  });
});
