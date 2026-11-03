import { describe, expect, it } from "vitest";
import {
  addPriority,
  CIRCLES,
  isJourneyComplete,
  MAX_PRIORITIES,
  nextOpenCircle,
  parseJourneys,
  parsePriorities,
  removePriority,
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
