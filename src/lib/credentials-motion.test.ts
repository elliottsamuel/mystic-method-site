import { describe, expect, it } from "vitest";
import { credentialsAssembly } from "./credentials-motion";

describe("credentials gust clock", () => {
  it("finishes word assembly exactly when the gust sprite finishes", () => {
    expect(credentialsAssembly(0)).toBe(0);
    expect(credentialsAssembly(.5)).toBe(.5);
    expect(credentialsAssembly(.99)).toBeLessThan(1);
    expect(credentialsAssembly(1)).toBe(1);
  });
  it("clamps scroll progress outside the gust window", () => {
    expect(credentialsAssembly(-.2)).toBe(0);
    expect(credentialsAssembly(1.4)).toBe(1);
  });
  it("shows settled words immediately for visitors who disable motion", () => {
    expect(credentialsAssembly(0, true)).toBe(1);
  });
});
