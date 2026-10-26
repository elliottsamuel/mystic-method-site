import { supabase } from "@/integrations/supabase/client";

const sent = new Set<string>();

export function sessionId() {
  try {
    let id = sessionStorage.getItem("mystic-session");
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem("mystic-session", id); }
    return id;
  } catch { return "anonymous"; }
}

const OPT_OUT = "mystic-notrack";
const OWNER_EMAILS = ["elliottlemberger@gmail.com"];

/** Visiting any page with ?notrack (or signing up with an owner email) stops tracking on this browser; ?track resumes. */
export function isTrackingOptedOut() {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has("notrack")) localStorage.setItem(OPT_OUT, "1");
    if (q.has("track")) localStorage.removeItem(OPT_OUT);
    return localStorage.getItem(OPT_OUT) === "1";
  } catch { return false; }
}

export function optOutIfOwner(email: string) {
  if (!OWNER_EMAILS.includes(email.trim().toLowerCase())) return;
  try { localStorage.setItem(OPT_OUT, "1"); } catch { /* ignore */ }
}

/** Fire-and-forget anonymous event. `once` dedupes per page session. */
export function track(event: string, properties: Record<string, string | number | boolean> = {}, once = false) {
  if (typeof window === "undefined") return;
  if (isTrackingOptedOut()) return;
  const key = event + JSON.stringify(properties);
  if (once) { if (sent.has(key)) return; sent.add(key); }
  void supabase.from("site_events").insert({
    session_id: sessionId(),
    event_name: event,
    properties,
    path: location.pathname,
    device: innerWidth < 768 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop",
    referrer: document.referrer ? new URL(document.referrer).hostname : null,
  }).then(() => {}, () => {});
}
