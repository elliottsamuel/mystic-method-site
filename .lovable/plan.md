# Call list wording and "You're in" screen cleanup

## 1. Final frame on the homepage
- Lead line: "On our call, I'll give you 3 tools for attracting **more** customers over the holidays:"
- Personality: "See how authentic creative expression can help grow your business." ("your" removed)

## 2. "Take 5. You're in." screen (shown after signing up)
- The headline becomes "Take 5." with the digit instead of the word.
- The call box label "Your next live call with Mystic" becomes "Put this call in your calendar:", with the call time underneath as now.
- Remove the line "The call details and your meditation link are on their way to your inbox." The "sending" and "couldn't be delivered" messages stay, so people still find out if the email fails.
- Remove the "Open the meditation page" link.
- Replace the "Design an App in 5 Weeks…" line with the one from the bottom of the homepage: "Market like a Mystic · First 5-week workshop begins 1/11/2027". "Market like a Mystic" links to marketlikeamystic.com in a new window.
- "Prepare for the call" and the meditation player stay as they are.

## Checks
- On a phone-sized screen, check the final frame and the "You're in" screen after a test signup.

## Technical notes
- In index.tsx, the success branch removes the `delivery === "sent"` string (render nothing when sent), the /relax Link and the /daa line. The new line reuses the program-link markup and tracking (`live_program_clicked`, action `program_2027_click`).
