export const DAA_PROGRAM = {
  groupPlaces: 50,
  elitePlaces: 5,
  weeks: 5,
  workshopDaysPerWeek: 5,
  weeksOfLearning: [
    { number: 1, title: 'Clarify Your Destination', question: 'What should your app change?', body: 'Before we talk features, we’ll get clear on the meaningful problem your app will solve—for your audience and for your business. Who is it for? What do they need? What do you want it to accomplish?', outcome: 'A clear purpose, business goals and customer personas.' },
    { number: 2, title: 'Visualize the Path', question: 'Let’s turn that idea into a journey.', body: 'Explore the best AI app-building tools and learn the essentials of UX design. Map a user flow, storyboard your ideas and shape the experience before you build. You’ll learn practical UX skills from someone who’s led design at the highest levels of tech.', outcome: 'A journey map and a clear plan for your first version.' },
    { number: 3, title: 'Feel the Transformation', question: 'Okay. But do people actually want it?', body: 'Find out with real people, not guesswork. I’ll teach you my approach to user research, and we’ll test an MVP of your app with your intended audience. See what resonates, what confuses and what makes someone say, “I need this.”', outcome: 'Real user feedback and a stronger direction for your app.' },
    { number: 4, title: 'Follow Your Strategy', question: 'This is the week it becomes real.', body: 'Build your app with AI. Turn your tested concept into working screens, connect the features that matter and refine the details. Bring your sticking points to the workshops—we’ll work through them together.', outcome: 'A working app, ready to put into people’s hands.' },
    { number: 5, title: 'Be Yourself', question: 'You made it. Now let’s get it out there.', body: 'Learn how to invite your first users, gather your first reviews and make a promotion plan that feels like you. Give your audience a taste of your gifts—and a reason to come back for more.', outcome: 'A completed app, first-user reviews and a plan to share it.' },
  ],
} as const;

export const DAA_GLOSSARY = {
  'customer personas': { title: 'Customer personas', body: 'A useful portrait of the people you’re designing for: their goals, frustrations and what matters to them. Think “a busy practitioner who needs a simpler way to support clients,” not just an age bracket. Your personas keep real people at the center of your decisions.' },
  'UX design': { title: 'UX design', body: 'UX means user experience. It’s the work of making an app useful, understandable and enjoyable—not just beautiful. What does someone want to do, and how easily can they do it? That’s the question a UX designer keeps asking.' },
  'journey map': { title: 'Journey map', body: 'A picture of the path someone takes through your app, from “What is this?” to “That helped me.” It connects the steps they take with what they need and how they feel, so you can spot missing pieces before you build.' },
  'user research': { title: 'User research', body: 'Learning from the people who might use your app, instead of assuming you know what they need. A few thoughtful conversations and simple tests can reveal more than weeks of debating features. Listen, observe, then use what you learn.' },
  MVP: { title: 'MVP · Minimum viable product', body: 'The smallest useful version of your idea that lets you learn from real users. Not every feature. Not the finished masterpiece. Just enough of the core experience to test whether you’re solving a problem people care about.' },
} as const;

export function daaOpeningProgress(scroll: number, travel: number) {
  if (travel <= 0) return 0;
  return Math.max(0, Math.min(1, scroll / travel));
}