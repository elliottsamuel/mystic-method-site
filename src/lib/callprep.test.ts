import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { consumePrepArrival, markPrepArrival } from "./callprep";
import { getNextCall } from "./call-schedule";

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

describe("live call link", () => {
  it("is a Zoom meeting URL or unset", () => {
    const link = getNextCall(Date.parse("2026-11-05T20:00:00Z")).link;
    expect(link && /^https:\/\/us\d+web\.zoom\.us\/j\/\d+\?pwd=[\w.-]+$/.test(link)).toBe(true);
  });
  it("reaches the Join button only through the shared constant, never a stale literal", () => {
    const page = readFileSync(fileURLToPath(new URL("../routes/callprep.tsx", import.meta.url)), "utf8");
    expect(page).toContain("getNextCall().link");
    expect(page).not.toContain("zoom.us");
  });
});
});