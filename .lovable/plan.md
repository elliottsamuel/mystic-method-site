# /live: reach a larger audience with your gifts

The design, motion, footer bar and signup stay the same. Only the words and the quote change. The current page is saved as V2 in Version history.

## Copy, sheet by sheet

**1. Opening**
- Headline: "Do you want to reach *more people* with your gifts?"
- Answer: "So many people need what you have to offer."
- Follow-up: "Only *one thing* is standing in the way."

**2. Quote (replaces Steve Jobs, same sketch style)**
- "We delight in the beauty of the butterfly, but rarely admit the changes it has gone through to achieve that beauty." (Maya Angelou)
- Option: "Everything is energy and that's all there is to it." (often credited to Albert Einstein, but it can't be traced to him)
- Option: "If you want to find the secrets of the universe, think in terms of energy, frequency and vibration." (often credited to Nikola Tesla, also unverified)

**3. The trap**
- "It's not that you're not good enough."
- Strong line: "If you're here, you're probably *one of the best* at what you do."

**4. The real issue**
- Kicker: "So what is it?"
- Title: "The thing you need to learn is *marketing.*"
- Body: "That's what keeps the impact you want to have out of reach."

**5. A new way to see it (the drifting cards)**
- Cards: Funnels. Algorithms. Hooks. Hustle. Ad spend. Posting schedules.
- Body: "That's how marketing is usually taught."
- Title: "But everything is *energy.* Including marketing."

**6. Hi, I'm Mystic**
- "For 25 years, I made ad campaigns that went around the world and designed products used by millions. Along the way, I learned that the best marketing doesn't feel like marketing. It feels like *you.* I've taught my approach at Stanford University."
- Strong line: "Now I want to teach it to you."

**7. The call**
- Kicker: "Free live call · Mon, Nov 9, 10am PST"
- Title: "Learn to market yourself *from the inside out.*"
- 01 Bring what you offer. Your work, your service, your gift.
- 02 Learn The Mystic Method. Marketing that's true to who you are and who you serve.
- 03 Reach the right people. Leave with a clear, aligned next step.
- Closing: "Ever thought about creating your own app? Today, it's easier than ever." (link stays)

**Footer bar:** "Learn more" stays. Search and share title: "Reach more people with your gifts."

## Technical details
- Replace the copy in all seven sheets of `src/routes/live.tsx`. Keep the chapter ids so tracking stays continuous.
- In `src/lib/live-story.ts`, swap the quote and the element card constants, and update the tests.
- Generate a new sketch portrait for the chosen quote's author.
- Freeze the current page at `/live/v2` and add V3 to `/live/history`. Update the roadmap and the memory note.
