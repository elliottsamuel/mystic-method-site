import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Tuesday, November 3 at 10 a.m. PST", () => {
    expect(NEXT_CALL_LABEL).toBe("Tuesday, November 3, 2026 at 10:00 a.m. PST");
    expect(NEXT_FREE_CALL).toBe("Tuesday, Nov 3, 10:00am PST");
    expect(PROGRAM_START_LABEL).toBe("Tuesday, November 3");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("October 30");
      expect(label).not.toContain("Oct 30");
      expect(label).not.toContain("10:30");
    }
  });
});
