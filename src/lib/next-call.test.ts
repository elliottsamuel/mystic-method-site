import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Thursday, October 29 at 10:00 — never Monday or the old time", () => {
    expect(NEXT_CALL_LABEL).toContain("Thursday, October 29");
    expect(NEXT_CALL_LABEL).toContain("10:00");
    expect(NEXT_FREE_CALL).toContain("Thursday, Oct 29");
    expect(NEXT_FREE_CALL).toContain("10:00");
    expect(PROGRAM_START_LABEL).toContain("Thursday, October 29");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("Monday");
      expect(label).not.toContain("Tuesday");
      expect(label).not.toContain("Wednesday");
      expect(label).not.toContain("10:30");
    }
  });
});
