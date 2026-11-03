import { describe, expect, it } from "vitest";
import {
  addCurrent,
  buildReflection,
  CIRCLE_GUIDES,
  CIRCLES,
  isJourneyComplete,
  joinFeelings,
  MAX_CURRENTS,
  MAX_FEELINGS,
  nextOpenCircle,
  parseJourneys,
  removeCurrent,
  toggleFeeling,
} from "./circles";

describe("CIRCLES", () => {
  it("defines exactly five circles in order", () => {
    expect(CIRCLES.map((c) => c.name)).toEqual(["Self", "Ohana", "Collective", "Afterglow", "Kumara"]);
  });
});

describe("toggleFeeling", () => {
  it("adds a trimmed feeling", () => {
    expect(toggleFeeling([], "  joy  ")).toEqual(["joy"]);
  });

  it("removes a feeling that is already selected", () => {
    expect(toggleFeeling(["joy", "passion"], "joy")).toEqual(["passion"]);
  });

  it("rejects empty text", () => {
    expect(toggleFeeling([], "   ")).toBeNull();
  });

  it("allows up to five feelings", () => {
    let list: string[] = [];
    for (let i = 1; i <= MAX_FEELINGS; i++) {
      const next = toggleFeeling(list, `feeling ${i}`);
      expect(next).not.toBeNull();
      list = next!;
    }
    expect(list).toHaveLength(5);
  });

  it("rejects a sixth feeling", () => {
    const full = ["a", "b", "c", "d", "e"];
    expect(toggleFeeling(full, "f")).toBeNull();
    expect(full).toHaveLength(5);
  });
});

describe("joinFeelings", () => {
  it("joins picks into a natural list", () => {
    expect(joinFeelings([])).toBe("");
    expect(joinFeelings(["joy"])).toBe("joy");
    expect(joinFeelings(["joy", "passion"])).toBe("joy and passion");
    expect(joinFeelings(["joy", "passion", "adventure"])).toBe("joy, passion and adventure");
  });
});

describe("buildReflection", () => {
  it("weaves picks into a reflection sentence per circle", () => {
    expect(buildReflection("self", ["joy", "passion", "adventure"])).toBe(
      "A life that holds joy, passion and adventure.",
    );
    expect(buildReflection("ohana", ["love", "trust"])).toBe("A circle of people that holds love and trust.");
    expect(buildReflection("kumara", ["awe"])).toBe("A connection to everything that holds awe.");
  });

  it("returns empty text with no picks", () => {
    expect(buildReflection("self", [])).toBe("");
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

  it("keeps only known circles with content, trimmed and capped", () => {
    const raw = JSON.stringify({
      self: { feelings: [" joy ", "", 7], lake: "  I feel calm  ", currents: ["slow mornings", "  ", 7], completedAt: "2026-11-03" },
      unknown: { lake: "x", currents: ["y"] },
      ohana: { feelings: [], lake: "", currents: [] },
      collective: { feelings: ["a", "b", "c", "d", "e", "f"], lake: "a".repeat(400), currents: ["a", "b", "c", "d", "e", "f"] },
    });
    const map = parseJourneys(raw);
    expect(map["self"]).toEqual({
      feelings: ["joy"],
      lake: "I feel calm",
      currents: ["slow mornings"],
      completedAt: "2026-11-03",
    });
    expect(map["unknown"]).toBeUndefined();
    expect(map["ohana"]).toBeUndefined();
    expect(map["collective"]?.lake).toHaveLength(280);
    expect(map["collective"]?.feelings).toEqual(["a", "b", "c", "d", "e"]);
    expect(map["collective"]?.currents).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("keeps a journey that has feelings but no lake yet", () => {
    const map = parseJourneys(JSON.stringify({ self: { feelings: ["joy"], lake: "", currents: [], completedAt: "" } }));
    expect(map["self"]?.feelings).toEqual(["joy"]);
    expect(isJourneyComplete(map["self"])).toBe(false);
  });
});

describe("isJourneyComplete", () => {
  it("requires a lake and a completion stamp", () => {
    expect(isJourneyComplete(undefined)).toBe(false);
    expect(isJourneyComplete({ feelings: [], lake: "", currents: ["a"], completedAt: "2026-11-03" })).toBe(false);
    expect(isJourneyComplete({ feelings: ["joy"], lake: "calm", currents: [], completedAt: "" })).toBe(false);
    expect(isJourneyComplete({ feelings: ["joy"], lake: "calm", currents: [], completedAt: "2026-11-03" })).toBe(true);
  });
});

describe("nextOpenCircle", () => {
  const complete = { feelings: ["joy"], lake: "calm", currents: ["a"], completedAt: "2026-11-03" };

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
  it("offers at least twice the original 12 Self choices", () => {
    const options = CIRCLE_GUIDES["self"]?.categories.flatMap((category) => category.options) ?? [];
    expect(new Set(options).size).toBeGreaterThanOrEqual(24);
  });
  it("has a headline, feel question, and categories for every circle", () => {
    for (const circle of CIRCLES) {
      const guide = CIRCLE_GUIDES[circle.id];
      expect(guide, circle.id).toBeDefined();
      expect(guide!.headline.length).toBeGreaterThan(0);
      expect(guide!.feelQuestion.length).toBeGreaterThan(0);
      expect(guide!.reflectionSubject.length).toBeGreaterThan(0);
      expect(guide!.categories.length).toBeGreaterThan(0);
      for (const category of guide!.categories) {
        expect(category.options.length).toBeGreaterThan(0);
      }
    }
  });
});
