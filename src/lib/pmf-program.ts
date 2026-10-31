export const PMF_PROGRAM = {
  title: 'Purpose, Motion, Fire',
  membershipMonthlyPrice: 1000,
  workshopsPerModule: 5,
  tentative: true,
  calls: { hour: 10, minute: 0, timeZone: 'America/Los_Angeles', flexibleTimes: true, frequency: 'daily', sameMaterialWithinWeek: true, multipleDaysAllowed: true },
  elite: { places: 5, conversationUrl: 'https://form.jotform.com/252987984518075' },
  weeks: [
    { step: 1, date: '2026-11-09', endDate: '2026-11-14', title: 'Creativity', price: 500, energy: 'Entrepreneurship is about world-building. In this first module, you’ll clarify your most audacious vision for the future you’re playing a role in building.', skills: ['Branding', 'Marketing'] },
    { step: 2, date: '2026-11-16', endDate: '2026-11-21', title: 'Communication', price: 500, energy: 'By the end of Week Two, you’ll see not one, but many, paths to the impact you want to have.', skills: ['Creativity', 'Product development'] },
    { step: 3, date: '2026-11-23', endDate: '2026-11-28', title: 'Empathy', price: 500, energy: 'This week is experiential. Through group breathwork sessions—facilitated by a trauma-informed, certified breathwork facilitator—you’ll feel into the deeper essence of the transformation you are here to bring to the world.', skills: ['Customer research', 'UX design'] },
    { step: 4, date: '2026-11-30', endDate: '2026-12-05', title: 'Operations', price: 500, energy: 'Just like a mansion needs a robust foundation, a business with a big impact needs an architecture that supports its growth. By the end of this module, you’ll feel confident in your business’s ability to support the most ambitious future you can imagine. With guest speakers.', skills: ['Planning', 'Prioritization'] },
    { step: 5, date: '2026-12-07', endDate: '2026-12-12', title: 'Confidence', price: 500, energy: 'You’ll leave the final module with more pep in your step and a swagger you thought you’d lost long ago. This week includes hypnotherapy with a clinical board-certified hypnotherapist and take-home tracks to support the ongoing rewiring of your identity as you step into the most successful and abundant phase of your life.', skills: ['Joy', 'Assertiveness'] },
  ],
} as const;
export const MEMBERSHIP_SUBSCRIBE_URL = 'https://midlifemystic.substack.com/subscribe';
export const PMF_SKILL_DETAILS: Record<string, { blurb: string; why: string }> = {
  Branding: { blurb: 'The skill of making your work unmistakably yours.', why: 'A clear brand lets the right people recognize you instantly and remember you. When your identity is distinct, every message travels further.' },
  Marketing: { blurb: 'The skill of reaching the people you’re here to serve.', why: 'Marketing is how your work finds its audience. Learning it means your best work stops being a secret.' },
  Creativity: { blurb: 'The skill of generating original ideas on demand.', why: 'Creativity keeps your offering alive. It turns constraints into material and keeps you ahead of imitation.' },
  'Product development': { blurb: 'The skill of shaping ideas into offerings people love.', why: 'A powerful offering is built, not wished for. This is how a vision becomes something people can actually buy.' },
  'Customer research': { blurb: 'The skill of truly hearing your audience.', why: 'When you understand what people actually need, you stop guessing. Every decision gets sharper.' },
  'UX design': { blurb: 'The skill of designing experiences that feel effortless.', why: 'Great experiences earn trust. When every interaction feels considered, people stay—and bring others.' },
  Planning: { blurb: 'The skill of giving your ambition a structure.', why: 'A plan turns a big dream into a sequence of doable moves. It’s how momentum survives a busy week.' },
  Prioritization: { blurb: 'The skill of choosing what matters most.', why: 'Energy is finite. Prioritization puts it where the leverage is, so effort compounds instead of scattering.' },
  Joy: { blurb: 'The skill of enjoying the work itself.', why: 'Joy is fuel. Work built around what lights you up is the work that lasts—and the work people feel.' },
  Assertiveness: { blurb: 'The skill of asking for what your work deserves.', why: 'Pricing, boundaries, visibility—assertiveness turns quiet confidence into real-world results.' },
};
export function pmfModuleTotal(selected: readonly number[]) {
  return PMF_PROGRAM.weeks.reduce((total, module) => total + (selected.includes(module.step) ? module.price : 0), 0);
}
export function pmfWeekDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}
export function pmfWeekRange(start: string, end: string) {
  const a = new Date(`${start}T12:00:00Z`);
  const b = new Date(`${end}T12:00:00Z`);
  const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
  if (a.getUTCMonth() === b.getUTCMonth()) return `${month.format(a)} ${a.getUTCDate()}–${b.getUTCDate()}`;
  return `${pmfWeekDate(start)}–${pmfWeekDate(end)}`;
}