import { describe, expect, it } from "vitest";
import { readEmotions, saveEmotions, emptyPath, readGuestTasks, shouldPromptAccount, movedPosition, nextPosition, splitTasks, type Task } from "./tasks";
const t = (id: string, position: number, done = false, done_at: string | null = null): Task => ({ id, title: id, done, done_at, position, created_at: "2026-11-23T00:00:00Z", point_a: "", due_date: null, barriers: "", path_steps: emptyPath() });

describe("tasks", () => {
  it("keeps towards-goal and away-from-goal emotions separate through guest storage", () => {
    const item = { ...t("a", 0), title: "Launch my book", point_a: saveEmotions(["Joy", "Confidence", "Anticipation"], ""), barriers: saveEmotions(["Fear", "Doubt"], "") };
    const saved = readGuestTasks(JSON.stringify([item]))[0];
    expect(readEmotions(saved?.point_a ?? "")).toEqual(["Joy", "Confidence", "Anticipation"]);
    expect(readEmotions(saved?.barriers ?? "")).toEqual(["Fear", "Doubt"]);
  });
  it("preserves earlier answers when emotions are added or edited", () => {
    const first = saveEmotions(["Hope"], "My first draft is ready");
    const second = saveEmotions(["Curiosity"], first);
    expect(JSON.parse(second.slice("mm-emotions-v1:".length)).legacy).toBe("My first draft is ready");
    expect(readEmotions(second)).toEqual(["Curiosity"]);
    expect(readEmotions("My first draft is ready")).toEqual([]);
  });
  it("offers an optional account after the fifth item, only once", () => {
    expect(shouldPromptAccount(4, false)).toBe(false);
    expect(shouldPromptAccount(5, false)).toBe(true);
    expect(shouldPromptAccount(6, true)).toBe(false);
  });
  it("provides exactly five editable path slots", () => {
    expect(emptyPath()).toEqual(["", "", "", "", ""]);
    expect(readGuestTasks(JSON.stringify([{ ...t("a", 0), path_steps: ["First", "Second"] }]))[0]?.path_steps).toEqual(["First", "Second", "", "", ""]);
  });
  it("retains guest outcomes, starting point, dates and barriers before account creation", () => {
    const item = { ...t("a", 0), title: "Launch my book", point_a: "First draft", due_date: "2027-01-11", barriers: "Time", path_steps: ["Edit", "Design", "Print", "Share", "Celebrate"] };
    expect(readGuestTasks(JSON.stringify([item]))).toEqual([item]);
    expect(readGuestTasks("bad json")).toEqual([]);
  });
  it("completed tasks move into Done, newest finished first", () => {
    const r = splitTasks([t("a", 0), t("b", 1, true, "2026-11-23T01:00:00Z"), t("c", 2, true, "2026-11-23T02:00:00Z")]);
    expect(r.open.map(x => x.id)).toEqual(["a"]);
    expect(r.done.map(x => x.id)).toEqual(["c", "b"]);
  });
  it("open tasks are ordered top to bottom by position", () => {
    expect(splitTasks([t("b", 2), t("a", 1)]).open.map(x => x.id)).toEqual(["a", "b"]);
  });
  it("new tasks go to the bottom", () => expect(nextPosition([t("a", 0), t("b", 4)])).toBe(5));
  it("moving up lands between the right neighbours", () => {
    const open = [t("a", 0), t("b", 1), t("c", 2)];
    expect(movedPosition(open, "c", -1)).toBe(0.5);
    expect(movedPosition(open, "b", -1)).toBe(-1);
    expect(movedPosition(open, "a", -1)).toBeNull();
  });
});
