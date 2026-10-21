import { expect, it } from "vitest";
import { feelingFragment } from "./practice-copy";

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