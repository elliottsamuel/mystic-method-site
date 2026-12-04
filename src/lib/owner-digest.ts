export const REPORT_TIME_ZONE = "America/Los_Angeles";
export const REPORT_TABLES = ["waitlist_signups", "delta_bridging_signups", "call_prep_shares", "daa_workshop_time_requests", "elite_applications", "experience_notes", "live_presenter_applications", "pmf_course_preorders", "pmf_session_time_requests", "replay_notes", "show_contestant_applications", "mlam_call_signups"] as const;
export type ReportRow = Record<string, unknown>;
export interface ReportEvent { session_id: string; event_name: string; path: string | null; device: string | null; referrer: string | null; properties: Record<string, unknown>; created_at: string }
export function reportable(row: ReportRow, table: string) {
  if (String(row["email"] ?? "").trim().toLowerCase() === "elliottlemberger@gmail.com") return false;
  if (Object.values(row).some(v => typeof v === "string" && /internal verification|internal test|verification replay note/i.test(v))) return false;
  return table !== "replay_notes" || row["share_with_mystic"] === true || row["share_with_students"] === true;
}
// Two UTC checks cover both Pacific offsets; exactly one is in the midnight hour.
export function digestWindow(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: REPORT_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  if (part("hour") !== "00") return null;
  const end = new Date(now); end.setUTCMinutes(0, 0, 0);
  return { start: new Date(end.getTime() - 86_400_000).toISOString(), end: end.toISOString(), previousStart: new Date(end.getTime() - 172_800_000).toISOString(), key: `${part("year")}-${part("month")}-${part("day")}` };
}
const VIEW_EVENTS = new Set(["homepage_view", "live_invitation_viewed", "callprep_view", "membership_view", "pmf_page_view", "app_viewed", "daa_page_view", "replays_view", "guide_page_view"]);
export function summarizeEvents(events: ReportEvent[]) {
  const pages = new Map<string, { views: number; sessions: Set<string>; completions: number; newCompletions: number }>();
  const sources = new Map<string, { sessions: Set<string>; completions: number }>();
  const devices = new Map<string, Set<string>>();
  const milestones: Record<string, number> = {};
  const visits = new Set<string>();
  for (const e of events) {
    milestones[e.event_name] = (milestones[e.event_name] ?? 0) + 1;
    const isView = VIEW_EVENTS.has(e.event_name);
    const isSignup = e.event_name === "signup_completed";
    const path = e.path || "unknown";
    const page = pages.get(path) ?? { views: 0, sessions: new Set<string>(), completions: 0, newCompletions: 0 };
    if (isView) { page.views++; page.sessions.add(e.session_id); visits.add(e.session_id); }
    if (isSignup) { page.completions++; if (e.properties["returning"] !== true) page.newCompletions++; }
    pages.set(path, page);
    const source = String(e.properties["channel"] || e.properties["visit_source"] || (path === "/live" ? e.properties["source"] || "ig-bio" : e.referrer || "direct / unknown"));
    const sourceStats = sources.get(source) ?? { sessions: new Set<string>(), completions: 0 };
    if (isView) sourceStats.sessions.add(e.session_id);
    if (isSignup) sourceStats.completions++;
    sources.set(source, sourceStats);
    if (isView) { const sessions = devices.get(e.device || "unknown") ?? new Set<string>(); sessions.add(e.session_id); devices.set(e.device || "unknown", sessions); }
  }
  return {
    visits: visits.size,
    views: [...pages.values()].reduce((n, p) => n + p.views, 0),
    pages: [...pages].filter(([, p]) => p.views || p.completions).map(([path, p]) => ({ path, views: p.views, visits: p.sessions.size, completions: p.completions, newCompletions: p.newCompletions, conversion: p.sessions.size ? `${(100 * p.completions / p.sessions.size).toFixed(1)}%` : "not available" })),
    sources: [...sources].filter(([, p]) => p.sessions.size || p.completions).map(([source, p]) => ({ source, visits: p.sessions.size, completions: p.completions, conversion: p.sessions.size ? `${(100 * p.completions / p.sessions.size).toFixed(1)}%` : "not available" })),
    devices: [...devices].map(([device, sessions]) => ({ device, visits: sessions.size })), milestones,
  };
}
export function submittedFields(row: ReportRow) {
  const normalized = { ...row };
  const extra = normalized["extra"];
  if (Array.isArray(extra)) {
    delete normalized["extra"];
    for (const item of extra) {
      if (item && typeof item === "object" && typeof item.question === "string" && typeof item.answer === "string") normalized[item.question] = item.answer;
    }
  }
  return Object.entries(normalized).filter(([key, value]) => !["id", "session_id", "created_at", "hidden", "avatar"].includes(key) && value !== null && value !== "").map(([key, value]) => ({ label: key.replaceAll("_", " "), value: typeof value === "object" ? JSON.stringify(value, null, 2) : String(value) }));
}

