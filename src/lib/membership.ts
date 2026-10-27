export type ProgramId = "midlife" | "internet-business" | "childhood-trauma" | "energy-architecture" | "follow-your-bliss";

export const programs: { id: ProgramId; title: string; body: string[]; quote?: { text: string; by: string } }[] = [
  { id: "midlife", title: "How to find yourself again in midlife", body: [
    "We can lose ourselves through the journey of career and parenthood, losing touch with essential parts of ourselves we knew when we were younger and discarded as childish. In midlife we start to realize that without those parts, we lack fulfillment and purpose.",
    "It’s easy to feel like this is just how life is now, but that’s a disempowering, uninspired view of life. According to writers like Carl Jung and James Hollis, midlife is a homecoming: a time to return home to ourselves and heal the parts that drove us through our earlier challenges.",
  ] },
  { id: "internet-business", title: "How to build an internet-based business in 2026", body: [
    "I had an internet business in my 30s, about 20 years ago, and a lot has changed since then.",
    "We’ll talk about how to leverage AI to support you, including autonomous AI and AI agents, which tools to use, and how to use AI to improve the design of your business.",
  ] },
  { id: "childhood-trauma", title: "How to heal your childhood trauma", body: [
    "This should more accurately be called how I healed my childhood trauma, because the path is unique to each of us.",
    "But you can learn how other people have done it and realize it’s possible for you too.",
  ] },
  { id: "energy-architecture", title: "How to architect the way energy moves through your business", body: [
    "What leads you to your goals isn’t hard work or the right set of actions. It’s the way you approach your work. As a design leader, I helped creative people succeed by helping them clarify the energy with which they approached their work.",
    "If you’re not thinking about your work in terms of moving, leveraging and using energy, you’re wasting your most valuable resource. The right strategy defines the architecture of how energy moves through your business.",
  ] },
  { id: "follow-your-bliss", title: "How to follow your bliss", body: [
    "We’ll look at what stands in the way of following our bliss, and at examples of some of the most impactful people in the world. Joseph Campbell, who coined the phrase “follow your bliss,” described it this way: when you follow your bliss, you find yourself on a path that was waiting for you, and doors open where you didn’t know there were doors.",
    "If you want the biggest impact, you need to learn where your bliss lives, because that’s how you tap into flow. A lot of the tech industry is trying to optimize itself into a flow state, but flow can’t be engineered. It arises naturally when you’re doing what you’re most meant to be doing.",
  ], quote: { text: "Don’t ask what the world needs. Ask what makes you come alive, and go do it. Because what the world needs is people who have come alive.", by: "Howard Thurman" } },
];

export const avatars = ["🔥", "🌙", "☀️", "⭐", "🌊", "🌿", "🦋", "🦉", "🐺", "🌈", "🍄", "🪐"] as const;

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

/** Counts are hidden until the visitor has voted (saved or still pending). */
export function canSeeCounts(voted: ProgramId[], pending: ProgramId | null) {
  return voted.length > 0 || pending !== null;
}

/** A pending vote is shown in the tally locally so the visitor sees their own vote counted. */
export function tallyWithPending(counts: Partial<Record<ProgramId, number>>, pending: ProgramId | null) {
  const out = { ...counts };
  if (pending) out[pending] = (out[pending] ?? 0) + 1;
  return out;
}

export interface NoteDraft { note: string; isPublic: boolean; anonymous: boolean; name: string; avatar: string | null }
export const emptyDraft: NoteDraft = { note: "", isPublic: true, anonymous: true, name: "", avatar: null };
