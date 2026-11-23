import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type React from "react";
import { ArrowRight, X, Check, Plus, NotebookPen, Compass, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MembershipCard } from "@/components/membership-card";
import "@/practice.css";
import "@/callprep.css";
import sky from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import logo from "@/assets/mystic-wordmark.png";
import tornEdge from "@/assets/practice-torn-edge.png";
import { practiceAreas } from "@/lib/practice-areas";
import { callPrepExtraQuestions, markPrepArrival } from "@/lib/callprep";
import { useNextCall } from "@/hooks/use-next-call";
import { getNextCall } from "@/lib/call-schedule";
import { supabase } from "@/integrations/supabase/client";
import { sessionId, track } from "@/lib/track";

export const Route = createFileRoute("/callprep")({
  head: () => ({ meta: [
    { title: "Prepare for a Mystic Method Session" },
    { name: "description", content: "Find an intuitive path towards your goals with The Mystic Method, blending practical business skills with mystical teachings." },
    { property: "og:title", content: "Prepare for a Mystic Method Session" },
    { property: "og:description", content: "Gain greater clarity on a challenge or goal and see a new path forward. Prepare for your Mystic Method session." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CallPrepPage,
});

function CallPrepPage() {
  const call = useNextCall();
  useEffect(() => { track("callprep_view", {}, true); }, []);
  return <div className="practice-world callprep-world">
    <div className="practice-landscape" aria-hidden="true"><img src={sky.url} alt="" /></div>
    <header className="practice-top" style={{ "--torn-edge": `url(${tornEdge})` } as React.CSSProperties}><Link className="practice-brand" to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>
    <main className="practice-main">
      <div className="practice-page practice-final callprep-page">
        <h1>Prepare for a Mystic Method session.</h1>
        <div className="callprep-intro">
          <p className="practice-guidance callprep-tagline">The Mystic Method is a simple 5-step process for finding an intuitive path towards your goals.</p>
          <p className="practice-guidance">In our session, you'll gain greater clarity on a challenge or goal and see a new path forward.</p>
        </div>

        <section className="practice-event callprep-call" aria-labelledby="next-call-title">
          <h2 id="next-call-title">Next live call</h2>
          <p className="callprep-call-time">{call.pending ? "The next call will be announced shortly." : call.label}</p>
          {call.pending ? <Button asChild className="practice-next"><Link to="/live" search={{ v: "quiet" }} onClick={() => track("callprep_join_tapped", { outcome: "pending_navigation" })}>Learn More <ArrowRight size={17} /></Link></Button> : <JoinButton />}
        </section>

        <section className="practice-event" aria-labelledby="how-title">
          <h2 id="how-title">How to prepare</h2>
          <ol className="callprep-steps">
            <li><div className="callprep-step-art"><span>01</span><NotebookPen size={44} strokeWidth={1.3} aria-hidden="true" /></div><strong>Have five sheets of paper to write on.</strong><p>A journal or your computer works too—but writing by hand is better, because it's more conducive to learning.</p></li>
            <li><div className="callprep-step-art"><span>02</span><Compass size={44} strokeWidth={1.3} aria-hidden="true" /></div><strong>Clarify the goal or challenge you're bringing to the call.</strong><p>Pick an area of your life, and ideally a specific challenge, problem, or goal you want to work toward.</p></li>
            <li><div className="callprep-step-art"><span>03</span><Sun size={44} strokeWidth={1.3} aria-hidden="true" /></div><strong>Come with an open mind, ready to learn something new.</strong><p>Have a good meal beforehand, be rested, and be ready to learn.</p></li>
          </ol>
        </section>

        <ShareGoal />
        <MembershipCard from="callprep" detailsLink detailsTo="/daa" />
      </div>
    </main>
  </div>;
}

function ShareGoal() {
  const navigate = useNavigate();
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
    try { markPrepArrival(sessionStorage); } catch { /* Submission still succeeds without storage. */ }
    await navigate({ to: "/relax" });
  };

  return <section className="practice-event practice-note callprep-share" aria-labelledby="share-title">
    <h2 id="share-title">Optional: share your goal.</h2>
    <p className="practice-guidance">Share this with Mystic so he can best prepare for the call. Every field here is optional—enter as much or as little as you want. The most important thing is that you clarify something for yourself.</p>
    <form onSubmit={submit}>
      <fieldset className="callprep-field">
        <legend>What area of your life is it in?</legend>
        <div className="callprep-choices">
          {["personal", "business", "career", "relationship", "spirituality"].map((id) => {
            const a = practiceAreas.find((item) => item.id === id);
            if (!a) return null;
            return <Choice key={a.id} selected={area === a.id} onClick={() => setArea(area === a.id ? null : a.id)}>{a.label}</Choice>;
          })}
        </div>
      </fieldset>
      <fieldset className="callprep-field">
        <legend>Is it a challenge or a goal?</legend>
        <div className="callprep-choices">
          <Choice selected={kind === "challenge"} onClick={() => setKind(kind === "challenge" ? null : "challenge")}>A challenge</Choice>
          <Choice selected={kind === "goal"} onClick={() => setKind(kind === "goal" ? null : "goal")}>A goal</Choice>
        </div>
      </fieldset>
      <div className="callprep-field">
        <label htmlFor="callprep-details">Tell Mystic more about it.</label>
        <textarea id="callprep-details" value={details} maxLength={4000} rows={4} onChange={(e) => setDetails(e.target.value)} placeholder="What's going on, and what would you love to happen?" />
      </div>
      <div className="callprep-field">
        <label htmlFor="callprep-name">Your name <span className="callprep-optional">(optional—only if you want Mystic to know who you are on the call)</span></label>
        <input id="callprep-name" type="text" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
      </div>
      {!expanded ? <Button type="button" variant="ghost" className="callprep-expand" onClick={() => setExpanded(true)}><Plus size={16} />Answer a few more questions <span className="callprep-optional">(optional)</span></Button> : <div className="callprep-extras">
        {callPrepExtraQuestions.map((q) => <div className="callprep-field" key={q.id}>
          <label htmlFor={`callprep-extra-${q.id}`}>{q.label}</label>
          <textarea id={`callprep-extra-${q.id}`} value={extras[q.id] ?? ""} maxLength={2000} rows={3} onChange={(e) => setExtras({ ...extras, [q.id]: e.target.value })} />
        </div>)}
      </div>}
      {state === "error" && <p role="alert">That didn't send. Please try again.</p>}
      <Button type="submit" className="practice-next px-6" disabled={!hasAnything || state === "sending" || state === "sent"}>{state === "sending" || state === "sent" ? "Sending…" : "Send to Mystic"}</Button>
    </form>
  </section>;
}

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return <Button type="button" variant="ghost" className="callprep-choice" aria-pressed={selected} data-selected={selected} onClick={onClick}><span className="callprep-check" aria-hidden="true"><Check size={13} /></span>{children}</Button>;
}

function JoinButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return <>
    <Button type="button" className="practice-next" onClick={() => {
      const link = getNextCall().link;
      track("callprep_join_tapped", { outcome: link ? "zoom_opened" : "check_back" });
      if (link) window.open(link, "_blank", "noopener,noreferrer");
      else setOpen(true);
    }}>Join call <ArrowRight size={17} /></Button>
    {open && <div className="callprep-modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
      <div className="callprep-modal" role="dialog" aria-modal="true" aria-labelledby="callprep-modal-title" onClick={(e) => e.stopPropagation()}>
        <Button type="button" variant="ghost" size="icon" className="callprep-modal-close" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></Button>
        <h3 id="callprep-modal-title">{getNextCall().pending ? "Next call coming soon." : "Almost time."}</h3>
        <p>{getNextCall().pending ? getNextCall().label : "Check back on this page closer to the call for this link to become available."}</p>
        {getNextCall().pending && <Link to="/live" search={{ v: "quiet" }}>Subscribe for the next call</Link>}
      </div>
    </div>}
  </>;
}
