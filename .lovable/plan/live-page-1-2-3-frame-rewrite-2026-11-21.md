# Live page: "1, 2, 3" frame rewrite

## Proposed copy

**Kicker (unchanged):** Free call · Fri, Nov 20, 10:30am PST (or whatever the next call date is)

**Intro:**
The biggest barrier to having the impact you want isn't more hard work. It's having your marketing be an authentic expression of what you bring to the world.

On our call, you'll come away with 3 things:

**01 Clarity**
What an authentic marketing approach could look like for you.

**02 Direction**
Inspiration for new ways to express and share your work.

**03 Transformation**
A deeper understanding of how to convey the core transformation behind your work.

**Removed:** "On a 1-hour call, I'll teach you an intuitive path through all 3."

## Layout
- The intro is two separate lines with a break before "On our call...".
- The sign-up bar and its wording stay the same.
- Add the short subtext back under each numbered heading, in a smaller, quieter style.
- Keep the dividers only between 1–2 and 2–3.
- Re-space the frame so the bar never covers any text when it slides up at the end, on phone and desktop.

## Technical details
- `src/routes/live.tsx`: replace the intro, the agenda items (heading + `<p>` subtext), and remove `.ls-call-outro`.
- `src/live.css`: subtext style for agenda items; adjust mobile spacing; check clearance with the dock at 402×725, 375×667, 1280×1800.
