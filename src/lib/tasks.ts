export type Task = { id: string; title: string; done: boolean; done_at: string | null; position: number; created_at: string };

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
  const target = open[j]!;
  const beyond = open[j + dir];
  if (!beyond) return target.position + dir;
  return (target.position + beyond.position) / 2;
}
