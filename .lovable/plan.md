# New /app: a simple to-do list with accounts

## What changes
1. **Archive the current app** — the existing circles journey moves to `/app/v1`, unchanged (same look, art and saved progress). A small "Earlier version" link from the new app's menu points there.
2. **New `/app`** — a clean, familiar to-do list:
   - One input at the top: type a task, press Enter.
   - Tap the circle to complete it (it drifts down into a "Done" section you can collapse).
   - Tap a task to edit its text, swipe/menu to delete.
   - Drag to reorder (top = most important right now).
   - Empty state: a short welcome line in The Mystic Method's voice.
3. **Accounts** — sign in with Google or email + password at `/auth`, with a forgot-password page. Each person sees only their own tasks, saved across devices. A signed-out visitor to `/app` sees a short intro and "Create your free account".
4. **Mystic touches, kept light** — the site's paper/brand colors and fonts, a subtle drop-shaped checkmark, and a small footer card inviting people to the next free live call (uses the shared call schedule, links to /live).

## Deliberately left for later
Currents, drops, projects, life areas, priorities, and program access. Tasks are stored so they can later be attached to a current or project without starting over.

## Technical details
- Rename `src/routes/app.tsx` to `src/routes/app_.v1.tsx` (route `/app/v1`), keep `src/app.css` and `app_progress` table untouched; new styles in isolated `src/todo.css`.
- Migration: `public.tasks` (id, user_id uuid, title text 1–500 chars, done bool, done_at, position double, created_at, updated_at) with grants to authenticated/service_role, RLS own-rows only for select/insert/update/delete. Nullable `current_id` reserved for later.
- Auth: `/auth` and `/reset-password` public routes; managed `_authenticated` gate; new `/app` reads via the browser client (RLS) with TanStack Query; optimistic add/toggle/reorder.
- Enable email auth and Google provider; Sign in with Lovable too per default.
- head() metadata for /app, /app/v1, /auth.
- Tests for: user only sees own tasks (RLS via query), ordering rule, completed tasks sort into Done.
