# /live: new direction for creative people

Same design, motion, sheet order, footer bar and signup. Only the words, the quote and the portrait change. The current page is saved as V2 in Version history.

## The hook
Speak straight to people with a creative project, promise a big result, and make it easy to say yes. Then name the barriers they already feel, back it up with credentials, and offer the fix for free.

## Sheet by sheet

**1. Opening (was "Do you like good design?")**
- Headline: "Working on a creative project?"
- Answer: "Before you take another step,"
- Follow-up: "do these *three things* first."

**2. Quote (was Steve Jobs)**
Same sketch portrait style, new artist. I'd lead with:
- Maya Angelou: "You can't use up creativity. The more you use, the more you have."

Other options:
- Pablo Picasso: "Inspiration exists, but it has to find you working."
- Chuck Close: "Inspiration is for amateurs. The rest of us just show up and get to work."

**3. The promise (was the Apple reframe)**
- "Talent isn't what holds most creative people back."
- Strong line: "Do these three things, and you'll make *the best work of your life.*"

**4. Proof (was "table stakes")**
- Kicker: "How I know"
- Title: "I've led creative work for *over 25 years.*"
- Body: "Global ad campaigns. Big design teams in tech. Design classes at Stanford University."

**5. The three barriers (was the floating design-element cards)**
The same drifting cards, now naming what gets in the way:
- Unclear destination. You don't know exactly what you're making, or why.
- The inner critic. Fear of judgment stops you before you start.
- No process. You wait for inspiration instead of following a path.

Then: "Every creative person runs into these. *There's a way through.*"

**6. Hi, I'm Mystic**
- "Over 25 years, I've watched these three barriers stop brilliant people. So I created a simple process for getting past them. I've used it at some of the world's biggest companies and taught it at Stanford University."
- Strong line: "Now I want to teach it to you."

**7. The call**
- Kicker: "Free live call · Mon, Nov 9, 10am PST" (date and time stay automatic)
- Title: "3 steps to *your best creative work.*"
- 01 Bring your project. Anything you're working on right now.
- 02 Clear the three barriers. Learn the process, step by step.
- 03 Create from inspiration. Get your creative juices flowing in the right direction.
- The app line stays: "Ever thought about creating your own app? Today, it's easier than ever."

**Footer bar:** stays "Learn more." Search and share titles become "Do your best creative work."

## Decision for you
The Mystic Method has five steps, but this page promises three. On the call, I'd present the three barriers as the doorway into the method. If you'd rather keep "5" visible, sheet 7 can say "3 barriers. 1 simple process."

## Technical details
- In `src/routes/live.tsx`, replace the copy in all seven sheets. Keep chapter ids so tracking stays the same over time.
- In `src/lib/live-story.ts`, replace `STEVE_JOBS_QUOTE` / `DESIGN_ELEMENTS` with `LIVE_QUOTE` and `CREATIVE_BARRIERS`, and update the tests.
- Generate a new pencil-sketch portrait of the chosen artist to replace `live-jobs-sketch.jpg`, sized the same way so it still fits above the footer.
- Freeze the current page at `/live/v2` and add a V3 entry to `/live/history`.
- Update the page title and description, the memory note and the roadmap.
