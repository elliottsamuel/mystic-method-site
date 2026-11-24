# Route-specific rules

## Replays (`replays.tsx`)

- Keep recordings CDN-hosted with native playback; notes use insert-only storage and session-local personal readback, with emailed copies and consent-based owner sharing through fixed templates after saving. Capture playback time when writing begins; expose only opt-in student notes through the narrow replay_student_notes RPC, never emails or sessions, so timestamp seeking and public sharing preserve privacy.
- Render each replay from the shared recording catalog with replay-scoped storage, query keys, duration validation and email timestamp links; parameterize the public opt-in notes RPC so recordings never mix notes and legacy Clarify links remain valid.

## Social Content (`social-media.tsx`)

- Keep Social Content as a lightweight full-screen stained-glass environment made from six broad angular CSS panes with restrained shared texture; do not use rendered glass-piece images or floating inner panes.
- Use joyful 1980s cyan, magenta, coral, amber, lime, and violet for Social Content, with tactile translucent glass, visible overlap mixing, and paper-like choice controls.
- Reassemble the same six glass panes into a distinct palette when a focus choice changes; on close, pull each pane rapidly through its nearest side edge with no crossing or full-field overlay.
- Keep the Social Content glass field stationary across its two-screen journey; move and crossfade only the foreground copy, without a connector line.
- Build Social Content's first step as a progressive persona journey over the stationary glass field: manually page through three opening copy frames, then reveal age, inclusive gender, name, work, avatar, and voice-capable description with full-screen contextual guidance for each selected attribute.

## Live (`index.tsx`, served at `/`; `/live` redirects there and analytics still record it as `/live`)

- Sticky sheets recede via per-sheet --cover from pure src/lib/live-story.ts; signup lives only in the fixed dock, opens tracked as live_footer_open with chapter and scroll percent.
- Each sheet pauses via a following pointer-transparent `.ls-hold` spacer driving --hold; content drifts subtly without scaling up, and the opening brand stays inside its sticky sheet so the next sheet covers it. Past /live versions are frozen at `/live/vN` and listed on `/live/history`.
- Gate /live scrolling and reveal on critical fonts and decoded hero art (when present) plus two painted frames, with a bounded failure fallback; preserve sheet layout and timeline and lazy-load later portraits.
- Keep closing invitation and history together inside the call sheet; smooth one pure ending-spacer target with a short frame-based settle, measure link height on resize, and preserve the same dock offset and bar height across open/close to prevent jumps.
- Size current live sheets to the large viewport while reserving the difference below their small-viewport copy; derive the route-scoped screen background, painted fixed notch inset and Safari theme color reversibly from the first rounded card reaching the top, cleaning up on departure. Unmount the ready loader so Safari cannot sample its invisible light full-screen background.

## Tasks (`tasks.tsx`)

- `/tasks` is a guest-first item list with optional account sync over RLS-owned `tasks` rows and isolated `todo.css`; the earlier circles journey is frozen at `/app/v1`. Keep ordering and five-slot normalization pure in `src/lib/tasks.ts`, and use pointer-handle dragging plus keyboard-accessible reorder buttons.
