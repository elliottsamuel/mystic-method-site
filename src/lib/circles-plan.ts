import { CIRCLES, MAX_CURRENTS, type JourneyMap } from "./circles";

/** Key stored inside synced progress for drops and sub-currents. Ignored by parseJourneys. */
export const PLAN_KEY = "__plan";
export const PLAN_STORAGE_KEY = "mystic-circles-plan-v1";
export const MAX_SUB_CURRENTS = 5;
const MAX_TEXT = 120;

/** A drop: a small action. `parent` is a current key, or null when unassigned. */
export interface PlanDrop {
  id: string;
  text: string;
  parent: string | null;
  /** Scheduled day as YYYY-MM-DD. */
  date?: string;
}

/** A current nested under a circle current (one level deep only). */
export interface SubCurrent {
  id: string;
  text: string;
  /** Key of the parent circle current: "circleId:index". */
  parent: string;
  priority?: number;
}

export interface Plan {
  drops: PlanDrop[];
  subCurrents: SubCurrent[];
}

export const emptyPlan = (): Plan => ({ drops: [], subCurrents: [] });

export const currentKey = (circleId: string, index: number) => `${circleId}:${index}`;
export const subKey = (id: string) => `sub:${id}`;

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parsePlan(value: unknown): Plan {
  if (!value || typeof value !== "object" || Array.isArray(value)) return emptyPlan();
  const record = value as Record<string, unknown>;
  const drops = Array.isArray(record["drops"]) ? record["drops"] : [];
  const subs = Array.isArray(record["subCurrents"]) ? record["subCurrents"] : [];
  return {
    drops: drops.flatMap((d): PlanDrop[] => {
      if (!d || typeof d !== "object") return [];
      const r = d as Record<string, unknown>;
      const text = typeof r["text"] === "string" ? r["text"].trim().slice(0, MAX_TEXT) : "";
      if (!text) return [];
      return [{
        id: typeof r["id"] === "string" ? r["id"] : newId(),
        text,
        parent: typeof r["parent"] === "string" ? r["parent"] : null,
        ...(typeof r["date"] === "string" && DATE_RE.test(r["date"]) ? { date: r["date"] } : {}),
      }];
    }),
    subCurrents: subs.flatMap((s): SubCurrent[] => {
      if (!s || typeof s !== "object") return [];
      const r = s as Record<string, unknown>;
      const text = typeof r["text"] === "string" ? r["text"].trim().slice(0, MAX_TEXT) : "";
      if (!text || typeof r["parent"] !== "string" || r["parent"].startsWith("sub:")) return [];
      return [{
        id: typeof r["id"] === "string" ? r["id"] : newId(),
        text,
        parent: r["parent"],
        ...(typeof r["priority"] === "number" && r["priority"] > 0 ? { priority: r["priority"] } : {}),
      }];
    }),
  };
}

export function addDrop(plan: Plan, text: string, parent: string | null, date?: string): Plan | null {
  const value = text.trim().slice(0, MAX_TEXT);
  if (!value) return null;
  const drop: PlanDrop = { id: newId(), text: value, parent, ...(date && DATE_RE.test(date) ? { date } : {}) };
  return { ...plan, drops: [...plan.drops, drop] };
}

export function updateDrop(plan: Plan, id: string, patch: { text?: string; parent?: string | null; date?: string | undefined }): Plan {
  return {
    ...plan,
    drops: plan.drops.map((d) => {
      if (d.id !== id) return d;
      const next = { ...d, ...patch };
      if (!next.date) delete next.date;
      return next;
    }),
  };
}

export function removeDrop(plan: Plan, id: string): Plan {
  return { ...plan, drops: plan.drops.filter((d) => d.id !== id) };
}

/** Adds a sub-current under a circle current; at most five per parent, never nested deeper. */
export function addSubCurrent(plan: Plan, parent: string, text: string): Plan | null {
  const value = text.trim().slice(0, MAX_TEXT);
  if (!value || parent.startsWith("sub:")) return null;
  if (plan.subCurrents.filter((s) => s.parent === parent).length >= MAX_SUB_CURRENTS) return null;
  return { ...plan, subCurrents: [...plan.subCurrents, { id: newId(), text: value, parent }] };
}

