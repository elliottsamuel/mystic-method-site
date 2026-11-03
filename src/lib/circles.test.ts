import { describe, expect, it } from "vitest";
import {
  addPriority,
  buildVisionSuggestions,
  CIRCLE_GUIDES,
  CIRCLES,
  isJourneyComplete,
  MAX_PRIORITIES,
  nextOpenCircle,
  parseJourneys,
  parsePriorities,
  removePriority,
  togglePick,
} from "./circles";

describe("addPriority", () => {
  it("adds a trimmed priority", () => {
    expect(addPriority([], "  Morning walk  ")).toEqual(["Morning walk"]);
  });

  it("rejects empty text", () => {
    expect(addPriority([], "   ")).toBeNull();
  });

  it("allows up to five priorities", () => {
    let list: string[] = [];
    for (let i = 1; i <= MAX_PRIORITIES; i++) {
      const next = addPriority(list, `Priority ${i}`);
      expect(next).not.toBeNull();
      list = next!;
    }
    expect(list).toHaveLength(5);
  });

  it("rejects a sixth priority", () => {
    const full = ["a", "b", "c", "d", "e"];
    expect(addPriority(full, "f")).toBeNull();
    expect(full).toHaveLength(5);
  });
});

describe("removePriority", () => {
  it("removes only the chosen item", () => {
    expect(removePriority(["a", "b", "c"], 1)).toEqual(["a", "c"]);
  });
});

describe("parsePriorities", () => {
  it("returns an empty map for missing or broken data", () => {
    expect(parsePriorities(null)).toEqual({});
    expect(parsePriorities("not json")).toEqual({});
    expect(parsePriorities("[1,2]")).toEqual({});
  });

  it("keeps only known circles, strings, and the five-priority limit", () => {
    const raw = JSON.stringify({
      self: ["one", "two", 3, ""],
      unknown: ["nope"],
      kumara: ["a", "b", "c", "d", "e", "f"],
    });
    expect(parsePriorities(raw)).toEqual({
      self: ["one", "two"],
      kumara: ["a", "b", "c", "d", "e"],
    });
  });

  it("defines exactly five circles in order", () => {
    expect(CIRCLES.map((c) => c.name)).toEqual(["Self", "Ohana", "Collective", "Afterglow", "Kumara"]);
  });
});

describe("parseJourneys", () => {
  it("returns an empty map for missing or broken data", () => {
    expect(parseJourneys(null)).toEqual({});
    expect(parseJourneys("nope")).toEqual({});
    expect(parseJourneys("[1]")).toEqual({});
  });

  it("keeps only known circles with at least one field, trimmed and capped", () => {
    const raw = JSON.stringify({
      self: { vision: "  I am well  ", river: "slow mornings", lake: "calm", completedAt: "2026-11-03" },
      unknown: { vision: "x", river: "y", lake: "z" },
      ohana: { vision: "", river: "", lake: "" },
      collective: { vision: "a".repeat(400) },
    });
    const map = parseJourneys(raw);
    expect(map["self"]).toEqual({ vision: "I am well", river: "slow mornings", lake: "calm", completedAt: "2026-11-03" });
    expect(map["unknown"]).toBeUndefined();
    expect(map["ohana"]).toBeUndefined();
    expect(map["collective"]?.vision).toHaveLength(280);
  });
});

describe("isJourneyComplete", () => {
  it("requires all three fields and a completion stamp", () => {
    expect(isJourneyComplete(undefined)).toBe(false);
    expect(isJourneyComplete({ vision: "v", river: "r", lake: "l", completedAt: "" })).toBe(false);
    expect(isJourneyComplete({ vision: "v", river: "r", lake: "l", completedAt: "2026-11-03" })).toBe(true);
  });
});

describe("nextOpenCircle", () => {
  const complete = { vision: "v", river: "r", lake: "l", completedAt: "2026-11-03" };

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

describe("buildVisionSuggestions", () => {
  it("weaves up to three lowercase picks into every template", () => {
    const suggestions = buildVisionSuggestions("self", ["Physical fitness", "Deep rest", "Peace of mind", "Trust in myself"]);
    expect(suggestions).toHaveLength(3);
    for (const sentence of suggestions) {
      expect(sentence).toContain("physical fitness, deep rest and peace of mind");
    }
  });

  it("joins two picks with 'and' and falls back gracefully with none", () => {
    expect(buildVisionSuggestions("ohana", ["More laughter"])[0]).toContain("more laughter");
    expect(buildVisionSuggestions("self", [])[0]).toContain("what matters most");
  });

  it("returns nothing for an unknown circle", () => {
    expect(buildVisionSuggestions("nope", ["x"])).toEqual([]);
  });
});

describe("togglePick", () => {
  it("adds and removes options", () => {
    expect(togglePick([], "Calm", 3)).toEqual(["Calm"]);
    expect(togglePick(["Calm"], "Calm", 3)).toEqual([]);
  });

  it("refuses to exceed the maximum", () => {
    const full = ["a", "b", "c"];
    expect(togglePick(full, "d", 3)).toBeNull();
    expect(full).toHaveLength(3);
  });
});

describe("CIRCLE_GUIDES", () => {
  it("has a guide for every circle", () => {
    for (const circle of CIRCLES) {
      const guide = CIRCLE_GUIDES[circle.id];
      expect(guide, circle.id).toBeDefined();
      expect(guide!.wants.flatMap((group) => group.options).length).toBeGreaterThan(0);
      expect(guide!.riverOptions.length).toBeGreaterThan(0);
      expect(guide!.lakeOptions.length).toBeGreaterThan(0);
      expect(guide!.visionTemplates.length).toBeGreaterThan(0);
    }
  });
});
