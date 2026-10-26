import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type React from "react";
import { ArrowRight, X } from "lucide-react";
import practiceCss from "@/practice.css?url";
import sky from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import logo from "@/assets/mystic-wordmark.png";
import tornEdge from "@/assets/practice-torn-edge.png";
import { practiceAreas } from "@/lib/practice-areas";
import { CALL_LINK, NEXT_CALL_LABEL, callPrepExtraQuestions } from "@/lib/callprep";
import { supabase } from "@/integrations/supabase/client";
import { sessionId, track } from "@/lib/track";

export const Route = createFileRoute("/callprep")({
  head: () => ({ links: [{ rel: "stylesheet", href: practiceCss }], meta: [
    { title: "Prepare for a Mystic Method Session" },
    { name: "description", content: "The Mystic Method is a simple five-step process for finding your way through any obstacle in your life or business. Here's how to prepare for the live call." },
    { property: "og:title", content: "Prepare for a Mystic Method Session" },
    { property: "og:description", content: "The Mystic Method is a simple five-step process for finding your way through any obstacle in your life or business. Here's how to prepare for the live call." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CallPrepPage,
});

function CallPrepPage() {
  useEffect(() => { track("callprep_view", {}, true); }, []);
  return <div className="practice-world">
    <div className="practice-landscape" aria-hidden="true"><img src={sky.url} alt="" /></div>
    <header className="practice-top" style={{ "--torn-edge": `url(${tornEdge})` } as React.CSSProperties}><Link className="practice-brand" to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>
    <main className="practice-main">
      <div className="practice-page practice-final callprep-page">
        <h1>Prepare for a Mystic Method session.</h1>
        <p className="practice-guidance callprep-tagline">The Mystic Method is a simple five-step process for finding your way through any obstacle in your life or business.</p>
        <p className="practice-guidance">In one live session, you'll take the challenge or goal that's been sitting on your mind and move it further than you thought possible — with a process you'll keep for the rest of your life.</p>

        <section className="practice-event" aria-labelledby="next-call-title">
          <h2 id="next-call-title">Next live call</h2>
          <p className="callprep-call-time">{NEXT_CALL_LABEL}</p>
          <h3 className="callprep-join-title">Join the call</h3>
          <JoinButton />
        </section>

        <section className="practice-event" aria-labelledby="how-title">
          <h2 id="how-title">How to prepare</h2>
          <ol className="callprep-steps">
            <li><strong>Have five sheets of paper to write on.</strong> A journal or your computer works too — but writing by hand is better, because it's more conducive to learning.</li>
            <li><strong>Clarify the goal or challenge you're bringing to the call.</strong> Pick an area of your life, and ideally a specific challenge, problem, or goal you want to work toward.</li>
            <li><strong>Come with an open mind, ready to learn something new.</strong> Have a good meal beforehand, be rested, and be ready to learn.</li>
          </ol>
        </section>

        <ShareGoal />
      </div>
    </main>
  </div>;
}

function JoinButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (CALL_LINK) {
    return <a className="practice-next inline-flex items-center gap-2 px-6 py-3" href={CALL_LINK} target="_blank" rel="noreferrer">Join the call <ArrowRight size={17} /></a>;
  }
  return <>
    <button type="button" className="practice-next inline-flex items-center gap-2 px-6 py-3" onClick={() => { track("callprep_join_tapped"); setOpen(true); }}>Join the call <ArrowRight size={17} /></button>
    {open && <div className="callprep-modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
      <div className="callprep-modal" role="dialog" aria-modal="true" aria-labelledby="callprep-modal-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="callprep-modal-close" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
        <h3 id="callprep-modal-title">Almost time.</h3>
        <p>Check back on this page closer to the call for this link to become available.</p>
      </div>
    </div>}
  </>;
}

function ShareGoal() {
  const [area, setArea] = useState<string | null>(null);
  const [kind, setKind] = useState<"challenge" | "goal" | null>(null);
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const extraAnswers = callPrepExtraQuestions.map((q) => ({ question: q.label, answer: (extras[q.id] ?? "").trim().slice(0, 2000) })).filter((e) => e.answer);
  const hasAnything = area !== null || kind !== null || details.trim() !== "" || name.trim() !== "" || extraAnswers.length > 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAnything || state === "sending") return;
    setState("sending");
    const { error } = await supabase.from("call_prep_shares").insert({
      session_id: sessionId(),
      name: name.trim().slice(0, 120) || null,
      area,
      kind,
      details: details.trim().slice(0, 4000) || null,
      extra: extraAnswers.length ? extraAnswers : null,
    });
    if (error) { setState("error"); return; }
    track("callprep_share_submitted", { area: area ?? "none", kind: kind ?? "none", named: name.trim() !== "" });
    setState("sent");
  };

  return <section className="practice-event practice-note callprep-share" aria-labelledby="share-title">
    <h2 id="share-title">Optional: share your goal.</h2>
    <p className="practice-guidance">Share this with Mystic so he can best prepare for the call. Every field here is optional — enter as much or as little as you want. The most important thing is that you clarify something for yourself.</p>
    {state === "sent" ? <p role="status" className="callprep-thanks">Thank you. Mystic will read this before the call.</p> : <form onSubmit={submit}>
      <fieldset className="callprep-field">
        <legend>What area of your life is it in?</legend>
        <div className="callprep-choices">
          {practiceAreas.map((a) => <button key={a.id} type="button" className="callprep-choice" data-selected={area === a.id} onClick={() => setArea(area === a.id ? null : a.id)}>{a.label}</button>)}
        </div>
      </fieldset>
      <fieldset className="callprep-field">
        <legend>Is it a challenge or a goal?</legend>
        <div className="callprep-choices">
          <button type="button" className="callprep-choice" data-selected={kind === "challenge"} onClick={() => setKind(kind === "challenge" ? null : "challenge")}>A challenge</button>
          <button type="button" className="callprep-choice" data-selected={kind === "goal"} onClick={() => setKind(kind === "goal" ? null : "goal")}>A goal</button>
        </div>
      </fieldset>
      <div className="callprep-field">
        <label htmlFor="callprep-details">Tell Mystic more about it.</label>
        <textarea id="callprep-details" value={details} maxLength={4000} rows={4} onChange={(e) => setDetails(e.target.value)} placeholder="What's going on, and what would you love to happen?" />
      </div>
      <div className="callprep-field">
        <label htmlFor="callprep-name">Your name <span className="callprep-optional">(optional — only if you want Mystic to know who you are on the call)</span></label>
        <input id="callprep-name" type="text" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
      </div>
      {!expanded ? <button type="button" className="callprep-expand" onClick={() => setExpanded(true)}>Answer a few more questions <span className="callprep-optional">(optional)</span></button> : <div className="callprep-extras">
        {callPrepExtraQuestions.map((q) => <div className="callprep-field" key={q.id}>
          <label htmlFor={`callprep-extra-${q.id}`}>{q.label}</label>
          <textarea id={`callprep-extra-${q.id}`} value={extras[q.id] ?? ""} maxLength={2000} rows={3} onChange={(e) => setExtras({ ...extras, [q.id]: e.target.value })} />
        </div>)}
      </div>}
      {state === "error" && <p role="alert">That didn't send. Please try again.</p>}
      <button type="submit" className="practice-next px-6" disabled={!hasAnything || state === "sending"}>{state === "sending" ? "Sending…" : "Send to Mystic"}</button>
    </form>}
  </section>;
}
