export const practiceAreas = [
  { id: "personal", label: "My personal life", feedback: "Bring design thinking to a change that matters to you. Get clear on what you want, explore what’s in the way, and discover a next step that feels right.", title: "What would make you feel truly excited about your life?", guidance: "Start with something personal: a decision, a dream, or a situation you’re ready to approach differently. We’ll use design thinking to clarify what you want and explore a path that feels right to you.", prompt: "What personal goal or challenge would you like to explore?", placeholder: "Picture your life a year from now, everything going right…" },
  { id: "business", label: "A business goal", feedback: "Bring design thinking to your business. Clarify what success looks like, question what’s holding you back, and explore creative, intuitive ways forward.", title: "What’s the most inspiring outcome you can imagine for your business?", guidance: "A new idea, a growing business, or a problem that needs a fresh perspective. We’ll use design thinking to get clear on the outcome you want and explore creative ways to move toward it.", prompt: "What business goal or problem would you like to work on?", placeholder: "Dream big. In my business, I’d love to…" },
  { id: "relationship", label: "A relationship", feedback: "Bring design thinking to a relationship. Get clear on the connection you want, make room for another perspective, and explore a thoughtful next step within your control.", title: "What would your dream version of this relationship feel like?", guidance: "Think of a connection you’d like to nurture or a challenge you’re navigating with someone. Design thinking starts with understanding—not fixing another person. Let’s explore what you want and what’s within your influence.", prompt: "What relationship goal or challenge would you like to explore?", placeholder: "I’d love for us to…" },
  { id: "career", label: "My work & career", feedback: "Bring design thinking to your working life. Clarify what fulfilling work means to you, explore new possibilities, and find a next step that fits your strengths and instincts.", title: "What would your dream work day look like?", guidance: "A career change, a creative ambition, or a challenge at work. We’ll use design thinking to clarify what matters to you and explore possibilities before choosing your next step.", prompt: "What work or career goal would you like to explore?", placeholder: "If anything were possible, I’d be…" },
  { id: "wellbeing", label: "My wellbeing", feedback: "Bring design thinking to your everyday wellbeing. Clarify how you want to feel, notice what gets in the way, and explore small changes that feel supportive and sustainable.", title: "How would you love to feel every day?", guidance: "More balance, more energy, or more room for what nourishes you. We’ll use design thinking to explore the daily experience you want and small, supportive ways to move toward it.", prompt: "What wellbeing goal or everyday challenge would you like to explore?", placeholder: "I’d love to wake up feeling…" },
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