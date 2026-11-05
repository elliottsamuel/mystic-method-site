export const DAA_PROGRAM = {
  startDate: '2026-11-16',
  groupPlaces: 50,
  elitePlaces: 5,
  weeks: 5,
  workshopDaysPerWeek: 5,
  weeksOfLearning: [
    { number: 1, title: 'Clarify Your Destination', question: 'What should your app do?', body: 'Before we talk features, we’ll get clear on the meaningful problem your app will solve—for your audience and for your business. Who is it for? What do they need? What do you want it to accomplish, and how do you want it to help them?', outcome: 'A clear purpose, business goals and a customer persona.' },
    { number: 2, title: 'Visualize the Path', question: 'Let’s turn your idea into an experience.', body: 'Learn the essentials of UX design, map a user flow, and build your first MVP. You’ll learn practical UX skills from someone who’s led design at the highest levels of tech.', outcome: 'A journey map and your first MVP, ready to test.' },
    { number: 3, title: 'Feel the Transformation', question: 'Okay. But do people actually want it?', body: 'Find out with real people, not guesswork. I’ll teach you my approach to user testing, then we’ll test your MVP with real users. See what resonates, what confuses and what makes someone say, “I need this.”', outcome: 'Real user feedback and a validated direction for your app.' },
    { number: 4, title: 'Follow Your Strategy', question: 'This is the week it becomes real.', body: 'Design your app yourself using a tool like Figma, or vibe code it with AI. Turn your tested concept into working screens, connect the features that matter and refine the details. We’ll hold sessions on both approaches: working with Figma and building with an AI tool. Bring your sticking points to the workshops—we’ll work through them together.', outcome: 'A working app, ready to ship.' },
    { number: 5, title: 'Be Yourself', question: 'You made it. Now let’s get it out there.', body: 'Learn how to invite your first users, gather your first reviews and make a promotion plan that feels authentic to you. You’ll also receive a process for updating your app yourself after the program ends.', outcome: 'A completed app, first-user reviews and a plan to share it.' },
  ],
} as const;

export const DAA_GLOSSARY = {
  'customer persona': { title: 'A customer persona', body: 'A useful portrait of the people you’re designing for: their goals, frustrations and what matters to them. Think “a busy practitioner who needs a simpler way to support clients,” not just an age bracket. Your persona keeps real people at the center of your decisions.' },
  'UX design': { title: 'UX design', body: 'UX is short for user experience. It’s the work of making an app useful, understandable and enjoyable—not just beautiful. What does someone want to do, and how easily can they do it? That’s the question a UX designer keeps asking.' },
  'journey map': { title: 'Journey map', body: 'A picture of the path someone takes through your app, from “What is this?” to “That helped me.” It connects the steps they take with what they need and how they feel, so you can spot missing pieces before you build.' },
  'user flow': { title: 'User flow', body: 'The steps someone takes to accomplish something in your app—from opening it to getting what they came for. Mapping that path helps you decide which screens you need, how they connect and where the experience could be simpler.' },
  users: { title: 'Users', body: 'The people who use your app. I don’t like this word either. If you’ve got a better suggestion, I’m all ears.' },
  Figma: { title: 'Figma', body: 'Figma has been an industry-standard design tool for people creating apps and websites for many years. It lets you design screens and connect them into an interactive prototype before building the finished app. We’ll hold sessions on using it to shape and test your ideas.' },
  'user testing': { title: 'User testing', body: 'Watch real people try your MVP and listen to their feedback. You’ll learn what makes sense, what gets in the way and whether the core experience helps them. Those observations guide what to improve before you build the final version.' },
  validated: { title: 'A validated direction', body: 'UX designers validate ideas by testing them with real users before building the final version. Their feedback provides evidence for what works and reveals what needs to change. A validated direction means your next design decisions are informed by that evidence—not just assumptions.' },
  features: { title: 'Features', body: 'The things your app lets people do: book a session, track a goal, make a payment or save their work. The best features support the problem you’re solving. You’ll use feedback from your MVP to choose what matters most.' },
  AI: { title: 'AI app-building platforms', body: 'These platforms turn your descriptions into working software. You can type or speak what you want, review the result and ask for changes. You’ll learn to guide a platform built for creating apps, and test what it produces.' },
  'vibe code': { title: 'Vibe coding', body: 'Build an app by having a conversation with AI designed for creating software. Describe what you want by typing or speaking, try what it builds and explain what to change. That’s the technique you’ll learn here—without writing code yourself.' },
  ship: { title: 'Ship your creation', body: 'Shipping means releasing your creation so real people can use it—a major milestone for every product team in the world. Your first release won’t be your best version. The sooner you ship, the sooner you learn from real use, improve your creation and move towards being one of the leading tools in your space.' },
  reviews: { title: 'User reviews', body: 'Honest app reviews help new users decide whether to trust your app. They show how it has helped real people and surface opportunities to improve. You’ll learn how to invite feedback from your first users without scripting or pressuring them for positive reviews.' },
  MVP: { title: 'MVP · Minimum viable product', body: 'The smallest useful version of your idea that lets you learn from real users. Not every feature. Not the finished masterpiece. Just enough of the core experience to test whether you’re solving a problem people care about.' },
} as const;

export function daaOpeningProgress(scroll: number, travel: number) {
  if (travel <= 0) return 0;
  return Math.max(0, Math.min(1, scroll / travel));
}