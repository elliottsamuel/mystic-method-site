export const MAX_PRIORITIES = 5;

export interface CircleDef {
  id: string;
  num: number;
  name: string;
  tagline: string;
  description: string;
}

export const CIRCLES: CircleDef[] = [
  {
    id: "self",
    num: 1,
    name: "Self",
    tagline: "the center of everything",
    description:
      "Your body, your heart, your truth. When you tend to yourself first, every other circle grows stronger. What do you need to feel fully alive?",
  },
  {
    id: "ohana",
    num: 2,
    name: "Ohana",
    tagline: "your closest people",
    description:
      "Family, chosen family, the ones who know your real laugh. Love lives here. Who deserves more of your presence?",
  },
  {
    id: "collective",
    num: 3,
    name: "Collective",
    tagline: "your community",
    description:
      "The people you create with, work with, and show up for. What you give here comes back around. How do you want to contribute?",
  },
  {
    id: "afterglow",
    num: 4,
    name: "Afterglow",
    tagline: "the light you leave behind",
    description:
      "Your impact, your legacy, the ripple that keeps moving long after the moment passes. What do you want to leave glowing?",
  },
  {
    id: "kumara",
    num: 5,
    name: "Kumara",
    tagline: "everything",
    description:
      "The planet where The Mystic Method was birthed — home of the Midlife Mystic. A reminder that you are made of stardust, and nothing is separate. What does everything mean to you?",
  },
];

/** Returns a new list with the priority added, or null when it cannot be added. */
export function addPriority(list: string[], text: string): string[] | null {
  const value = text.trim();
  if (!value || list.length >= MAX_PRIORITIES) return null;
  return [...list, value];
}

export function removePriority(list: string[], index: number): string[] {
  return list.filter((_, i) => i !== index);
}

export type PriorityMap = Record<string, string[]>;

export const PRIORITIES_STORAGE_KEY = "mystic-circles-priorities-v1";

/* ---------- guided journey ---------- */

export interface CircleJourney {
  vision: string;
  river: string;
  lake: string;
  completedAt: string;
}

export type JourneyMap = Record<string, CircleJourney>;

export const JOURNEYS_STORAGE_KEY = "mystic-circles-journeys-v1";

const cleanField = (value: unknown): string =>
  typeof value === "string" ? value.trim().slice(0, 280) : "";

export function parseJourneys(raw: string | null): JourneyMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const map: JourneyMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!CIRCLES.some((circle) => circle.id === key)) continue;
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      const record = value as Record<string, unknown>;
      const vision = cleanField(record["vision"]);
      const river = cleanField(record["river"]);
      const lake = cleanField(record["lake"]);
      if (!vision && !river && !lake) continue;
      map[key] = {
        vision,
        river,
        lake,
        completedAt: typeof record["completedAt"] === "string" ? (record["completedAt"] as string) : "",
      };
    }
    return map;
  } catch {
    return {};
  }
}

export function isJourneyComplete(journey: CircleJourney | undefined): boolean {
  return Boolean(journey && journey.vision && journey.river && journey.lake && journey.completedAt);
}

/** The next circle whose journey is not yet complete, starting after `currentId`. */
export function nextOpenCircle(journeys: JourneyMap, currentId: string): CircleDef | null {
  const start = CIRCLES.findIndex((circle) => circle.id === currentId);
  const ordered = [...CIRCLES.slice(start + 1), ...CIRCLES.slice(0, start + 1)];
  return ordered.find((circle) => circle.id !== currentId && !isJourneyComplete(journeys[circle.id])) ?? null;
}

export function parsePriorities(raw: string | null): PriorityMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const map: PriorityMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!CIRCLES.some((circle) => circle.id === key)) continue;
      if (!Array.isArray(value)) continue;
      const items = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
      if (items.length > 0) map[key] = items.slice(0, MAX_PRIORITIES);
    }
    return map;
  } catch {
    return {};
  }
}
