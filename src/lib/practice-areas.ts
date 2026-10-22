export const practiceAreas = [
  { id: "personal", label: "My personal life", feedback: "Bring design thinking to a change that matters to you. Get clear on what you want, explore what’s in the way, and discover a next step that feels right.", title: "If the sky were the limit, what’s a goal in your personal life you’d be excited to accomplish in the next month?", guidance: "Start with something personal: a decision, a dream, or a situation you’re ready to approach differently. We’ll use design thinking to clarify what you want and explore a path that feels right to you.", prompt: "What personal goal or challenge would you like to explore?", placeholder: "In the next month, I’d love to…" },
  { id: "business", label: "My business", feedback: "Bring design thinking to your business. Clarify what success looks like, question what’s holding you back, and explore creative, intuitive ways forward.", title: "If the sky were the limit, what’s a business goal you’d be excited to accomplish in the next month?", guidance: "A new idea, a growing business, or a problem that needs a fresh perspective. We’ll use design thinking to get clear on the outcome you want and explore creative ways to move toward it.", prompt: "What business goal or problem would you like to work on?", placeholder: "By this time next month, I’d love to…" },
  { id: "relationship", label: "My relationships", feedback: "Bring design thinking to a relationship. Get clear on the connection you want, make room for another perspective, and explore a thoughtful next step within your control.", title: "If the sky were the limit, what is a change you’d be excited to experience in a relationship over the next month?", guidance: "Think of a connection you’d like to nurture or a challenge you’re navigating with someone. Design thinking starts with understanding—not fixing another person. Let’s explore what you want and what’s within your influence.", prompt: "What relationship goal or challenge would you like to explore?", placeholder: "In the next few weeks, I’d love for us to…" },
  { id: "career", label: "My career", feedback: "Bring design thinking to your working life. Clarify what fulfilling work means to you, explore new possibilities, and find a next step that fits your strengths and instincts.", title: "If the sky were the limit, what’s a work goal you’d be excited to accomplish in the next month?", guidance: "A career change, a creative ambition, or a challenge at work. We’ll use design thinking to clarify what matters to you and explore possibilities before choosing your next step.", prompt: "What work or career goal would you like to explore?", placeholder: "In the next month at work, I’d love to…" },
  { id: "spirituality", label: "My spirituality", feedback: "Bring design thinking to your spiritual life. Clarify the connection you want to experience and explore an intuitive path that feels true to you.", title: "If the sky were the limit, where would you like to be a month from now in regards to your spirituality?", guidance: "Explore what connection, meaning, or a spiritual practice could look like for you.", prompt: "Your spirituality a month from now", placeholder: "A month from now, I’d love to…" },
] as const;

export type PracticeArea = (typeof practiceAreas)[number]["id"];
export function getPracticeArea(value: unknown) {
  return practiceAreas.find(area => area.id === value);
}
export function canStartPractice(value: unknown) {
  return getPracticeArea(value) !== undefined;
}
export function practiceStorageKey(value: unknown) {
  const area = getPracticeArea(value);
  return area ? `mystic-practice-step-one-${area.id}` : "mystic-practice-step-one";
}
