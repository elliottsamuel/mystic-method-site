export const PMF_PROGRAM = {
  title: 'Purpose, Motion, Fire',
  tentative: true,
  calls: { hour: 10, minute: 0, timeZone: 'America/Los_Angeles', flexibleTimes: true, frequency: 'daily', sameMaterialWithinWeek: true, multipleDaysAllowed: true },
  elite: { places: 5, conversationUrl: 'https://form.jotform.com/252987984518075' },
  weeks: [
    { step: 1, date: '2026-11-16', title: 'Clarify your destination.', price: 500, energy: 'Walk away knowing exactly who your work is for—and how to communicate its value the way the best companies do.', skills: ['Branding', 'Marketing'] },
    { step: 2, date: '2026-11-23', title: 'Visualize the path.', price: 500, energy: 'Leave with a powerful offering—developed with the creative tools the best companies use to build what their audience values most.', skills: ['Creativity', 'Product development'] },
    { step: 3, date: '2026-11-30', title: 'Feel the transformation.', price: 500, energy: 'Know how to iterate on what you offer—which customer feedback to trust, and how to turn it into a better experience.', skills: ['Customer research', 'UX design'] },
    { step: 4, date: '2026-12-07', title: 'Follow your strategy.', price: 500, energy: 'Identify the highest-leverage actions for reaching your audience—and leave with a plan you’ll actually follow.', skills: ['Planning', 'Prioritization'] },
    { step: 5, date: '2026-12-14', title: 'Be yourself.', price: 500, energy: 'Discover how natural your next level of success can feel when you’re aligned with the people you’re here to serve.', skills: ['Joy'] },
  ],
} as const;
export const MEMBERSHIP_SUBSCRIBE_URL = 'https://midlifemystic.substack.com/subscribe';
export function pmfWeekDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}