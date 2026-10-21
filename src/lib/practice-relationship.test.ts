import { expect, it } from "vitest";
import { relationshipChoices, relationshipReady, relationshipSubject } from "./practice-relationship";
it("offers all nine relationship choices", () => {
  expect(relationshipChoices).toEqual(["Myself", "My Partner", "My Son", "My Daughter", "My Mother", "My Father", "A Colleague", "A Friend", "Other"]);
});
it("requires confirmation of a nonempty custom relationship", () => {
  expect(relationshipReady("Other", "mentor", false)).toBe(false);
  expect(relationshipReady("Other", " ", true)).toBe(false);
  expect(relationshipReady("Other", "mentor", true)).toBe(true);
  expect(relationshipReady("My Partner", "", false)).toBe(true);
});
it("personalizes relationships in the second person", () => {
  expect(relationshipSubject("Myself", "")).toBe("yourself");
  expect(relationshipSubject("My Daughter", "")).toBe("your daughter");
  expect(relationshipSubject("Other", " my mentor ")).toBe("your mentor");
});