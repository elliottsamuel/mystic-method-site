import { describe, expect, it } from "vitest";
import { NEXT_CALL_LABEL } from "./callprep";
import { NEXT_FREE_CALL, PROGRAM_START_LABEL } from "./practice";

describe("next live call labels", () => {
  it("all point to Friday, October 30 at 10:30 — never Monday or the old time", () => {
    expect(NEXT_CALL_LABEL).toContain("Friday, October 30");
    expect(NEXT_CALL_LABEL).toContain("10:30");
    expect(NEXT_FREE_CALL).toContain("Friday, Oct 30");
    expect(NEXT_FREE_CALL).toContain("10:30");
    expect(PROGRAM_START_LABEL).toContain("Friday, October 30");
    for (const label of [NEXT_CALL_LABEL, NEXT_FREE_CALL, PROGRAM_START_LABEL]) {
      expect(label).not.toContain("Monday");
      expect(label).not.toContain("Tuesday");
      expect(label).not.toContain("Wednesday");
      expect(label).not.toContain("Thursday");
      expect(label).not.toContain("10:00");
    }
  });
});
