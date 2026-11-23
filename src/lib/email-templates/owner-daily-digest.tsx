import * as React from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { reportPercent, summarizeLiveFunnel } from "../owner-digest";
import type { summarizeEvents } from "../owner-digest";

type Funnel = ReturnType<typeof summarizeLiveFunnel>;
export interface DigestProps {
  period?: string;
  metrics?: ReturnType<typeof summarizeEvents>;
  previous?: { visits: number; views: number; signups: number };
  funnel?: Funnel;
  previousFunnel?: Funnel;
  signups?: number;
  uniqueEmails?: number;
  subscribers?: { email: string; time: string }[];
  forms?: { name: string; entries: { time: string; fields: { label: string; value: string }[] }[] }[];
}
// Shared email roles: explicit inline styles survive Gmail and Outlook stripping stylesheets.
const palette = { page: "#f3f5f5", paper: "#ffffff", ink: "#25323a", muted: "#58656b", accent: "#bd195f", line: "#dce3e5", wash: "#eef7f5" };
const heading = { fontSize: "20px", lineHeight: "28px", margin: "28px 0 12px", color: palette.ink };
const copy = { fontSize: "15px", lineHeight: "23px", margin: "8px 0", color: palette.ink };
const small = { fontSize: "12px", lineHeight: "18px", color: palette.muted, margin: "8px 0" };
const cell = { padding: "10px 5px", borderBottom: `1px solid ${palette.line}`, fontSize: "14px", lineHeight: "20px", verticalAlign: "top" as const };
const formNames: Record<string, string> = {
  "call prep shares": "Call preparation: goals & questions", "experience notes": "Submitted practice reflections",
  "live presenter applications": "Presenter applications", "elite applications": "Private coaching enquiries",
  "pmf course preorders": "Program enquiries", "pmf session time requests": "Program time requests",
  "daa workshop time requests": "App-design time requests", "mlam call signups": "Market like a Mystic enquiries",
  "replay notes": "Shared replay notes", "show contestant applications": "Show applications",
};
function DataTable({ labels, rows }: { labels: string[]; rows: React.ReactNode[][] }) {
  return <table width="100%" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "collapse", tableLayout: "fixed" }}>
    <thead><tr>{labels.map((label, i) => <th key={label} style={{ ...cell, textAlign: i ? "right" : "left", fontSize: "11px", color: palette.muted, fontWeight: 600, width: i ? undefined : "52%" }}>{label}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j} style={{ ...cell, textAlign: j ? "right" : "left", overflowWrap: "anywhere" }}>{value}</td>)}</tr>)}</tbody>
  </table>;
}
function OwnerDailyDigest({ period = "Prior 24 hours", funnel = summarizeLiveFunnel([]), previousFunnel, signups = 0, uniqueEmails = 0, subscribers = [], forms = [] }: DigestProps) {
  const change = (value: number, prior: number | undefined) => prior === undefined ? "" : `${value >= prior ? "+" : ""}${value - prior} vs previous day`;
  const activeForms = forms.filter(f => f.entries.length > 0 && !["membership votes", "waitlist signups", "delta bridging signups"].includes(f.name));
  const answers = activeForms.reduce((n, f) => n + f.entries.length, 0);
  return <Html lang="en"><Head /><Preview>{`${funnel.newSignups} new live-page signup visits · ${funnel.visits} visits · ${funnel.conversion} conversion · ${answers} form responses`}</Preview>
    <Body style={{ backgroundColor: palette.page, color: palette.ink, fontFamily: "Arial, Helvetica, sans-serif", margin: 0 }}>
      <Container style={{ backgroundColor: palette.paper, maxWidth: "640px", padding: "28px 20px" }}>
        <Text style={{ ...small, color: palette.accent, fontWeight: 700 }}>THE MYSTIC METHOD · DAILY BRIEF</Text>
        <Heading style={{ fontSize: "28px", lineHeight: "34px", margin: "8px 0" }}>Are visitors becoming subscribers?</Heading>
        <Text style={small}>{period}</Text>
        <DataTable labels={["Live-page scorecard", "Today", "Change"]} rows={[
          ["Tracked visits to /live", <strong>{funnel.visits}</strong>, change(funnel.visits, previousFunnel?.visits)],
          ["New-email signup visits", <strong>{funnel.newSignups}</strong>, change(funnel.newSignups, previousFunnel?.newSignups)],
          ["New-email conversion", <strong style={{ color: palette.accent }}>{funnel.conversion}</strong>, previousFunnel ? `Previously ${previousFunnel.conversion}` : ""],
          ["Submitted goals / questions / enquiries", <strong>{answers}</strong>, ""],
        ]} />
        <Text style={small}>{funnel.views} live-page views · {funnel.returning} returning signup visits, counted separately. Visits are browser sessions, not unique people.</Text>

        <Heading as="h2" style={heading}>What to pay attention to</Heading>
        <Section style={{ backgroundColor: palette.wash, borderLeft: `3px solid ${palette.accent}`, padding: "10px 14px" }}>
          {funnel.insights.map((insight, i) => <Text key={i} style={copy}>{insight}</Text>)}
          {!funnel.visits && <Text style={copy}>No tracked live-page arrivals in this period. Check traffic volume before judging the page’s conversion.</Text>}
        </Section>

        <Heading as="h2" style={heading}>From arrival to taking action</Heading>
        <DataTable labels={["Step", "Visits", "% of arrivals"]} rows={[
          ["Arrived on /live", funnel.visits, reportPercent(funnel.visits, funnel.visits)],
          ["Opened signup panel", funnel.opened, reportPercent(funnel.opened, funnel.visits)],
          ["Focused email field", funnel.engaged, reportPercent(funnel.engaged, funnel.visits)],
          ["Submitted a valid email", funnel.started, reportPercent(funnel.started, funnel.visits)],
          ["Completed signup (new + returning)", funnel.completions, reportPercent(funnel.completions, funnel.visits)],
          ["Then visited call preparation", funnel.prepAfterSignup, reportPercent(funnel.prepAfterSignup, funnel.visits)],
          ["Then opened the Zoom link", funnel.zoomAfterSignup, reportPercent(funnel.zoomAfterSignup, funnel.visits)],
        ]} />
        <Text style={small}>Preparation and Zoom counts require a signup earlier in the same tracked session and reporting window. Earlier stages are distinct observed actions, not proof every visitor followed each step. A Zoom-link opening is not confirmed attendance.</Text>
        {funnel.unpairedCompletions > 0 && <Text style={small}>{funnel.unpairedCompletions} other live signup sessions had no recorded arrival; excluded from this conversion denominator.</Text>}

        <Heading as="h2" style={heading}>Where the story loses readers</Heading>
        {funnel.hasReading ? <>
          <DataTable labels={["Frame", "Reached", "Furthest observed"]} rows={funnel.chapters.map((c, i) => [c.label, c.visits, funnel.lastObserved[i]?.visits ?? 0])} />
          <Text style={small}>“Furthest observed” is the last frame recorded in a visit—not a confirmed exit. Fast scrolling may skip a frame. {funnel.endReached} visits reached the fully raised ending; reaching the invitation frame alone does not mean scrolling all the way to the bottom.</Text>
        </> : <Text style={copy}>Reading depth was not measured in this report’s traffic source. New frame and end-of-page markers will appear after publishing. This is missing data, not zero readers.</Text>}

        <Heading as="h2" style={heading}>Which social links bring subscribers?</Heading>
        <DataTable labels={["Arrival source", "Visits", "New", "Rate"]} rows={funnel.sources.map(s => [s.source, s.visits, s.newSignups, s.conversion])} />
        <Text style={small}>One arrival source per session; “new” excludes returning check-ins. Untagged live links are classified as Instagram bio by the site’s convention, not proof of referral. Small samples are directional, not a reason to stop a channel.</Text>

        <Heading as="h2" style={heading}>After signup</Heading>
        <Text style={copy}><strong>{funnel.prepVisits}</strong> total call-preparation visits, including separate arrivals.<br />
          <strong>{funnel.join.zoom}</strong> Zoom-link openings · <strong>{funnel.join.checkBack}</strong> check-back prompts · <strong>{funnel.join.pending}</strong> pending-call links back to /live.</Text>
        {funnel.join.unknown > 0 && <Text style={small}>{funnel.join.unknown} older button taps have unknown outcomes; they are not counted as Zoom openings.</Text>}
        <Text style={copy}><strong>{funnel.meditationStarts}</strong> signup visits started the meditation · <strong>{funnel.meditationCompletions}</strong> recorded completion.<br />
          {funnel.hasReading ? <><strong>{funnel.programVisits}</strong> visits clicked Market like a Mystic ({funnel.programClicks} clicks).</> : <>Workshop clicks were not measured in this report’s traffic source.</>}</Text>
        <Text style={small}>{funnel.errors} signup errors (including invalid email entries) · {funnel.emailFailures} recorded email-delivery failures.</Text>

        <Hr style={{ borderColor: palette.line, margin: "28px 0" }} />
        <Heading as="h2" style={heading}>People who submitted something</Heading>
        <Text style={copy}>{answers ? `${answers} saved responses. Full answers below—nothing hidden in an activity log.` : "No goals, questions or enquiries were submitted in this period."}</Text>
        {activeForms.map(form => <React.Fragment key={form.name}>
          <Heading as="h3" style={{ ...heading, fontSize: "17px" }}>{formNames[form.name] ?? form.name} ({form.entries.length})</Heading>
          {form.entries.map((entry, i) => {
            const name = entry.fields.find(f => f.label === "name")?.value;
            const email = entry.fields.find(f => f.label === "email")?.value;
            return <Section key={i} style={{ borderTop: `2px solid ${palette.line}`, padding: "12px 0 20px" }}>
              <Text style={{ ...copy, fontWeight: 700 }}>{name || email || "Name not supplied"}</Text>
              {name && email && <Text style={copy}>{email}</Text>}
              <Text style={small}>{entry.time}</Text>
              {entry.fields.filter(f => !["name", "email"].includes(f.label)).map((field, j) => <React.Fragment key={`${field.label}-${j}`}>
                <Text style={{ ...small, fontWeight: 700, margin: "16px 0 3px", textTransform: "none" }}>{field.label}</Text>
                <Text style={{ ...copy, whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: "0 0 10px" }}>{field.value}</Text>
              </React.Fragment>)}
              {!email && <Text style={small}>No email was supplied with this response. It has not been matched to a subscriber by timing.</Text>}
            </Section>;
          })}
        </React.Fragment>)}

        <Heading as="h2" style={heading}>Email signups across the site</Heading>
        <Text style={copy}><strong>{signups}</strong> signup records · <strong>{uniqueEmails}</strong> distinct submitted email addresses.</Text>
        <Text style={small}>These are saved records, not necessarily first-ever subscribers; an older practice record can be refreshed. They are separate from the live-page conversion scorecard.</Text>
        {subscribers.map((person, i) => <Text key={`${person.email}-${i}`} style={{ ...copy, overflowWrap: "anywhere" }}><strong>{person.email}</strong><br /><span style={small}>{person.time}</span></Text>)}

        <Heading as="h2" style={heading}>Elsewhere on mysticmethod.com</Heading>
        <DataTable labels={["Page", "Visits", "Views"]} rows={funnel.otherPages.map(p => [p.path === "/" ? "Homepage /" : p.path, p.visits, p.views])} />
        <Text style={small}>Live-page devices: {funnel.devices.map(d => `${d.device}: ${d.visits}`).join(" · ") || "not available"}.</Text>
        <Hr style={{ borderColor: palette.line }} />
        <Text style={small}><strong>Coverage & privacy</strong><br />This automated email uses the site’s opt-in activity records. It is a partial traffic sample and may differ from the published-site Analytics totals. New records exclude preview hosts; older records lack host information. Untracked visitors, later email visits and other devices cannot be reliably joined to a named subscriber. Anonymous browsing does not reveal who someone is. Creator/test records are excluded where identifiable. Only saved form answers and consented replay notes are included—never private journals or unshared replay notes. Retired course voting is omitted. This report contains private personal information.</Text>
      </Container>
    </Body>
  </Html>;
}
export const template = { component: OwnerDailyDigest, subject: (data: Record<string, unknown>) => {
  const funnel = data["funnel"] as Funnel | undefined;
  return `Daily brief: ${funnel?.newSignups ?? 0} new live signups · ${funnel?.conversion ?? "—"} conversion`;
}, displayName: "Daily owner report", to: "guide@midlife-mystic.com", previewData: { period: "Prior 24 hours", signups: 8, uniqueEmails: 7 } } satisfies TemplateEntry;