export function removeSubCurrent(plan: Plan, id: string): Plan {
  const key = subKey(id);
  return {
    subCurrents: plan.subCurrents.filter((s) => s.id !== id),
    drops: plan.drops.map((d) => (d.parent === key ? { ...d, parent: null } : d)),
  };
}

/** Every current the user can rank or assign a drop to. */
export interface PlanCurrent {
  key: string;
  text: string;
  circleId: string;
  circleNum: number;
  circleName: string;
  priority?: number;
  /** Set for sub-currents: the parent current key. */
  parent?: string;
}

export function allCurrents(journeys: JourneyMap, plan: Plan): PlanCurrent[] {
  const list: PlanCurrent[] = [];
  for (const circle of CIRCLES) {
    journeys[circle.id]?.currents.slice(0, MAX_CURRENTS).forEach((current, index) => {
      const key = currentKey(circle.id, index);
      list.push({ key, text: current.text, circleId: circle.id, circleNum: circle.num, circleName: circle.name, ...(current.priority ? { priority: current.priority } : {}) });
      for (const sub of plan.subCurrents.filter((s) => s.parent === key)) {
        list.push({ key: subKey(sub.id), text: sub.text, circleId: circle.id, circleNum: circle.num, circleName: circle.name, parent: key, ...(sub.priority ? { priority: sub.priority } : {}) });
      }
    });
  }
  return list;
}

/** Prioritized currents first (1, 2, 3…), then the rest in circle order. */
export function sortByPriority(list: PlanCurrent[]): { ranked: PlanCurrent[]; unranked: PlanCurrent[] } {
  const ranked = list.filter((c) => c.priority).sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
  return { ranked, unranked: list.filter((c) => !c.priority) };
}

/**
 * Gives a current (circle or sub) a priority, shifting others so ranks stay unique and contiguous.
 * Pass null to clear it.
 */
export function setPriority(journeys: JourneyMap, plan: Plan, key: string, priority: number | null): { journeys: JourneyMap; plan: Plan } {
  const order = sortByPriority(allCurrents(journeys, plan)).ranked.map((c) => c.key).filter((k) => k !== key);
  if (priority !== null) order.splice(Math.max(0, Math.min(order.length, priority - 1)), 0, key);
  const rankOf = (k: string) => { const i = order.indexOf(k); return i >= 0 ? i + 1 : undefined; };
  const nextJourneys: JourneyMap = {};
  for (const [id, journey] of Object.entries(journeys)) {
    nextJourneys[id] = {
      ...journey,
      currents: journey.currents.map((c, i) => {
        const { priority: _old, ...rest } = c;
        const rank = rankOf(currentKey(id, i));
        return rank ? { ...rest, priority: rank } : rest;
      }),
    };
  }
  const nextPlan: Plan = {
    ...plan,
    subCurrents: plan.subCurrents.map((s) => {
      const { priority: _old, ...rest } = s;
      const rank = rankOf(subKey(s.id));
      return rank ? { ...rest, priority: rank } : rest;
    }),
  };
  return { journeys: nextJourneys, plan: nextPlan };
}

/** The lowest-numbered circle whose journey has not been completed. */
export function firstOpenCircle(journeys: JourneyMap) {
  return CIRCLES.find((c) => !(journeys[c.id]?.lake && journeys[c.id]?.completedAt)) ?? null;
}

/* ---------- calendar ---------- */

export const toISODate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Seven days starting Monday for the week containing `date`, shifted by `offset` weeks. */
export function weekDays(date: Date, offset = 0): Date[] {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - weekday + offset * 7);
  return Array.from({ length: 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

export function dropsOnDay(plan: Plan, day: Date): PlanDrop[] {
  const iso = toISODate(day);
  return plan.drops.filter((d) => d.date === iso);
}
