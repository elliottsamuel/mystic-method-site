import { describe, expect, it } from "vitest";
import { tabPhraseAt, TAB_SWAP_MS } from "./tab-phrase-cycle";

describe("invitation tab phrases", () => {
  it("returns to the call to action between each inspiring phrase", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map(tabPhraseAt)).toEqual([
      "Try The Mystic Method now", "Dream bigger.",
      "Try The Mystic Method now", "You are unlimited.",
      "Try The Mystic Method now", "Don’t stop believin’",
      "Try The Mystic Method now",
    ]);
  });
  it("swaps every five seconds", () => { expect(TAB_SWAP_MS).toBe(5000); });
});