export const READING_CHAPTERS = [
  { id: "question", label: "Opening" }, { id: "nothing", label: "Nothing! Yogis don’t talk about marketing" }, { id: "too-long", label: "For too long, talented people…" }, { id: "great-marketing", label: "They don’t have great marketing" },
  { id: "change", label: "That’s about to change" }, { id: "gifts", label: "Valuable gifts to share (earlier version)" }, { id: "marketing", label: "Becoming a better marketer (earlier version)" },
  { id: "jobs", label: "Fact #1: spiritual being (earlier version)" },
  { id: "reframe", label: "Fact #2: marketing (earlier version)" }, { id: "table-stakes", label: "Your gifts need to be seen (earlier version)" },
  { id: "elements", label: "Market like one (earlier version)" }, { id: "mystic", label: "The Mystic Method agency (Meet Mystic before Nov 29)" },
  { id: "call", label: "Call invitation" },
] as const;
const sourceNames: Record<string, string> = { "ig-bio": "Instagram bio / untagged live link", "ig-comment-mystic": 'Instagram “Mystic” comment', "ig-comment-guide": "Instagram holiday-guide comment", "ig-dm-follower": "Instagram follower DM", substack: "Substack" };
export function sourceLabel(source: string) { return sourceNames[source] ?? source; }
export function reportPercent(count: number, total: number) { return total ? `${(100 * count / total).toFixed(1)}%` : "—"; }
export function ownerTraffic(events: ReportEvent[]) {
  // Older rows lack host: retain them as partial, unverified-origin coverage.
  return events.filter(e => !e.properties["host"] || ["mysticmethod.com", "www.mysticmethod.com", "mysticmethod.lovable.app"].includes(String(e.properties["host"])));
}
export function summarizeLiveFunnel(input: ReportEvent[]) {
  const events = ownerTraffic(input).filter(e => e.session_id !== "anonymous").sort((a, b) => a.created_at.localeCompare(b.created_at));
  const sessions = new Map<string, ReportEvent[]>();
  for (const e of events) { const group = sessions.get(e.session_id) ?? []; group.push(e); sessions.set(e.session_id, group); }
  const hasView = (e: ReportEvent, path: string) => e.path === path && (e.event_name === "page_view" || (path === "/live" && e.event_name === "live_invitation_viewed") || (path === "/callprep" && e.event_name === "callprep_view") || (path === "/app" && e.event_name === "homepage_view") || (!["/live", "/callprep", "/app"].includes(path) && VIEW_EVENTS.has(e.event_name)));
  const liveSessions = [...sessions.values()].filter(group => group.some(e => hasView(e, "/live")));
  const liveEvents = events.filter(e => e.path === "/live");
  const completed = (e: ReportEvent) => e.path === "/live" && e.event_name === "signup_completed";
  const count = (test: (e: ReportEvent) => boolean) => liveSessions.filter(group => group.some(test)).length;
  const newSignups = count(e => completed(e) && e.properties["returning"] === false);
  const completions = count(completed);
  const afterSignup = (group: ReportEvent[], test: (e: ReportEvent) => boolean) => {
    const signup = group.find(completed);
    return Boolean(signup && group.some(e => e.created_at >= signup.created_at && test(e)));
  };
  const prepAfterSignup = liveSessions.filter(group => afterSignup(group, e => hasView(e, "/callprep"))).length;
  const zoomAfterSignup = liveSessions.filter(group => afterSignup(group, e => e.event_name === "callprep_join_tapped" && e.properties["outcome"] === "zoom_opened")).length;
  const chapters = READING_CHAPTERS.map(chapter => ({ ...chapter, visits: count(e => e.path === "/live" && e.event_name === "live_chapter_reached" && e.properties["chapter"] === chapter.id) }));
  const hasReading = liveEvents.some(e => e.event_name === "live_chapter_reached");
  const lastObserved = READING_CHAPTERS.map((chapter, i) => ({ ...chapter, visits: liveSessions.filter(group => {
    const indices = group.filter(e => e.path === "/live" && e.event_name === "live_chapter_reached").map(e => READING_CHAPTERS.findIndex(c => c.id === e.properties["chapter"]));
    return indices.length > 0 && Math.max(...indices) === i;
  }).length }));
  const sources = new Map<string, { visits: number; newSignups: number; completions: number }>();
  for (const group of liveSessions) {
    const arrival = group.find(e => hasView(e, "/live"));
    const source = String(arrival?.properties["visit_source"] || arrival?.properties["source"] || "ig-bio");
    const data = sources.get(source) ?? { visits: 0, newSignups: 0, completions: 0 };
    data.visits++; if (group.some(completed)) data.completions++;
    if (group.some(e => completed(e) && e.properties["returning"] === false)) data.newSignups++;
    sources.set(source, data);
  }
  const devices = [...new Set(liveSessions.map(group => group.find(e => hasView(e, "/live"))?.device || "unknown"))].map(device => ({ device, visits: liveSessions.filter(group => (group.find(e => hasView(e, "/live"))?.device || "unknown") === device).length }));
  const canonicalViews = (path: string) => [...sessions.values()].reduce((n, group) => {
    const generic = group.filter(e => e.path === path && e.event_name === "page_view");
    return n + (generic.length || group.filter(e => hasView(e, path)).length);
  }, 0);
  const joinEvents = events.filter(e => e.event_name === "callprep_join_tapped");
  const opened = count(e => e.path === "/live" && e.event_name === "live_footer_open");
  const insights: string[] = [];
  if (liveSessions.length) insights.push(`${newSignups} new-email signup visits from ${liveSessions.length} tracked live-page visits (${reportPercent(newSignups, liveSessions.length)}). Returning check-ins are separate.`);
  if (hasReading) {
    const drops = chapters.slice(1).map((chapter, i) => ({ before: chapters[i], after: chapter, lost: (chapters[i]?.visits ?? 0) - chapter.visits })).sort((a, b) => b.lost - a.lost);
    const drop = drops[0];
    if (drop && drop.lost > 0 && drop.before) insights.push(`Largest observed reading drop: ${drop.before.label} → ${drop.after.label} (${drop.lost} fewer visits recorded). Test a clearer transition here before redesigning the whole page. Skipped markers are not confirmed exits.`);
  } else insights.push("Reading depth is not available for this period. The new reading markers will populate after publishing; an unmeasured stage is not zero engagement.");
  if (opened) insights.push(`${reportPercent(liveSessions.filter(group => group.some(completed) && group.some(e => e.event_name === "live_footer_open")).length, opened)} of signup-panel openers completed signup. Compare this with arrival-to-signup conversion to locate friction.`);
  if (completions) insights.push(`${prepAfterSignup} of ${completions} signup visits continued to preparation (${reportPercent(prepAfterSignup, completions)}). Later email visits and other devices cannot be linked to these signups.`);
  return {
    visits: liveSessions.length, views: canonicalViews("/live"), newSignups, completions,
    returning: count(e => completed(e) && e.properties["returning"] === true), conversion: reportPercent(newSignups, liveSessions.length),
    opened, engaged: count(e => e.path === "/live" && (e.event_name === "live_form_engaged" || (e.event_name === "field_focus" && e.properties["field"] === "email"))),
    started: count(e => e.path === "/live" && e.event_name === "live_signup_started"),
    prepAfterSignup, zoomAfterSignup,
    prepVisits: [...sessions.values()].filter(group => group.some(e => hasView(e, "/callprep"))).length,
    join: { zoom: joinEvents.filter(e => e.properties["outcome"] === "zoom_opened").length, checkBack: joinEvents.filter(e => e.properties["outcome"] === "check_back").length, pending: joinEvents.filter(e => e.properties["outcome"] === "pending_navigation").length, unknown: joinEvents.filter(e => !e.properties["outcome"]).length },
    chapters, lastObserved, hasReading,
    endReached: count(e => e.path === "/live" && e.event_name === "live_story_end_reached"),
    programClicks: liveEvents.filter(e => e.event_name === "live_program_clicked").length,
    programVisits: count(e => e.path === "/live" && e.event_name === "live_program_clicked"),
    meditationStarts: count(e => e.path === "/live" && e.event_name === "live_meditation_started"),
    meditationCompletions: count(e => e.path === "/live" && e.event_name === "live_meditation_completed"),
    errors: liveEvents.filter(e => e.event_name === "live_signup_error").length,
    emailFailures: liveEvents.filter(e => e.event_name === "live_email_delivery" && e.properties["sent"] === false).length,
    unpairedCompletions: [...sessions.values()].filter(group => group.some(completed) && !group.some(e => hasView(e, "/live"))).length,
    sources: [...sources].map(([source, data]) => ({ source: sourceLabel(source), ...data, conversion: reportPercent(data.newSignups, data.visits) })).sort((a, b) => b.visits - a.visits),
    devices, insights,
    otherPages: [...new Set(events.filter(e => e.event_name === "page_view" || VIEW_EVENTS.has(e.event_name)).map(e => e.path || "unknown"))].filter(path => !["/live", "/membership"].includes(path)).map(path => ({ path, views: canonicalViews(path), visits: [...sessions.values()].filter(group => group.some(e => hasView(e, path) || (e.path === path && VIEW_EVENTS.has(e.event_name)))).length })).filter(p => p.visits > 0),
  };
}
