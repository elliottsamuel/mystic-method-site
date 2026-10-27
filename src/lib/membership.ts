export type ProgramId = "midlife" | "internet-business" | "childhood-trauma" | "energy-architecture" | "follow-your-bliss";

export const programs: { id: ProgramId; title: string; body: string[]; quote?: { text: string; by: string } }[] = [
  { id: "midlife", title: "How to find your way home to yourself in midlife", body: [
    "We can lose ourselves through the journey of career and parenthood, losing touch with essential parts of ourselves we knew when we were younger and discarded as childish. In midlife we start to realize that without those parts, we lack fulfillment and purpose.",
    "It’s easy to feel like this is just how life is now, but that’s a disempowering, uninspired view of life. According to writers like Carl Jung and James Hollis, midlife is a homecoming: a time to return home to ourselves and heal the parts that drove us through our earlier challenges.",
  ] },
  { id: "internet-business", title: "How to build a business in the new economy", body: [
    "Over 25 years as a designer, I’ve played a significant role in building a variety of businesses: my own consulting practice, a tech startup that was acquired for over a billion dollars, and some of the biggest companies in the world.",
    "Now I’m building my own company in an entirely new economy. We’ll talk about how to leverage AI to support you, including autonomous AI and AI agents, which tools to use, and how to use AI to improve the design of your business. And we’ll explore the strategies behind how the most successful companies in the world succeed.",
  ] },
  { id: "childhood-trauma", title: "How to heal", body: [
    "This should more accurately be called how I healed, because the path is unique to each of us. But you can learn how other people have done it and realize it’s possible for you too.",
    "Healing is an ongoing journey. Every time we step into the next level of what’s possible in our lives, or available to us, we might find that we have some more healing to do.",
  ] },
  { id: "energy-architecture", title: "How to master your energy", body: [
    "What leads you to your goals isn’t hard work or the right set of actions. It’s the way you approach your work. As a creative leader, I helped others succeed by helping them clarify the energy with which they approached their work.",
    "If you’re not thinking about your work in terms of moving, leveraging and using energy, you’re wasting your most valuable resource. The right strategy defines the architecture of how energy moves through your business and yourself.",
  ] },
  { id: "follow-your-bliss", title: "How to follow your bliss", body: [
    "We’ll look at what stands in the way of following our bliss, and at examples of some of the most impactful people in the world. Joseph Campbell, who coined the phrase “follow your bliss,” described it this way: when you follow your bliss, you find yourself on a path that was waiting for you, and doors open where you didn’t know there were doors.",
    "If you want the biggest impact, you need to learn where your bliss lives, because that’s how you tap into flow. A lot of the tech industry is trying to optimize itself into a flow state, but flow can’t be engineered. It arises naturally when you’re doing what you’re most meant to be doing.",
  ], quote: { text: "Don’t ask what the world needs. Ask what makes you come alive, and go do it. Because what the world needs is people who have come alive.", by: "Howard Thurman" } },
];

/** Fisher–Yates; random is injectable for tests. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const current = out[i];
    const replacement = out[j];
    if (current === undefined || replacement === undefined) continue;
    out[i] = replacement;
    out[j] = current;
  }
  return out;
}

export const avatars = ["🔥", "🌙", "☀️", "⭐", "🌊", "🌿", "🦋", "🦉", "🐺", "🌈", "🍄", "🪐"] as const;

export interface NoteDraft { note: string; isPublic: boolean; anonymous: boolean; name: string; avatar: string | null }
export const emptyDraft: NoteDraft = { note: "", isPublic: true, anonymous: true, name: "", avatar: null };

const VOTED_KEY = "mm-voted";
const PENDING_KEY = "mm-pending-votes";
const LEGACY_PENDING_KEY = "mm-pending-vote";
const EMAIL_KEY = "mm-email";

function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* optional */ }
}

/** Programs whose start date was requested and saved with an email. */
export function readVoted(): ProgramId[] {
  return read<ProgramId[]>(VOTED_KEY, []).filter((id): id is ProgramId => programs.some(p => p.id === id));
}
export function addVoted(id: ProgramId) {
  write(VOTED_KEY, [...new Set([...readVoted(), id])]);
}

/** Requests held locally because no email has been given yet. */
export function readPending(): ProgramId[] {
  const legacy = read<{ program?: ProgramId } | null>(LEGACY_PENDING_KEY, null);
  const list = read<ProgramId[]>(PENDING_KEY, []);
  const all = legacy?.program ? [legacy.program, ...list] : list;
  return [...new Set(all)].filter((id): id is ProgramId => programs.some(p => p.id === id));
}
export function addPending(id: ProgramId) {
  write(PENDING_KEY, [...new Set([...readPending(), id])]);
  write(LEGACY_PENDING_KEY, null);
}
export function removePending(id: ProgramId) {
  write(PENDING_KEY, readPending().filter(p => p !== id));
  write(LEGACY_PENDING_KEY, null);
}

/** The visitor's email, once given anywhere in the membership loop. */
export function readLoopEmail(): string {
  return read<string>(EMAIL_KEY, "");
}
export function saveLoopEmail(email: string) {
  write(EMAIL_KEY, email);
}
