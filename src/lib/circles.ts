export const MAX_CURRENTS = 5;
export const MAX_FEELINGS = 5;
export const MAX_LAKE_FEELINGS = 3;
export const MAX_BLOCKS = 5;
export const MAX_DROPS = 10;

/** Feelings offered on the lake reflection page ("How would it feel to have this today?"). */
export const LAKE_FEELINGS = [
  "calm",
  "alive",
  "free",
  "grounded",
  "loved",
  "inspired",
  "peaceful",
  "energized",
  "whole",
  "joyful",
  "connected",
  "confident",
] as const;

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

/* ---------- the journey: feelings + currents ---------- */

/** A current: one goal flowing through a circle, with its clarification and actions. */
export interface Current {
  text: string;
  /** Point A: where you are right now in relation to this goal. */
  pointA: string;
  /** Point B: the next major milestone you want to reach. */
  pointB: string;
  /** The river: emotions you believe stand in the way. */
  blocks: string[];
  /** Drops: actions that move you toward the goal. */
  drops: string[];
  /** Priority across all circles: 1 is the most important. Unset means unranked. */
  priority?: number;
}

export function emptyCurrent(text: string): Current {
  return { text, pointA: "", pointB: "", blocks: [], drops: [] };
}

export interface CircleJourney {
  /** The feelings chosen in the guide. */
  feelings: string[];
  /** The lake: how you want this area of your life to feel. */
  lake: string;
  /** The river: up to five currents—goals that flow through your life. */
  currents: Current[];
  completedAt: string;
}

export type JourneyMap = Record<string, CircleJourney>;

export const JOURNEYS_STORAGE_KEY = "mystic-circles-journeys-v3";

const MAX_LAKE_LENGTH = 280;
const MAX_CURRENT_LENGTH = 120;
const MAX_FEELING_LENGTH = 60;

const cleanText = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Returns a new list with the feeling toggled, or null when it cannot be added. */
export function toggleFeeling(list: string[], feeling: string, max: number = MAX_FEELINGS): string[] | null {
  const value = feeling.trim().slice(0, MAX_FEELING_LENGTH);
  if (!value) return null;
  if (list.includes(value)) return list.filter((item) => item !== value);
  if (list.length >= max) return null;
  return [...list, value];
}

/** Returns a new list with the current added, or null when it cannot be added. */
export function addCurrent(list: Current[], text: string): Current[] | null {
  const value = text.trim().slice(0, MAX_CURRENT_LENGTH);
  if (!value || list.length >= MAX_CURRENTS) return null;
  return [...list, emptyCurrent(value)];
}

export function removeCurrent(list: Current[], index: number): Current[] {
  return list.filter((_, i) => i !== index);
}

/** Sets the current at a slot (0-4), returning a new list, or null when the text is empty. */
export function setCurrent(list: Current[], index: number, text: string): Current[] | null {
  const value = text.trim().slice(0, MAX_CURRENT_LENGTH);
  if (!value || index < 0 || index >= MAX_CURRENTS) return null;
  const next = [...list];
  next[index] = emptyCurrent(value);
  return next;
}

