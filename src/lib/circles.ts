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

/* ---------- guided journey content ---------- */

export interface WantGroup {
  category: string | null;
  options: string[];
}

export interface CircleGuide {
  subhead: string;
  wantsPrompt: string;
  wants: WantGroup[];
  wantsMax: number;
  riverPrompt: string;
  riverOptions: string[];
  lakePrompt: string;
  lakeOptions: string[];
  visionTemplates: string[];
}

export const CIRCLE_GUIDES: Record<string, CircleGuide> = {
  self: {
    subhead: "the center of everything — your body, your mind, your spirit.",
    wantsPrompt: "What are some things you want for yourself?",
    wants: [
      { category: "body", options: ["Physical fitness", "Deep rest", "Lasting energy"] },
      { category: "mind", options: ["Mental clarity", "Emotional balance", "Peace of mind"] },
      { category: "spirit", options: ["Overall well-being", "A daily practice", "Trust in myself"] },
    ],
    wantsMax: 5,
    riverPrompt: "This is the river — what does it look like?",
    riverOptions: [
      "Slow mornings with nowhere to rush to",
      "Moving my body every day",
      "Real sleep, every night",
      "Food that loves me back",
      "A mind that's quiet when I ask it to be",
      "Energy left over at the end of the day",
    ],
    lakePrompt: "The lake is how it feels.",
    lakeOptions: ["Calm", "Alive", "Strong", "Rested", "Clear", "Enough"],
    visionTemplates: [
      "I am {picks} — starting today.",
      "I want {picks}, and I'm claiming them.",
      "My life is built around {picks}.",
    ],
  },
  ohana: {
    subhead: "every relationship in your life — close family, friends, and everyone you interact with.",
    wantsPrompt: "What are some things you want in your Ohana?",
    wants: [
      { category: "family", options: ["Deeper connection", "More time together", "Easy honesty"] },
      { category: "friendships", options: ["Friends who feel like home", "More laughter", "Being there for each other"] },
      { category: "the people you build with", options: ["Collaborators I trust", "Work that feels like play", "Mutual support"] },
    ],
    wantsMax: 5,
    riverPrompt: "This is the river — what does it look like?",
    riverOptions: [
      "One table, everyone around it, phones away",
      "Phone calls that run long",
      "Sundays that belong to us",
      "Saying the true thing, kindly",
      "Showing up when it counts",
      "Inside jokes that never get old",
    ],
    lakePrompt: "The lake is how it feels.",
    lakeOptions: ["Warm", "Safe", "Loved", "Held", "At home", "Connected"],
    visionTemplates: [
      "My people and I have {picks}.",
      "I want {picks} — with the people I love.",
      "Our life together is full of {picks}.",
    ],
  },
  collective: {
    subhead: "your community — what you give, and what you receive.",
    wantsPrompt: "What do you want in your Collective?",
    wants: [
      {
        category: null,
        options: [
          "To contribute something real",
          "A community that has my back",
          "To be known for my gifts",
          "Work that matters",
          "Recognition",
          "Belonging",
        ],
      },
    ],
    wantsMax: 5,
    riverPrompt: "This is the river — what does it look like?",
    riverOptions: [
      "Building something together, everyone lit up",
      "My work landing in the right hands",
      "Rooms where I'm glad to be counted",
      "Giving more than I take",
      "Being asked back",
      "A reputation I'm proud of",
    ],
    lakePrompt: "The lake is how it feels.",
    lakeOptions: ["Generous", "On purpose", "Seen", "Useful", "Connected", "Proud"],
    visionTemplates: [
      "My community gives me {picks}.",
      "I want {picks} — and I give it back.",
      "I'm surrounded by {picks}.",
    ],
  },
  afterglow: {
    subhead: "the light you leave behind.",
    wantsPrompt: "What do you want your Afterglow to be?",
    wants: [
      {
        category: null,
        options: [
          "A legacy of courage",
          "Stories worth telling",
          "People I made braver",
          "Work that outlives me",
          "Love that keeps moving",
          "A life fully lived",
        ],
      },
    ],
    wantsMax: 5,
    riverPrompt: "This is the river — what does it look like?",
    riverOptions: [
      "Someone telling my story, years from now",
      "My work still helping people I'll never meet",
      "My people carrying my best parts forward",
      "A trail of things I'm proud of",
      "Nothing important left unsaid",
      "A name that means something good",
    ],
    lakePrompt: "The lake is how it feels.",
    lakeOptions: ["Peaceful", "Proud", "Complete", "Grateful", "Free", "Luminous"],
    visionTemplates: [
      "I leave behind {picks}.",
      "My afterglow is {picks}.",
      "Long after me, there is {picks}.",
    ],
  },
  kumara: {
    subhead: "everything — stardust, the mystery, the whole of it.",
    wantsPrompt: "What do you want from everything?",
    wants: [
      {
        category: null,
        options: ["Oneness", "Wonder", "Awe, daily", "Connection to it all", "Stillness", "The mystery"],
      },
    ],
    wantsMax: 5,
    riverPrompt: "This is the river — what does it look like?",
    riverOptions: [
      "Moving through the day like the universe is on my side",
      "Noticing the miraculous in the ordinary",
      "Silence that feels full, not empty",
      "Signs everywhere I look",
      "No separation between me and it all",
      "Time slowing down when I pay attention",
    ],
    lakePrompt: "The lake is how it feels.",
    lakeOptions: ["Vast", "Quiet", "Infinite", "Weightless", "Whole", "Spellbound"],
    visionTemplates: [
      "I am {picks}.",
      "Everything holds {picks}.",
      "I want {picks} — from all of it.",
    ],
  },
};

const joinPicks = (picks: string[]): string => {
  const list = picks.slice(0, 3).map((pick) => pick.toLowerCase());
  if (list.length === 0) return "what matters most";
  if (list.length === 1) return list[0]!;
  return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
};

/** Ready-made vision sentences woven from the wants someone selected. */
export function buildVisionSuggestions(circleId: string, picks: string[]): string[] {
  const guide = CIRCLE_GUIDES[circleId];
  if (!guide) return [];
  const joined = joinPicks(picks);
  return guide.visionTemplates.map((template) => template.replace("{picks}", joined));
}

/** Toggle a pill selection, honoring a maximum. Returns null when full. */
export function togglePick(list: string[], option: string, max: number): string[] | null {
  if (list.includes(option)) return list.filter((item) => item !== option);
  if (list.length >= max) return null;
  return [...list, option];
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
