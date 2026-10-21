import { expect, it } from "vitest";
import { feelingFragment, progressReflection } from "./practice-copy";

it("adapts an intensified adjective feeling for direct feeling language", () => {
  expect(feelingFragment("so happy and self-assured")).toBe("happy and self-assured");
});
it("removes a repeated feeling verb", () => {
  expect(feelingFragment("feeling connected")).toBe("connected");
});
it("uses a generic feeling for missing or unsafe input", () => {
  expect(feelingFragment()).toBe("the way you want to feel");
  expect(feelingFragment("<bad>")).toBe("the way you want to feel");
});

it("restores a reflection for real progress", () => {
  expect(progressReflection("I contacted three prospective clients.", false, { meaningfulProgress: true, progress: "You’ve already reached out to three prospective clients." })).toBe("You’ve already reached out to three prospective clients.");
});
it("omits reflections for skipped answers even if a stale result exists", () => {
  expect(progressReflection("I contacted three clients.", true, { meaningfulProgress: true, progress: "You have taken concrete steps." })).toBe("");
});
it("omits reflections for blank answers", () => {
  expect(progressReflection("  ", false, { meaningfulProgress: true, progress: "You have taken concrete steps." })).toBe("");
});
it.each(["Nothing yet", "I feel stuck and haven’t done anything", "asdfgh", "I want to make progress"])("omits filler for nonmeaningful progress: %s", answer => {
  expect(progressReflection(answer, false, { meaningfulProgress: false, progress: "Start where you are." })).toBe("");
});