/** Patches one current, returning a new list. */
export function updateCurrent(list: Current[], index: number, patch: Partial<Current>): Current[] {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

/** Adds a block or drop to a small list, or null when it cannot be added. */
export function addListItem(list: string[], text: string, max: number): string[] | null {
  const value = text.trim().slice(0, MAX_CURRENT_LENGTH);
  if (!value || list.length >= max) return null;
  return [...list, value];
}

export function removeListItem(list: string[], index: number): string[] {
  return list.filter((_, i) => i !== index);
}

/** Joins picks into a natural list: "joy", "joy and passion", "joy, passion and adventure". */
export function joinFeelings(feelings: string[]): string {
  if (feelings.length === 0) return "";
  if (feelings.length === 1) return feelings[0] ?? "";
  if (feelings.length === 2) return `${feelings[0]} and ${feelings[1]}`;
  return `${feelings.slice(0, -1).join(", ")} and ${feelings[feelings.length - 1]}`;
}

/** Picks that read as experiences rather than feelings ("travel", "art", …). */
const EXPERIENCE_WORDS = new Set([
  "art", "culture", "travel", "exercise", "nature", "music", "dance", "rest",
  "new experiences", "adventure", "sex", "romance", "learning",
  "intellectual stimulation", "deep conversation", "quality time",
  "shared adventure", "new friendships", "mentorship", "celebration",
  "shared rituals", "collaboration", "new connections", "creative exchange",
  "shared learning", "service", "creative expression", "discovery",
  "synchronicity", "play",
]);

/**
 * Describes selected picks with the right verb: "feel more joy and passion",
 * "experience more travel and art", or both: "feel more joy and experience more travel".
 * Unknown (custom) words are treated as feelings.
 */
export function describeFeelings(feelings: string[]): string {
  const felt = feelings.filter((item) => !EXPERIENCE_WORDS.has(item.toLowerCase()));
  const experienced = feelings.filter((item) => EXPERIENCE_WORDS.has(item.toLowerCase()));
  const parts: string[] = [];
  if (felt.length > 0) parts.push(`feel more ${joinFeelings(felt)}`);
  if (experienced.length > 0) parts.push(`experience more ${joinFeelings(experienced)}`);
  return parts.join(" and ");
}

/** The reflection sentence that becomes the circle's lake statement. */
export function buildReflection(circleId: string, feelings: string[]): string {
  const list = joinFeelings(feelings);
  if (!list) return "";
  const subject = CIRCLE_GUIDES[circleId]?.reflectionSubject ?? "A life";
  return `${subject} that holds ${list}.`;
}

/** The lake reflection prompt — asks how it would feel to live it now, without repeating the headline. */
export function buildReflectPrompt(circleId: string, _feelings: string[] = []): string {
  switch (circleId) {
    case "ohana":
      return "How would it feel to be surrounded by relationships that embody these qualities today?";
    case "collective":
      return "How would it feel to be living in a world that embodies these qualities today?";
    case "afterglow":
      return "How would it feel to know the world you leave behind will embody these qualities?";
    case "kumara":
      return "How would it feel to have a relationship to the universe that embodies these qualities today?";
    default:
      return "How would it feel to be living a life that embodies these qualities today?";
  }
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
      const rawFeelings = record["feelings"];
      const feelings = Array.isArray(rawFeelings)
        ? rawFeelings
            .map((item) => cleanText(item, MAX_FEELING_LENGTH))
            .filter((item) => item.length > 0)
            .slice(0, MAX_FEELINGS)
        : [];
      const rawCurrents = record["currents"];
      const currents: Current[] = Array.isArray(rawCurrents)
        ? rawCurrents
            .map((item): Current => {
              // Legacy journeys stored currents as plain strings.
              if (typeof item === "string") return emptyCurrent(cleanText(item, MAX_CURRENT_LENGTH));
              if (!item || typeof item !== "object" || Array.isArray(item)) return emptyCurrent("");
              const entry = item as Record<string, unknown>;
              const cleanList = (value: unknown, max: number) =>
                Array.isArray(value)
                  ? value.map((v) => cleanText(v, MAX_CURRENT_LENGTH)).filter((v) => v.length > 0).slice(0, max)
                  : [];
              return {
                text: cleanText(entry["text"], MAX_CURRENT_LENGTH),
                pointA: cleanText(entry["pointA"], MAX_LAKE_LENGTH),
                pointB: cleanText(entry["pointB"], MAX_LAKE_LENGTH),
                blocks: cleanList(entry["blocks"], MAX_BLOCKS),
                drops: cleanList(entry["drops"], MAX_DROPS),
                ...(typeof entry["priority"] === "number" && Number.isInteger(entry["priority"]) && (entry["priority"] as number) > 0
                  ? { priority: entry["priority"] as number }
                  : {}),
              };
            })
            .filter((item) => item.text.length > 0)
            .slice(0, MAX_CURRENTS)
        : [];
      if (!lake && feelings.length === 0 && currents.length === 0) continue;
      map[key] = {
        feelings,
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

/** A circle opens only after every lower circle is complete, including legacy saves. */
export function canOpenCircle(journeys: JourneyMap, circleId: string): boolean {
  const index = CIRCLES.findIndex((circle) => circle.id === circleId);
  return index >= 0 && CIRCLES.slice(0, index).every((circle) => isJourneyComplete(journeys[circle.id]));
}

/** Always guide toward the first unfinished circle; never skip an earlier gap. */
export function nextOpenCircle(journeys: JourneyMap, currentId: string): CircleDef | null {
  const next = CIRCLES.find((circle) => !isJourneyComplete(journeys[circle.id]));
  return next && next.id !== currentId ? next : null;
}

/* ---------- priorities ---------- */

export interface RankedCurrent {
  circle: CircleDef;
  index: number;
  current: Current;
}

/** Every current across all circles: ranked ones by priority, then unranked in circle order. */
export function rankedCurrents(journeys: JourneyMap): RankedCurrent[] {
  const all: RankedCurrent[] = [];
  for (const circle of CIRCLES) {
    journeys[circle.id]?.currents.forEach((current, index) => all.push({ circle, index, current }));
  }
  return all
    .map((item, order) => ({ item, order }))
    .sort((a, b) => {
      const pa = a.item.current.priority ?? Infinity;
      const pb = b.item.current.priority ?? Infinity;
      return pa === pb ? a.order - b.order : pa - pb;
    })
    .map(({ item }) => item);
}

/**
 * Give one current a priority. If another current already holds that number it shifts
 * down one (to the next higher number), cascading only while numbers collide.
 */
export function assignPriority(journeys: JourneyMap, circleId: string, index: number, priority: number | null): JourneyMap {
  const target = journeys[circleId]?.currents[index];
  if (!target) return journeys;
  const next: JourneyMap = {};
  for (const [id, journey] of Object.entries(journeys)) next[id] = { ...journey, currents: journey.currents.map((c) => ({ ...c })) };
  const self = next[circleId]?.currents[index];
  if (!self) return journeys;
  if (priority === null || !Number.isInteger(priority) || priority < 1) {
    delete self.priority;
    return next;
  }
  const others = Object.values(next).flatMap((journey) => journey.currents).filter((c) => c !== self);
  let value = priority;
  let bumped = others.find((c) => c.priority === value);
  self.priority = value;
  const moved = new Set<Current>();
  while (bumped && !moved.has(bumped)) {
    moved.add(bumped);
    value += 1;
    const following = others.find((c) => c !== bumped && !moved.has(c) && c.priority === value);
    bumped.priority = value;
    bumped = following;
  }
  return next;
}

/* ---------- guide content ---------- */

export interface FeelingCategory {
  label: string;
  options: string[];
}

export interface CircleGuide {
  headline: string;
  feelQuestion: string;
  /** Optional line shown before the selection prompt. */
  intro?: string;
  /** Copy under the meditation headline. */
  meditationCopy: string;
  /** Word the reflection sentence starts with, e.g. "A life". */
  reflectionSubject: string;
  categories: FeelingCategory[];
  /** Suggested goals offered when a river current slot is tapped. */
  goalSuggestions: string[];
  /** Categorized goal pills shown on the river step of the guide. */
  goalCategories: FeelingCategory[];
  /** Closing line on the completion page, e.g. "Circle 1 is where…". */
  completionLine: string;
}

export const CIRCLE_GUIDES: Record<string, CircleGuide> = {
  self: {
    headline: "Circle 1 is all about what you want just for you.",
    feelQuestion: "things that you want to experience more of.",
    meditationCopy: "While listening to the guided meditation below, reflect on your goals that are just for you, and how you want your personal life to feel.",
    reflectionSubject: "A life",
    categories: [
      { label: "desire", options: ["joy", "passion", "sex", "romance", "excitement", "pleasure", "confidence", "self-love", "peace", "playfulness"] },
      { label: "spark", options: ["creativity", "adventure", "intellectual stimulation", "curiosity", "inspiration", "freedom", "courage", "learning", "clarity", "purpose"] },
      { label: "the world", options: ["art", "culture", "travel", "exercise", "nature", "music", "dance", "rest", "vitality", "new experiences"] },
    ],
    goalSuggestions: [
      "Get in better shape",
      "Master my productivity",
      "Improve my outlook",
      "Make more time for play",
      "Express more creativity",
      "Rest without guilt",
      "Fall in love with my mornings",
      "Keep my emotions more consistently balanced",
      "Trust myself more",
    ],
    goalCategories: [
      { label: "body", options: ["Get in better shape", "Rest without guilt", "Fall in love with my mornings"] },
      { label: "mind", options: ["Improve my outlook", "Trust myself more", "Master my productivity"] },
      { label: "soul", options: ["Keep my emotions more consistently balanced", "Make more time for play", "Express more creativity", "Create something every week"] },
    ],
    completionLine: "Circle 1 is where you find inner fulfillment.",
  },
  ohana: {
    headline: "Circle 2 is all about your people.",
    feelQuestion: "things that you want to experience more of in your relationships.",
    meditationCopy: "While listening to the guided meditation below, reflect on your goals in your personal and professional relationships, and how you want them to feel.",
    reflectionSubject: "A circle of people",
    categories: [
      { label: "family", options: ["love", "trust", "being truly seen", "affection", "quality time", "feeling valued", "forgiveness", "safety", "warmth", "healthy boundaries"] },
      { label: "friends and community", options: ["belonging", "laughter", "playfulness", "shared adventure", "new friendships", "celebration", "honesty", "support", "shared rituals", "acceptance"] },
      { label: "professional network", options: ["mutual respect", "collaboration", "mentorship", "recognition", "inspiration", "ease", "deep conversation", "growth", "appreciation"] },
    ],
    goalSuggestions: [
      "Call the people I love more often",
      "Plan one shared adventure a month",
      "Be fully present at dinner",
      "Repair an old friendship",
      "Host more gatherings",
      "Ask for help when I need it",
      "Celebrate my people out loud",
      "Set kinder boundaries",
    ],
    goalCategories: [
      { label: "family", options: ["Call the people I love more often", "Be fully present at dinner", "Host more family gatherings"] },
      { label: "friends and community", options: ["Plan one shared adventure a month", "Repair an old friendship", "Celebrate my people out loud"] },
      { label: "professional network", options: ["Ask for help when I need it", "Set kinder boundaries", "Find a mentor—or become one"] },
    ],
    completionLine: "Circle 2 is where love becomes something you feel every day.",
  },
  collective: {
    headline: "Circle 3 is all about the world you want to live in and the impact you want to have on humanity.",
    feelQuestion: "things that you want people in the world to experience more of.",
    meditationCopy: "While listening to the guided meditation below, reflect on the impact you want to have on the world, and how it will feel to have the impact you dream of.",
    reflectionSubject: "A community",
    categories: [
      { label: "connection", options: ["belonging", "collaboration", "shared purpose", "solidarity", "trust", "diverse perspectives", "new connections", "mutual respect"] },
      { label: "energy", options: ["momentum", "inspiration", "recognition", "creative exchange", "enthusiasm", "possibility", "shared learning", "celebration"] },
      { label: "offering", options: ["contribution", "generosity", "being of use", "service", "mentorship", "positive change", "leadership", "reciprocity"] },
    ],
    goalSuggestions: [
      "Find my people and show up for them",
      "Start the thing my community needs",
      "Collaborate instead of competing",
      "Mentor someone coming up behind me",
      "Give more than I take",
      "Speak up where it matters",
      "Build something that outlasts me",
      "Make gathering a habit",
    ],
    goalCategories: [
      { label: "connection", options: ["Find my people and show up for them", "Make gathering a habit", "Collaborate instead of competing"] },
      { label: "contribution", options: ["Give more than I take", "Speak up where it matters", "Mentor someone coming up behind me"] },
      { label: "creation", options: ["Start the thing my community needs", "Build something that outlasts me"] },
    ],
    completionLine: "Circle 3 is where your people become your momentum.",
  },
  afterglow: {
    headline: "Circle 4 is all about how you want the world to be after you're gone.",
    feelQuestion: "things that you want the world to hold more of after you're gone.",
    meditationCopy: "While listening to the guided meditation below, reflect on the legacy you leave behind, and how the idea of leaving a meaningful legacy makes you feel.",
    reflectionSubject: "A legacy",
    categories: [
      { label: "meaning", options: ["purpose", "fulfillment", "peace", "gratitude", "completion", "pride", "significance", "contentment"] },
      { label: "reach", options: ["influence", "inspiration", "being remembered", "lasting change", "uplifting others", "shared wisdom", "a better world", "connection"] },
      { label: "truth", options: ["authenticity", "courage", "freedom", "integrity", "generosity", "creative expression", "compassion", "love"] },
    ],
    goalSuggestions: [
      "Finish the work only I can do",
      "Share what I've learned openly",
      "Leave every room better than I found it",
      "Write it down so it outlives me",
      "Choose meaning over applause",
      "Pass on what was given to me",
      "Make peace with the unfinished",
      "Let my work speak for me",
    ],
    goalCategories: [
      { label: "the work", options: ["Finish the work only I can do", "Choose meaning over applause", "Let my work speak for me"] },
      { label: "wisdom", options: ["Share what I've learned openly", "Write it down so it outlives me", "Pass on what was given to me"] },
      { label: "peace", options: ["Leave every room better than I found it", "Make peace with the unfinished"] },
    ],
    completionLine: "Circle 4 is where your light keeps moving after you leave the room.",
  },
  kumara: {
    headline: "Circle 5 is for Kumara.",
    intro: "Kumara represents what can't be labeled, defined or put in a box.",
    feelQuestion: "things you want to experience in your relationship to your own Kumara.",
    meditationCopy: "While listening to the guided meditation below, reflect on your relationship with whatever you believe in and how you want to feel in this relationship.",
    reflectionSubject: "A connection to everything",
    categories: [
      { label: "wonder", options: ["awe", "mystery", "magic", "beauty", "discovery", "synchronicity", "curiosity", "enchantment"] },
      { label: "oneness", options: ["stillness", "surrender", "belonging to it all", "connection", "trust", "harmony", "presence", "reverence"] },
      { label: "expansion", options: ["possibility", "transcendence", "limitlessness", "openness", "intuition", "spaciousness", "hope", "inner freedom"] },
    ],
    goalSuggestions: [
      "Meditate every morning",
      "Spend more time under the night sky",
      "Trust the timing of my life",
      "Follow wonder instead of worry",
      "Listen to my intuition first",
      "Surrender what I can't control",
      "Feel part of something vast",
      "Visit Kumara more often",
    ],
    goalCategories: [
      { label: "practice", options: ["Meditate every morning", "Spend more time under the night sky", "Visit Kumara more often"] },
      { label: "trust", options: ["Trust the timing of my life", "Surrender what I can't control", "Listen to my intuition first"] },
      { label: "wonder", options: ["Follow wonder instead of worry", "Feel part of something vast"] },
    ],
    completionLine: "Circle 5 is where you remember you were never separate.",
  },
};

export const RIVER_EXPLAINER =
  "The River will carry you to all your goals if you let it.";
