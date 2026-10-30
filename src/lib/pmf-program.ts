export const PMF_PROGRAM = {
  title: 'Purpose, Motion, Fire',
  tentative: true,
  calls: { hour: 10, minute: 0, timeZone: 'America/Los_Angeles', flexibleTimes: true, frequency: 'daily', sameMaterialWithinWeek: true, multipleDaysAllowed: true },
  elite: { places: 5, conversationUrl: 'https://form.jotform.com/252987984518075' },
  weeks: [
    { step: 1, date: '2026-11-09', endDate: '2026-11-14', title: 'Clarify your destination.', price: 500, energy: 'At the end of this module, you’ll be crystal clear on the audience predispositioned to value you and your work the way it deserves to be valued.', skills: ['Branding', 'Marketing'] },
    { step: 2, date: '2026-11-16', endDate: '2026-11-21', title: 'Visualize the path.', price: 500, energy: 'By the end of this module, you’ll understand the five core principles of creating transformative experiences for your customers.', skills: ['Creativity', 'Product development'] },
    { step: 3, date: '2026-11-23', endDate: '2026-11-28', title: 'Feel the transformation.', price: 500, energy: 'By the end of this module, you’ll know how to iterate on your experiences to meet your audience’s needs in increasingly impactful ways.', skills: ['Customer research', 'UX design'] },
    { step: 4, date: '2026-11-30', endDate: '2026-12-05', title: 'Follow your strategy.', price: 500, energy: 'Here, you’ll learn how to prioritize your workload to foster greater engagement and more effective use of your time and energy.', skills: ['Planning', 'Prioritization'] },
    { step: 5, date: '2026-12-07', endDate: '2026-12-12', title: 'Be yourself.', price: 500, energy: 'Discover how natural your next level of success can feel when you’re aligned with the people you’re here to serve.', skills: ['Joy'] },
  ],
} as const;
export const MEMBERSHIP_SUBSCRIBE_URL = 'https://midlifemystic.substack.com/subscribe';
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