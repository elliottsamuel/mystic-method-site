import { describe, expect, it } from "vitest";
import { consumePrepArrival, markPrepArrival } from "./callprep";

describe("preparation meditation handoff", () => {
  function storage() {
    const items = new Map<string, string>();
    return { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => { items.set(key, value); }, removeItem: (key: string) => { items.delete(key); } };
  }
  it("does not show the message for a regular meditation visit", () => {
    expect(consumePrepArrival(storage())).toBe(false);
  });
  it("shows the message only on the arrival following preparation submission", () => {
    const store = storage();
    markPrepArrival(store);
    expect(consumePrepArrival(store)).toBe(true);
    expect(consumePrepArrival(store)).toBe(false);
  });
});