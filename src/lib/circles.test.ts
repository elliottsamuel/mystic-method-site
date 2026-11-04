import { describe, expect, it } from "vitest";
import {
  addCurrent,
  addListItem,
  buildReflection,
  buildReflectPrompt,
  canOpenCircle,
  CIRCLE_GUIDES,
  CIRCLES,
  describeFeelings,
  emptyCurrent,
  isJourneyComplete,
  joinFeelings,
  LAKE_FEELINGS,
  MAX_CURRENTS,
  MAX_FEELINGS,
  MAX_LAKE_FEELINGS,
  nextOpenCircle,
  parseJourneys,
  removeCurrent,
  RIVER_EXPLAINER,
  setCurrent,
  toggleFeeling,
  updateCurrent,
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

  it("honors a custom max for the lake feelings", () => {
    let list: string[] = [];
    for (let i = 1; i <= MAX_LAKE_FEELINGS; i++) {
      const next = toggleFeeling(list, `feeling ${i}`, MAX_LAKE_FEELINGS);
      expect(next).not.toBeNull();
      list = next!;
    }
    expect(toggleFeeling(list, "one more", MAX_LAKE_FEELINGS)).toBeNull();
    expect(list).toHaveLength(3);
  });
});

describe("LAKE_FEELINGS", () => {
  it("offers a generous set of feeling options", () => {
    expect(LAKE_FEELINGS.length).toBeGreaterThanOrEqual(10);
  });
});

