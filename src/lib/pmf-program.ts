export const PMF_PROGRAM = {
  title: 'Purpose, Movement, Fire',
  tentative: true,
  calls: { hour: 10, minute: 0, frequency: 'daily', sameMaterialWithinWeek: true, multipleDaysAllowed: true },
  elite: { places: 5, conversationUrl: 'https://form.jotform.com/252987984518075' },
  weeks: [
    { step: 1, date: '2026-11-16', title: 'Clarify your purpose.', energy: 'Before you find your market, find your reason. Get clear on what you want to create, why it matters, and the kind of success you actually want to live with.', mechanics: ['Define the problem you want to solve—and why it matters to someone else.', 'Explore your ideal customer: their world, unmet needs, and what they are trying to change.', 'Draft a purpose-led value proposition: a useful promise, not just a clever pitch.'] },
    { step: 2, date: '2026-11-23', title: 'Notice how you’re moving.', energy: 'Take a curious look at your habits, assumptions, and momentum. What is carrying you forward? What is keeping you busy without bringing you closer?', mechanics: ['Map your current customer journey, from first encounter to lasting value.', 'Separate evidence from assumptions about your audience, offer, and channels.', 'Spot friction and choose the questions worth testing before you do more.'] },
    { step: 3, date: '2026-11-30', title: 'Find your fire.', energy: 'Reconnect with the work that gives you energy instead of only taking it. Find the spark that makes showing up feel natural—and gives other people something real to respond to.', mechanics: ['Clarify what makes your offer meaningfully different.', 'Explore the role your brand plays in your customer’s life: practical, emotional, and social.', 'Shape a message that connects your genuine enthusiasm with a real customer need.'] },
    { step: 4, date: '2026-12-07', title: 'Move in a new way.', energy: 'You don’t need a more elaborate version of the same plan. Try a different approach. Make something small, put it into the world, and let what happens teach you.', mechanics: ['Build a simple prototype of your offer, experience, or message.', 'Design small experiments and customer conversations that test your biggest assumptions.', 'Use feedback to refine your offer, not just defend the first idea.'] },
    { step: 5, date: '2026-12-14', title: 'Be yourself.', energy: 'Remember what it feels like to stop performing and start connecting. Meet the people who resonate with what only you can bring—and build a way forward that still feels like you.', mechanics: ['Look for signals of fit: people choosing, using, returning, and recommending.', 'Refine your positioning around the people who respond most deeply.', 'Choose a sustainable next step, with measures that tell you whether value is really landing.'] },
  ],
} as const;
export const MEMBERSHIP_SUBSCRIBE_URL = 'https://midlifemystic.substack.com/subscribe';
export function pmfWeekDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}