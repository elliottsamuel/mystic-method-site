import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Monday, November 2 at 10 a.m. Pacific", () => {
    expect(NEXT_CALL_LABEL).toBe("Monday, November 2, 2026 at 10:00 a.m. Pacific Time");
    expect(NEXT_FREE_CALL).toBe("Monday, Nov 2, 10:00am PT");
    expect(PROGRAM_START_LABEL).toBe("Monday, November 2");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("October 30");
      expect(label).not.toContain("Oct 30");
      expect(label).not.toContain("10:30");
    }
  });
});
