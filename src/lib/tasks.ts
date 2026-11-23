export type Task = { id: string; title: string; done: boolean; done_at: string | null; position: number; created_at: string; point_a: string; due_date: string | null; barriers: string; path_steps: string[] };

export const GUEST_TASK_KEY = "mm-guest-items-v2";
export const emptyPath = () => Array.from({ length: 5 }, () => "");
export const shouldPromptAccount = (created: number, prompted: boolean) => created >= 5 && !prompted;

export function readGuestTasks(raw: string | null): Task[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((t): t is Task => !!t && typeof t === "object" && typeof t.id === "string" && typeof t.title === "string" && typeof t.done === "boolean" && typeof t.position === "number" && typeof t.created_at === "string")
      .map(t => ({ ...t, point_a: typeof t.point_a === "string" ? t.point_a : "", due_date: typeof t.due_date === "string" ? t.due_date : null, barriers: typeof t.barriers === "string" ? t.barriers : "", path_steps: emptyPath().map((_, i) => typeof t.path_steps?.[i] === "string" ? t.path_steps[i] ?? "" : "") }));
  } catch { return []; }
}

/** Open tasks first by position (lowest = top); done tasks after, most recently finished first. */
export function splitTasks(tasks: Task[]): { open: Task[]; done: Task[] } {
  const open = tasks.filter(t => !t.done).sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
  const done = tasks.filter(t => t.done).sort((a, b) => (b.done_at ?? "").localeCompare(a.done_at ?? ""));
  return { open, done };
}

/** New tasks land at the bottom of the open list. */
export function nextPosition(open: Task[]): number {
  return open.length ? Math.max(...open.map(t => t.position)) + 1 : 0;
}

/** Position that places a task between its new neighbours when moved one step. */
export function movedPosition(open: Task[], id: string, dir: -1 | 1): number | null {
  const i = open.findIndex(t => t.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= open.length) return null;
  const target = open[j];
  if (!target) return null;
  const beyond = open[j + dir];
  if (!beyond) return target.position + dir;
  return (target.position + beyond.position) / 2;
}
