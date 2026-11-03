export const MAX_CURRENTS = 5;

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
      "Your body, your heart, your truth. When you tend to yourself first, every other circle grows stronger.",
  },
  {
    id: "ohana",
    num: 2,
    name: "Ohana",
    tagline: "your closest people",
    description:
      "Family, chosen family, the ones who know your real laugh. Love lives here.",
  },
  {
    id: "collective",
    num: 3,
    name: "Collective",
    tagline: "your community",
    description:
      "The people you create with, work with, and show up for. What you give here comes back around.",
  },
  {
    id: "afterglow",
    num: 4,
    name: "Afterglow",
    tagline: "the light you leave behind",
    description:
      "Your impact, your legacy, the ripple that keeps moving long after the moment passes.",
  },
  {
    id: "kumara",
    num: 5,
    name: "Kumara",
    tagline: "everything",
    description:
      "The planet where The Mystic Method was birthed—home of the Midlife Mystic. A reminder that you are made of stardust, and nothing is separate.",
  },
];

/* ---------- the journey: lake + currents ---------- */

export interface CircleJourney {
  /** The lake: how you want this area of your life to feel. */
  lake: string;
  /** The river: up to five currents—goals that flow through your life. */
  currents: string[];
  completedAt: string;
}

export type JourneyMap = Record<string, CircleJourney>;

export const JOURNEYS_STORAGE_KEY = "mystic-circles-journeys-v2";

const MAX_LAKE_LENGTH = 280;
const MAX_CURRENT_LENGTH = 120;

const cleanText = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Returns a new list with the current added, or null when it cannot be added. */
export function addCurrent(list: string[], text: string): string[] | null {
  const value = text.trim().slice(0, MAX_CURRENT_LENGTH);
  if (!value || list.length >= MAX_CURRENTS) return null;
  return [...list, value];
}

export function removeCurrent(list: string[], index: number): string[] {
  return list.filter((_, i) => i !== index);
}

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
      const lake = cleanText(record["lake"], MAX_LAKE_LENGTH);
      const rawCurrents = record["currents"];
      const currents = Array.isArray(rawCurrents)
        ? rawCurrents
            .map((item) => cleanText(item, MAX_CURRENT_LENGTH))
            .filter((item) => item.length > 0)
            .slice(0, MAX_CURRENTS)
        : [];
      if (!lake && currents.length === 0) continue;
      map[key] = {
        lake,
        currents,
        completedAt: typeof record["completedAt"] === "string" ? (record["completedAt"] as string) : "",
      };
    }
    return map;
  } catch {
    return {};
  }
}

export function isJourneyComplete(journey: CircleJourney | undefined): boolean {
  return Boolean(journey && journey.lake && journey.completedAt);
}

/** The next circle whose journey is not yet complete, starting after `currentId`. */
export function nextOpenCircle(journeys: JourneyMap, currentId: string): CircleDef | null {
  const start = CIRCLES.findIndex((circle) => circle.id === currentId);
  const ordered = [...CIRCLES.slice(start + 1), ...CIRCLES.slice(0, start + 1)];
  return ordered.find((circle) => circle.id !== currentId && !isJourneyComplete(journeys[circle.id])) ?? null;
}

/* ---------- guide content ---------- */

export interface CircleGuide {
  headline: string;
  lakeQuestion: string;
}

export const CIRCLE_GUIDES: Record<string, CircleGuide> = {
  self: {
    headline: "Circle one is all about what you want just for you.",
    lakeQuestion: "What do you want to experience within yourself?",
  },
  ohana: {
    headline: "Circle two is all about your people.",
    lakeQuestion: "What do you want to experience in your relationships, your community, and your professional interactions?",
  },
  collective: {
    headline: "Circle three is all about your community.",
    lakeQuestion: "What do you want to experience in the communities you belong to?",
  },
  afterglow: {
    headline: "Circle four is all about the light you leave behind.",
    lakeQuestion: "What do you want to experience through the impact you make?",
  },
  kumara: {
    headline: "Circle five is all about everything.",
    lakeQuestion: "What do you want to experience in your connection to it all?",
  },
};

export const LAKE_EXPLAINER =
  "The lake is how you want this area of your life to feel. Everything starts here—name the feeling, and the rest flows from it.";

export const RIVER_EXPLAINER =
  "The river is what it looks like in the world—what you're building, the outward things that reflect the inner quality you're cultivating.";

export const CURRENTS_EXPLAINER =
  "Each current is a goal: a specific way your vision shows up in your life. Currents are the things that flow through your life.";
