import { describe, expect, it } from "vitest";
import landscape from "../assets/mystic-serene-trail-landscape.json";
import portrait from "../assets/mystic-serene-trail-portrait.json";
import { homepageJourney } from "./fire-scroll";
import { trailFrame } from "./trail-sprite";

describe("refreshed trail preserves established scroll movement", () => {
  it("keeps both aspects at 240 frames and the same scroll positions", () => {
    for (const sprite of [landscape, portrait]) {
      expect(sprite.frameCount).toBe(240);
      expect(sprite.sheets.length * sprite.framesPerSheet).toBe(240);
      expect([4.35, 5.3, 6.25, 7.2, 8.15].map(scroll =>
        trailFrame(homepageJourney(scroll, 698).trailProgress, sprite.frameCount)
      )).toEqual([23, 77, 131, 185, 239]);
    }
  });
});