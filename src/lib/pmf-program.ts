export const PMF_PROGRAM = {
  title: 'Purpose, Motion, Fire',
  tentative: true,
  calls: { hour: 10, minute: 0, timeZone: 'America/Los_Angeles', flexibleTimes: true, frequency: 'daily', sameMaterialWithinWeek: true, multipleDaysAllowed: true },
  elite: { places: 5, conversationUrl: 'https://form.jotform.com/252987984518075' },
  weeks: [
    { step: 1, date: '2026-11-16', title: 'Clarify your destination.', energy: 'Define your ideal customer for your next stage of growth—and what you would most enjoy offering them.', skills: 'Branding and marketing.' },
    { step: 2, date: '2026-11-23', title: 'Visualize the path.', energy: 'Explore creative avenues for reaching your goals and developing what comes next.', skills: 'Design and product development.' },
    { step: 3, date: '2026-11-30', title: 'Feel the transformation.', energy: 'Identify the deeper transformation your work offers the people you serve.', skills: 'Customer research and user experience design.' },
    { step: 4, date: '2026-12-07', title: 'Follow your strategy.', energy: 'Find a path to greater impact that flows naturally—and focus on the moves that matter most.', skills: 'Planning and prioritization.' },
    { step: 5, date: '2026-12-14', title: 'Be yourself.', energy: 'Discover how natural your next level of success can feel when you’re aligned with the people you’re here to serve.', skills: null },
  ],
} as const;
export const MEMBERSHIP_SUBSCRIBE_URL = 'https://midlifemystic.substack.com/subscribe';
export function pmfWeekDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}