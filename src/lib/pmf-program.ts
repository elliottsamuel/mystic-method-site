export const PMF_PROGRAM = {
  title: 'Purpose, Motion, Fire',
  tentative: true,
  calls: { hour: 10, minute: 0, timeZone: 'America/Los_Angeles', flexibleTimes: true, frequency: 'daily', sameMaterialWithinWeek: true, multipleDaysAllowed: true },
  elite: { places: 5, conversationUrl: 'https://form.jotform.com/252987984518075' },
  weeks: [
    { step: 1, date: '2026-11-16', title: 'Clarify your destination.', energy: 'Learn the tools the best companies use to reach their audience and powerfully communicate what they offer.', skills: ['Branding', 'Marketing'] },
    { step: 2, date: '2026-11-23', title: 'Visualize the path.', energy: 'Learn how to create a powerful offering—tools for developing the offering your audience will value most.', skills: ['Creativity', 'Product development'] },
    { step: 3, date: '2026-11-30', title: 'Feel the transformation.', energy: 'Learn how to iterate on your offering—what customer feedback to listen to, and how to use it to improve the experience you provide.', skills: ['Customer research', 'UX design'] },
    { step: 4, date: '2026-12-07', title: 'Follow your strategy.', energy: 'Identify the highest-leverage actions for connecting with your audience and having an impact.', skills: ['Planning', 'Prioritization'] },
    { step: 5, date: '2026-12-14', title: 'Be yourself.', energy: 'Discover how natural your next level of success can feel when you’re aligned with the people you’re here to serve.', skills: ['Joy'] },
  ],
} as const;
export const MEMBERSHIP_SUBSCRIBE_URL = 'https://midlifemystic.substack.com/subscribe';
export function pmfWeekDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}