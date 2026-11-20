# Join call button with timed Zoom link (today's 10:30am PST call)

## What visitors will see on the call prep page
- **Before 10:20am PST:** the button under the call time says **Join call**. Tapping it opens the earlier pop-up asking people to check back closer to the call time for the Zoom link (restored from the previous version).
- **From 10:20am PST (10 minutes before):** the same **Join call** button opens your new Zoom link in a new window.
- **From 11:30am PST (1 hour after the start):** the call info switches to "The next call will be announced shortly." and the button goes back to **Learn More**, opening the /live page, like it does now.

## Technical details
- `src/lib/call-schedule.ts`: set the Nov 20 link to the supplied URL and add a `linkOpensAt` (2026-11-20T18:20:00Z); expose a helper that returns the link only once that time has passed. Expiry stays 19:30Z.
- `src/routes/callprep.tsx`: restore the `JoinButton` + check-back dialog; when a call is scheduled show Join call, when pending show the current Learn More link. Re-check on the existing timer so an open page flips live at 10:20 without refreshing.
- Tests for: link hidden at 10:19, shown at 10:20, pending after 11:30.
