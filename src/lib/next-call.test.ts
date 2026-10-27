import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Tuesday, October 27 — never Monday", () => {
    expect(NEXT_CALL_LABEL).toContain("Tuesday, October 27");
    expect(NEXT_FREE_CALL).toContain("Tuesday, Oct 27");
    expect(PROGRAM_START_LABEL).toContain("Tuesday, October 27");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("Monday");
    }
  });
});
