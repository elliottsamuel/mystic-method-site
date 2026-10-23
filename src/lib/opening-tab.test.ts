import { expect, it } from "vitest";
import { openingTabVisible } from "./opening-tab";

it("keeps the Try tab hidden until the opening header has been scrolled away", () => {
  expect(openingTabVisible(0, 0)).toBe(false);
  expect(openingTabVisible(.99, 0)).toBe(false);
  expect(openingTabVisible(1, 0)).toBe(true);
});
it("keeps the tab out of the final invitation", () => {
  expect(openingTabVisible(17.75, 1)).toBe(false);
});