describe("setCurrent", () => {
  it("fills an empty slot", () => {
    expect(setCurrent([], 0, " Morning walk ")).toEqual([emptyCurrent("Morning walk")]);
  });

  it("replaces an existing slot without moving the others", () => {
    const list = ["a", "b", "c"].map(emptyCurrent);
    expect(setCurrent(list, 1, "B")?.map((item) => item.text)).toEqual(["a", "B", "c"]);
  });

  it("rejects empty text and out-of-range slots", () => {
    const list = [emptyCurrent("a")];
    expect(setCurrent(list, 0, "  ")).toBeNull();
    expect(setCurrent(list, -1, "b")).toBeNull();
    expect(setCurrent(list, MAX_CURRENTS, "b")).toBeNull();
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
  it("adds a trimmed current as an empty current", () => {
    expect(addCurrent([], "  Morning walk  ")).toEqual([emptyCurrent("Morning walk")]);
  });

  it("rejects empty text", () => {
    expect(addCurrent([], "   ")).toBeNull();
  });

  it("allows up to five currents", () => {
    let list: ReturnType<typeof emptyCurrent>[] = [];
    for (let i = 1; i <= MAX_CURRENTS; i++) {
      const next = addCurrent(list, `Current ${i}`);
      expect(next).not.toBeNull();
      list = next!;
    }
    expect(list).toHaveLength(5);
  });

  it("rejects a sixth current", () => {
    const full = ["a", "b", "c", "d", "e"].map(emptyCurrent);
    expect(addCurrent(full, "f")).toBeNull();
    expect(full).toHaveLength(5);
  });
});

describe("removeCurrent", () => {
  it("removes only the chosen item", () => {
    const list = ["a", "b", "c"].map(emptyCurrent);
    expect(removeCurrent(list, 1).map((item) => item.text)).toEqual(["a", "c"]);
  });
});

describe("updateCurrent", () => {
  it("patches only the chosen current", () => {
    const list = ["a", "b"].map(emptyCurrent);
    const next = updateCurrent(list, 1, { pointA: "just starting", drops: ["first step"] });
    expect(next[1]).toEqual({ ...emptyCurrent("b"), pointA: "just starting", drops: ["first step"] });
    expect(next[0]).toEqual(emptyCurrent("a"));
  });
});

describe("addListItem", () => {
  it("adds up to the max and rejects beyond it", () => {
    expect(addListItem([], "fear", 2)).toEqual(["fear"]);
    expect(addListItem(["a", "b"], "c", 2)).toBeNull();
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
      currents: [emptyCurrent("slow mornings")],
      completedAt: "2026-11-03",
    });
    expect(map["unknown"]).toBeUndefined();
    expect(map["ohana"]).toBeUndefined();
    expect(map["collective"]?.lake).toHaveLength(280);
    expect(map["collective"]?.feelings).toEqual(["a", "b", "c", "d", "e"]);
    expect(map["collective"]?.currents.map((item) => item.text)).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("preserves current detail fields and migrates legacy string currents", () => {
    const raw = JSON.stringify({
      self: {
        feelings: ["joy"],
        lake: "calm",
        currents: [
          "legacy goal",
          { text: " get fit ", pointA: " couch ", pointB: " 5k ", blocks: ["fear", "", 9], drops: ["walk"], extra: "ignored" },
        ],
        completedAt: "2026-11-03",
      },
    });
    const map = parseJourneys(raw);
    expect(map["self"]?.currents).toEqual([
      emptyCurrent("legacy goal"),
      { text: "get fit", pointA: "couch", pointB: "5k", blocks: ["fear"], drops: ["walk"] },
    ]);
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
    expect(isJourneyComplete({ feelings: [], lake: "", currents: [emptyCurrent("a")], completedAt: "2026-11-03" })).toBe(false);
    expect(isJourneyComplete({ feelings: ["joy"], lake: "calm", currents: [], completedAt: "" })).toBe(false);
    expect(isJourneyComplete({ feelings: ["joy"], lake: "calm", currents: [], completedAt: "2026-11-03" })).toBe(true);
  });
});

describe("nextOpenCircle", () => {
  const complete = { feelings: ["joy"], lake: "calm", currents: [emptyCurrent("a")], completedAt: "2026-11-03" };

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
  it("cannot jump ahead of an unfinished lower circle", () => {
    expect(nextOpenCircle({ ohana: complete }, "ohana")?.id).toBe("self");
    expect(nextOpenCircle({}, "self")).toBeNull();
  });
});

describe("sequential circle access", () => {
  const complete = { feelings: ["joy"], lake: "calm", currents: [], completedAt: "2026-11-04" };
  it("starts with only circle one accessible", () => {
    expect(CIRCLES.filter((c) => canOpenCircle({}, c.id)).map((c) => c.num)).toEqual([1]);
  });
  it("unlocks circle two after circle one is complete", () => {
    expect(CIRCLES.filter((c) => canOpenCircle({ self: complete }, c.id)).map((c) => c.num)).toEqual([1, 2]);
  });
  it("requires all lower circles even with out-of-order saved progress", () => {
    expect(canOpenCircle({ ohana: complete, collective: complete }, "afterglow")).toBe(false);
    expect(canOpenCircle({ self: { ...complete, completedAt: "" } }, "ohana")).toBe(false);
  });
  it("keeps completed circles accessible and unlocks one next circle", () => {
    expect(CIRCLES.filter((c) => canOpenCircle({ self: complete, ohana: complete }, c.id)).map((c) => c.num)).toEqual([1, 2, 3]);
    expect(canOpenCircle({ self: complete, ohana: complete, collective: complete, afterglow: complete }, "kumara")).toBe(true);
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

  it("offers goal suggestions and a completion line for every circle", () => {
    for (const circle of CIRCLES) {
      const guide = CIRCLE_GUIDES[circle.id];
      expect(guide!.goalSuggestions.length, circle.id).toBeGreaterThanOrEqual(5);
      expect(guide!.goalCategories.length, circle.id).toBeGreaterThan(0);
      for (const category of guide!.goalCategories) {
        expect(category.options.length, `${circle.id}:${category.label}`).toBeGreaterThan(0);
      }
      expect(guide!.completionLine, circle.id).toContain(`Circle ${circle.num}`);
    }
  });

  it("uses the exact circle 1 completion line", () => {
    expect(CIRCLE_GUIDES["self"]!.completionLine).toBe("Circle 1 is where you find inner fulfillment.");
  });
});

describe("journey copy", () => {
  it("describes the river as carrying you to your goals", () => {
    expect(RIVER_EXPLAINER).toBe("The River will carry you to all your goals if you let it.");
  });
});

describe("buildReflectPrompt", () => {
  it("asks how living these qualities today would feel, per circle", () => {
    expect(buildReflectPrompt("self", ["joy"])).toBe("How would it feel to be living a life that embodies these qualities today?");
    expect(buildReflectPrompt("collective", ["trust"])).toBe("How would it feel to be living in a world that embodies these qualities today?");
  });
});

describe("describeFeelings", () => {
  it("uses 'feel more' for feelings only", () => {
    expect(describeFeelings(["joy", "confidence"])).toBe("feel more joy and confidence");
  });

  it("uses 'experience more' for experiences only", () => {
    expect(describeFeelings(["travel", "art"])).toBe("experience more travel and art");
  });

  it("splits feelings and experiences with the right verbs", () => {
    expect(describeFeelings(["joy", "travel", "peace"])).toBe("feel more joy and peace and experience more travel");
  });

  it("treats custom words as feelings", () => {
    expect(describeFeelings(["wonderment"])).toBe("feel more wonderment");
  });

  it("returns an empty string for no picks", () => {
    expect(describeFeelings([])).toBe("");
  });
});

describe("self goal categories", () => {
  it("puts productivity under mind and emotions plus creativity under soul", () => {
    const categories = CIRCLE_GUIDES["self"]!.goalCategories;
    const mind = categories.find((c) => c.label === "mind");
    const soul = categories.find((c) => c.label === "soul");
    expect(mind?.options).toContain("Master my productivity");
    expect(soul?.options).toContain("Keep my emotions more consistently balanced");
    expect(soul?.options).toContain("Express more creativity");
    expect(categories.some((c) => c.label === "spirit")).toBe(false);
  });
});

import { assignPriority as _assign, rankedCurrents as _ranked, emptyCurrent as _empty } from "./circles";
import { describe as _d, it as _it, expect as _e } from "vitest";

_d("current priorities", () => {
  const base = () => ({
    self: { feelings: [], lake: "x", completedAt: "", currents: [{ ..._empty("a"), priority: 1 }, { ..._empty("b"), priority: 2 }, _empty("c")] },
    ohana: { feelings: [], lake: "y", completedAt: "", currents: [{ ..._empty("d"), priority: 4 }] },
  });
  _it("shifts the current holder of a priority down one, cascading collisions", () => {
    const next = _assign(base(), "self", 2, 1);
    _e(next["self"]!.currents.map((c) => c.priority)).toEqual([2, 3, 1]);
    _e(next["ohana"]!.currents[0]!.priority).toBe(4);
  });
  _it("does not move anything when the priority is free", () => {
    const next = _assign(base(), "self", 2, 3);
    _e(next["self"]!.currents.map((c) => c.priority)).toEqual([1, 2, 3]);
  });
  _it("ranks prioritized currents first, unranked after", () => {
    _e(_ranked(base()).map((r) => r.current.text)).toEqual(["a", "b", "d", "c"]);
  });
});
