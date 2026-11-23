import { describe, expect, it } from "vitest";
import { movedPosition, nextPosition, splitTasks, type Task } from "./tasks";
const t = (id: string, position: number, done = false, done_at: string | null = null): Task => ({ id, title: id, done, done_at, position, created_at: "2026-11-23T00:00:00Z" });

describe("tasks", () => {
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
