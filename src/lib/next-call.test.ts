import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Wednesday, October 28 at 10:30 — never Monday or the old time", () => {
    expect(NEXT_CALL_LABEL).toContain("Wednesday, October 28");
    expect(NEXT_CALL_LABEL).toContain("10:30");
    expect(NEXT_FREE_CALL).toContain("Wednesday, Oct 28");
    expect(NEXT_FREE_CALL).toContain("10:30");
    expect(PROGRAM_START_LABEL).toContain("Wednesday, October 28");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("Monday");
      expect(label).not.toContain("Tuesday");
      expect(label).not.toContain("10:00");
      expect(label).not.toMatch(/10am/);
    }
  });
});
