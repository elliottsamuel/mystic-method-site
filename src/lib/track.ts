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

/** Where this visit came from: `?ref=` wins, otherwise a recognised referrer. Remembered for the browser session. */
export function visitSource(): string | null {
  try {
    const ref = new URLSearchParams(location.search).get("ref")?.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
    if (ref) { sessionStorage.setItem("mystic-source", ref); return ref; }
    const stored = sessionStorage.getItem("mystic-source");
    if (stored) return stored;
    if (/(^|\.)substack\.com$/.test(document.referrer ? new URL(document.referrer).hostname : "")) {
      sessionStorage.setItem("mystic-source", "substack"); return "substack";
    }
  } catch { /* ignore */ }
  return null;
}

/** Fire-and-forget anonymous event. `once` dedupes per page session. */
export function track(event: string, properties: Record<string, string | number | boolean> = {}, once = false) {
  if (typeof window === "undefined") return;
  if (isTrackingOptedOut()) return;
  const key = event + JSON.stringify(properties);
  if (once) { if (sent.has(key)) return; sent.add(key); }
  const source = visitSource();
  void supabase.from("site_events").insert({
    session_id: sessionId(),
    event_name: event,
    properties: { ...properties, host: location.hostname, ...(source ? { visit_source: source } : {}) },
    path: location.pathname === "/" ? "/live" : location.pathname,
    device: innerWidth < 768 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop",
    referrer: document.referrer ? new URL(document.referrer).hostname : null,
  }).then(() => {}, () => {});
}
