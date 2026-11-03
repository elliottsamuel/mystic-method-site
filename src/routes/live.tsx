import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, AudioLines, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from "@/lib/live";
import { sendLiveWelcome } from "@/lib/live-email.functions";
import { NEXT_FREE_CALL } from "@/lib/practice";
import { NEXT_CALL_LABEL } from "@/lib/callprep";
import { optOutIfOwner, track, visitSource } from "@/lib/track";
import scenery from "@/assets/live-lake.jpg";
import portrait from "@/assets/mystic-showcase-portrait.jpeg.asset.json";
import meditation from "@/assets/taste-of-kumara.mp3.asset.json";
import "@/live.css";

export const Route = createFileRoute("/live")({
  validateSearch: (search: Record<string, unknown>): { v: "quiet" | "founder" } => ({
    v: search["v"] === "founder" ? "founder" : "quiet",
  }),
  head: () => ({ meta: [
    { title: "Are You Working Too Hard | The Mystic Method Free Call" },
    { name: "description", content: `Doing meaningful work but not seeing the results you want? Learn The Mystic Method: clarify your direction, see a path and find creative ways through barriers. Free call ${NEXT_CALL_LABEL}.` },
    { property: "og:title", content: "Are You Working Too Hard—The Mystic Method" },
    { property: "og:description", content: `The next level isn’t about working harder. Bring a challenge and explore a new, inspired way forward with Mystic. Free live call ${NEXT_CALL_LABEL}.` },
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
  const variant = "energetic-alignment";
  useEffect(() => {
    track("live_invitation_viewed", { variant, source: visitSource() ?? "direct" }, true);
  }, [variant]);
  useEffect(() => { if (status === "ready") successHeading.current?.focus({ preventScroll: true }); }, [status]);

  const deliver = async (address: string) => {
    setDelivery("sending");
    try {
      const result = await welcome({ data: { email: address } });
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
      track("signup_completed", { source: "live", variant, returning: signupError?.code === "23505" });
      setStatus("ready");
      void deliver(parsed.data);
    } catch { setError("We couldn’t save your email. Please try again."); setStatus("idle"); track("live_signup_error", { reason: "save_failed" }); }
  };


  return <main className="live-page live-showcase">
    <img className="live-scenery" src={scenery} alt="" width={1920} height={1280} fetchPriority="high" />
    <div className="live-veil" aria-hidden="true" />
    <header className="live-header"><Link to="/" className="live-brand">The Mystic Method</Link><span className="live-edition">A new way forward</span></header>
    <section className="live-content" aria-label={status === "ready" ? "Your meditation and live call" : "Join the free live call"}>
      {status !== "ready" ? <>
        <p className="live-eyebrow">For ambitious people doing meaningful work</p>
        <h1 className="live-showcase-title">You’re working<br /><em>too hard.</em></h1>
        <p className="live-intro">You’re putting so much into your work. But the results aren’t quite there—or you’re ready for what’s next, without knowing how to get there.</p>
        <p className="live-alignment">The key isn’t more hard work.<br /><strong>It’s energetic alignment.</strong></p>
        <div className="live-call"><strong>{NEXT_CALL_LABEL}</strong><span>Free on Zoom · Learn The Mystic Method with Mystic</span></div>
        <form className="live-form" onSubmit={join} noValidate>
          <label htmlFor="live-email">Your email address</label>
          <input id="live-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="you@example.com" value={email} onChange={event => { setEmail(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "live-error" : "live-promise"} disabled={status === "saving"} required />
          {error && <p className="live-error" id="live-error" role="alert">{error}</p>}
          <Button type="submit" className="live-submit" disabled={status === "saving"} data-track="live_join">{status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Saving your place…</> : <>Join the free call <ArrowRight size={18} /></>}</Button>
        </form>
        <p className="live-promise" id="live-promise">I’ll send you the call details. And a free {MEDITATION_MINUTES}-minute guided relaxation meditation is yours to listen to right now.</p>
        <p className="live-consent">You’ll also receive updates from Mystic. Unsubscribe anytime.</p>
        <section className="live-story" aria-labelledby="live-story-title">
          <div className="live-host"><img src={portrait.url} alt="Mystic, smiling outdoors" width={112} height={112} loading="eager" /><div><strong>Hi, I’m Mystic.</strong><span>Creative leader. Designer. Following my bliss.</span></div></div>
          <h2 id="live-story-title">A different way<br /><em>to do your best work.</em></h2>
          <p>I developed The Mystic Method over 25 years as a creative leader. It’s an approach that helped me build startups, create messaging campaigns that went around the world, and shape product experiences that reached millions.</p>
          <p>At 47, I stepped away from a senior corporate career to explore what success could feel like on my own terms. It made something clear: <strong>where you put your energy matters more than how hard you push.</strong></p>
          <p>The Mystic Method is a simple 5-step approach to bringing meaningful work into the world. It helps you focus on the things that matter most—so your energy serves your vision, instead of getting lost in the grind.</p>
        </section>
        <section className="live-agenda" aria-labelledby="live-agenda-title">
          <p className="live-eyebrow">Less pushing. More possibility.</p>
          <h2 id="live-agenda-title">Find your<br /><em>way forward.</em></h2>
          <ol>
            <li><span>01</span><div><h3>Clarify where you’re going.</h3><p>See what your next level of success could look like—and what makes it meaningful to you.</p></div></li>
            <li><span>02</span><div><h3>See a path to get there.</h3><p>Discover possibilities you haven’t considered, and know where to put your focus.</p></div></li>
            <li><span>03</span><div><h3>Find a creative way through.</h3><p>Explore a new, inspired approach to whatever barriers are standing in your way.</p></div></li>
          </ol>
        </section>
        <section className="live-closing" aria-label="Save your place"><h2>Bring a challenge.<br /><em>Find a new way through.</em></h2><p>Join a free call to learn The Mystic Method. Bring something you’re navigating in your life or work—a decision, a stuck project, or a next chapter you can’t quite see yet.</p><p>You don’t need to have it figured out. That’s what we’ll explore together.</p><Button className="live-submit" onClick={returnToSignup}>Join the free call <ArrowRight size={18} /></Button><p className="live-consent">{NEXT_CALL_LABEL}</p></section>
      </> : <div className="live-listen">
        <AudioLines size={30} strokeWidth={1.3} aria-hidden="true" />
        <h2 ref={successHeading} tabIndex={-1}>Take five.<br /><em>You’re in.</em></h2>
        <p className="live-intro">Nothing to figure out right now.<br />Just get comfortable and listen.</p>
        <audio className="live-audio" controls preload="metadata" src={meditation.url} aria-label="Five-minute guided relaxation meditation"
          onPlay={() => track("live_meditation_started", {}, true)} onPause={() => track("live_meditation_paused")}
          onEnded={() => track("live_meditation_completed", {}, true)}
          onTimeUpdate={event => { const audio = event.currentTarget; if (!Number.isFinite(audio.duration) || audio.duration <= 0) return; for (const percent of [25, 50, 75]) { if (audio.currentTime / audio.duration >= percent / 100 && !milestones.current.has(percent)) { milestones.current.add(percent); track("live_meditation_progress", { percent }); } } }} />
        <div className="live-call"><strong>Your next live call with Mystic</strong><span>{NEXT_FREE_CALL}</span></div>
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