import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Thursday, November 5 at 9:30 a.m. PST", () => {
    expect(NEXT_CALL_LABEL).toBe("Thursday, November 5, 2026 at 9:30 a.m. PST");
    expect(NEXT_FREE_CALL).toBe("Thursday, Nov 5, 9:30am PST");
    expect(PROGRAM_START_LABEL).toBe("Thursday, November 5");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("October 30");
      expect(label).not.toContain("Oct 30");
      expect(label).not.toContain("10:30");
    }
  });
});
