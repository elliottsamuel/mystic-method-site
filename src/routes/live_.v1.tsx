import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, AudioLines, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from "@/lib/live";
import { sendLiveWelcome } from "@/lib/live-email.functions";
const NEXT_FREE_CALL = "Thursday, Nov 5, noon PST";
const NEXT_CALL_LABEL = "Thursday, November 5, 2026 at noon PST";
import { optOutIfOwner, track, visitSource } from "@/lib/track";
import scenery from "@/assets/live-lake.jpg";
import portrait from "@/assets/mystic-showcase-portrait.jpeg.asset.json";
import meditation from "@/assets/taste-of-kumara.mp3.asset.json";
import "@/live.css";

/** Untagged /live visits come from the Instagram bio link. */
function liveSource() { return visitSource() ?? "ig-bio"; }

export const Route = createFileRoute("/live_/v1")({
  validateSearch: (search: Record<string, unknown>): { v: "quiet" | "founder" } => ({
    v: search["v"] === "founder" ? "founder" : "quiet",
  }),
  head: () => ({ meta: [
    { title: "Live Page, Version 1 | The Mystic Method" },
    { name: "robots", content: "noindex" },
    { name: "description", content: `Version 1 of the live call page. Good design solves meaningful problems. Learn design thinking and The Mystic Method with Mystic, who has taught at Stanford University. Free call ${NEXT_CALL_LABEL}.` },
    { property: "og:title", content: "Do you want to improve the design in your business?" },
    { property: "og:description", content: `Learn a 5-step process for designing better stuff. Bring a design challenge and find an inspired path forward on a free call with Mystic.` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LivePage,
});

type SignupBlockProps = {
  idPrefix: string;
  email: string;
  status: "idle" | "saving" | "ready";
  error: string;
  onEmail: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
};

function SignupBlock({ idPrefix, email, status, error, onEmail, onSubmit }: SignupBlockProps) {
  return <>
    <div className="live-call"><strong>{NEXT_CALL_LABEL}</strong><span>Learn The Mystic Method for free</span></div>
    <form className="live-form" onSubmit={onSubmit} noValidate>
      <label htmlFor={`${idPrefix}-email`}>Your email address</label>
      <input id={`${idPrefix}-email`} name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="you@example.com" value={email} onChange={event => onEmail(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${idPrefix}-error` : `${idPrefix}-promise`} disabled={status === "saving"} required />
      {error && <p className="live-error" id={`${idPrefix}-error`} role="alert">{error}</p>}
      <Button type="submit" className="live-submit" disabled={status === "saving"} data-track="live_join">{status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Saving your place…</> : <>Join the free call <ArrowRight size={18} /></>}</Button>
    </form>
    <p className="live-promise" id={`${idPrefix}-promise`}>I’ll send you the call details. And a free {MEDITATION_MINUTES}-minute guided relaxation meditation is yours to listen to right now.</p>
    <p className="live-consent">You’ll also receive updates from Mystic. Unsubscribe anytime.</p>
  </>;
}

function LivePage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ready">("idle");
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<"sending" | "sent" | "failed">("sending");
  const welcome = useServerFn(sendLiveWelcome);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const milestones = useRef(new Set<number>());
  const variant = "design-thinking";
  useEffect(() => {
    track("live_invitation_viewed", { archive: "v1",  variant, source: liveSource() }, true);
  }, [variant]);
  useEffect(() => { if (status === "ready") successHeading.current?.focus({ preventScroll: true }); }, [status]);

  const deliver = async (address: string) => {
    setDelivery("sending");
    try {
      const result = await welcome({ data: { email: address, source: liveSource(), device: innerWidth < 768 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop", referrer: document.referrer ? new URL(document.referrer).hostname : "" } });
      setDelivery(result.sent ? "sent" : "failed");
      track("live_email_delivery", { sent: result.sent });
    } catch { setDelivery("failed"); track("live_email_delivery", { sent: false }); }
  };
  const join = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "saving") return;
    const parsed = liveEmailSchema.safeParse(email);
    if (!parsed.success) { setError("Please enter a valid email address."); track("live_signup_error", { reason: "invalid_email" }); return; }
    optOutIfOwner(parsed.data);
    setStatus("saving"); setError("");
    track("live_signup_started", { variant });
    try {
      const { error: signupError } = await supabase.from("waitlist_signups").insert(liveSignupRecord(parsed.data));
      if (signupError && signupError.code !== "23505") throw signupError;
      try { localStorage.setItem("mm-email", parsed.data.toLowerCase()); } catch { /* Optional convenience only. */ }
      track("signup_completed", { source: "live", channel: liveSource(), variant, returning: signupError?.code === "23505" });
      setStatus("ready");
      void deliver(parsed.data);
    } catch { setError("We couldn’t save your email. Please try again."); setStatus("idle"); track("live_signup_error", { reason: "save_failed" }); }
  };


  return <main className="live-page live-showcase">
    <Link to="/live/history" className="live-archive-back">Back</Link>
    <img className="live-scenery" src={scenery} alt="" width={1920} height={1280} fetchPriority="high" />
    <div className="live-veil" aria-hidden="true" />
    <header className="live-header"><Link to="/" className="live-brand">The Mystic Method</Link><span className="live-edition">A better way to design</span></header>
    <section className="live-content" aria-label={status === "ready" ? "Your meditation and live call" : "Join the free live call"}>
      {status !== "ready" ? <>
        <p className="live-eyebrow">For those doing their life’s work…</p>
        <h1 className="live-showcase-title">Do you want to improve the design <em>in your business?</em></h1>
        <p className="live-intro">Whether it’s your website, your products or your overall aesthetic, producing better quality design isn’t about hiring better designers. <strong>It’s about improving your design process.</strong></p>
        <p className="live-alignment"><strong>Learn a 5-step process.</strong><br /><em>For designing better stuff.</em></p>
        <SignupBlock idPrefix="live" email={email} status={status} error={error} onEmail={value => { setEmail(value); setError(""); }} onSubmit={join} />
        <section className="live-story" aria-labelledby="live-story-title">
          <div className="live-host"><img src={portrait.url} alt="Mystic, smiling outdoors" width={112} height={112} loading="eager" /><div><strong>Hi, I’m Mystic.</strong><span>25 years in design. A simpler way forward.</span></div></div>
          <h2 id="live-story-title">I wanted to be<br /><em>a better designer, too.</em></h2>
          <p>Good design isn’t simply the result of having the right set of skills. <strong>It’s the result of using a well-designed process for producing your best work.</strong></p>
          <p>Through my design career, I created a simple process to support creative people across a variety of disciplines in doing their best work. I’ve used it to help lead design at some of the biggest companies in the world, and I’ve taught my approach at Stanford University.</p>
          <p>The Mystic Method distills that approach into a simple 5-step process that you can learn in under an hour. Because the best approaches are also the ones that are the easiest to grasp.</p>
        </section>
        <section className="live-agenda" aria-labelledby="live-agenda-title">
          <p className="live-eyebrow">A free call. A useful new perspective.</p>
          <h2 id="live-agenda-title">Make the work<br /><em>mean something.</em></h2>
          <ol>
            <li><span>01</span><div><h3>Find a meaningful problem.</h3><p>Bring a design challenge you’re working on right now.</p></div></li>
            <li><span>02</span><div><h3>Explore before you execute.</h3><p>See how a simple design-thinking process opens up stronger possibilities.</p></div></li>
            <li><span>03</span><div><h3>Create from inspiration.</h3><p>Learn The Mystic Method and get your creative juices flowing in the right direction.</p></div></li>
          </ol>
        </section>
        <section className="live-closing" aria-label="Save your place"><h2>Bring an idea.<br /><em>Find an inspired path forward.</em></h2><SignupBlock idPrefix="live-bottom" email={email} status={status} error={error} onEmail={value => { setEmail(value); setError(""); }} onSubmit={join} /><p className="live-program-link"><strong>Want to put the process into practice?</strong> <Link to="/daa">Design an App in 5 Weeks.</Link> I’ll answer questions about this program at the end of the call.</p></section>
      </> : <div className="live-listen">
        <AudioLines size={30} strokeWidth={1.3} aria-hidden="true" />
        <h2 ref={successHeading} tabIndex={-1}>Take five.<br /><em>You’re in.</em></h2>
        <p className="live-intro">Nothing to figure out right now.<br />Just get comfortable and listen.</p>
        <audio className="live-audio" controls preload="metadata" src={meditation.url} aria-label="Five-minute guided relaxation meditation"
          onPlay={() => track("live_meditation_started", {}, true)} onPause={() => track("live_meditation_paused")}
          onEnded={() => track("live_meditation_completed", {}, true)}
          onTimeUpdate={event => { const audio = event.currentTarget; if (!Number.isFinite(audio.duration) || audio.duration <= 0) return; for (const percent of [25, 50, 75]) { if (audio.currentTime / audio.duration >= percent / 100 && !milestones.current.has(percent)) { milestones.current.add(percent); track("live_meditation_progress", { percent }); } } }} />
        <div className="live-call"><strong>Your next live call with Mystic</strong><span>{NEXT_FREE_CALL}</span></div>
        <p className="live-promise"><Link to="/daa">Design an App in 5 Weeks</Link> is my upcoming program. I’ll answer questions about this program at the end of the call.</p>
        <p className="live-promise" role="status">{delivery === "sent" ? "The call details and your meditation link are on their way to your inbox." : delivery === "sending" ? "Your place is saved. Sending your call details…" : "Your place is saved, but the email couldn’t be delivered. You can still listen here and find the call details below."}</p>
        <div className="live-success-links">
          <Button asChild className="live-submit"><Link to="/callprep" data-track="live_call_preparation">Prepare for the call <ArrowRight size={18} /></Link></Button>
          {delivery === "failed" && <Button variant="link" className="live-text-link" onClick={() => void deliver(email)}>Try sending the email again</Button>}
          <Link className="live-text-link" to="/relax" data-track="live_meditation_page">Open the meditation page</Link>
        </div>
      </div>}
    </section>
    <footer className="live-footer"><Link to="/" data-track="live_home_link">mysticmethod.com</Link></footer>
  </main>;
}