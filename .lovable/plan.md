# Homepage update: Dec 4 holiday call and new Mystic Method frame

## 1. Next free call (everywhere)
- Fri, Dec 4, 2026 at 10:30 a.m. PST, shown on the homepage bar, call prep and welcome emails.
- No Zoom link yet: until you send one, Join call opens the "check back closer to the call" message. One hour after the call it goes back to "The next free call will be announced soon."

## 2. Replace the "Hi, I'm Mystic" frame
- Your photo is swapped for The Mystic Method logo used at the top of the page.
- Headline (large): **The Mystic Method**
- Subhead: **is a new type of marketing agency.**
- Body: "Instead of keeping an expensive staff and charging you industry rates to improve your marketing, we equip you with the tools to create great marketing yourself, based on an approach used by the world's biggest brands."
- Closing line: "The Mystic Method was founded by a [25-year ad industry veteran turned mystic]." The whole underlined phrase opens the bio.

## 3. Full-screen bio popup
- It holds everything from the current frame: photo, "Hi, I'm Mystic," "and I want to teach you marketing.", the bio, and "Now I want to teach it to you."
- A pink **Get Started** button closes the popup, opens the call signup bar at the bottom, and puts the cursor in the email box.
- A close button sits in the top corner.

## 4. Final frame (1-2-3)
- The call time sits at the top: "Fri, Dec 4, 10:30 a.m. PST".
- Lead line: "On our call, I'll give you 3 tools for attracting new customers over the holidays:"
  - 01 **Story**: Learn how to connect with your audience through the power of story.
  - 02 **Value**: Discover new ways to convey the value of what you offer.
  - 03 **Personality**: See how your authentic creative expression can help grow your business.
- "The Mystic Method" link to the five-step popup is removed from this line, because the new sentence doesn't name it. Say if you want it kept somewhere.

## Checks
- On a phone-sized screen, both frames, the bio popup and the Get Started → email box flow.
- The new frame and bio popup are added to the daily report's reading steps.

## Technical notes
- Add a Dec 4 entry to the call schedule (open 18:20Z, expire 19:30Z on 2026-12-04) and update tests.
- Bio dialog is a fixed full-screen dialog in index.tsx. Get Started sets the dock to expanded and focuses inputRef after the transition.
- Update the owner-digest chapter labels.
