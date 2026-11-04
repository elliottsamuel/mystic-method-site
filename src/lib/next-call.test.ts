import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Wednesday, November 4 at 10 a.m. PST", () => {
    expect(NEXT_CALL_LABEL).toBe("Wednesday, November 4, 2026 at 10:00 a.m. PST");
    expect(NEXT_FREE_CALL).toBe("Wednesday, Nov 4, 10:00am PST");
    expect(PROGRAM_START_LABEL).toBe("Wednesday, November 4");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("October 30");
      expect(label).not.toContain("Oct 30");
      expect(label).not.toContain("10:30");
    }
  });
});
