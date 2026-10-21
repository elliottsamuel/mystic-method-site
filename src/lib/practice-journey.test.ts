import { describe, expect, it } from "vitest";
import { completedAnswerKeys, confirmationDestination, needsSkipConfirmation, practiceFrames } from "./practice-journey";

describe("practice journey", () => {
  for (const question of ["goal", "feeling", "present", "other relationship"]) {
    it(`requires confirmation before skipping an empty ${question}`, () => {
      expect(needsSkipConfirmation("  ")).toBe(true);
      expect(needsSkipConfirmation("One small step")).toBe(false);
    });
  }
  it("places embodiment after feeling and before existing progress", () => {
    expect(practiceFrames).toEqual(["goal", "feeling", "embody", "present"]);
  });
  it("does not require an answer for embodiment or the optional final question", () => {
    expect(completedAnswerKeys(4)).toEqual(["goal", "feeling"]);
  });
  it("uses the noun form of feeling goals for the confirmation destination", () => {
    expect(confirmationDestination("feeling closer to your partner")).toBe("feeling closer to your partner");
    expect(confirmationDestination("")).toBe("your goal");
  });
});