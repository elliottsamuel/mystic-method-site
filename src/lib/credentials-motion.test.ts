import { describe, expect, it } from "vitest";
import { credentialsAssembly } from "./credentials-motion";

describe("credentials gust clock", () => {
  it("finishes word assembly exactly when the gust finishes", () => {
    expect(credentialsAssembly(0, 8)).toBe(0);
    expect(credentialsAssembly(4, 8)).toBe(.5);
    expect(credentialsAssembly(7.9, 8)).toBeLessThan(1);
    expect(credentialsAssembly(8, 8)).toBe(1);
  });
  it("shows settled words immediately for visitors who disable motion", () => {
    expect(credentialsAssembly(0, 8, true)).toBe(1);
  });
});