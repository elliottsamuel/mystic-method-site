import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, AudioLines, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from "@/lib/live";
import { sendLiveWelcome } from "@/lib/live-email.functions";
import { NEXT_FREE_CALL } from "@/lib/practice";
import { optOutIfOwner, track, visitSource } from "@/lib/track";
import scenery from "@/assets/live-lake.jpg";
import meditation from "@/assets/taste-of-kumara.mp3.asset.json";
import "@/live.css";

export const Route = createFileRoute("/live")({
  head: () => ({ meta: [
    { title: "Join Mystic Live | The Mystic Method" },
    { name: "description", content: "A little room for a new perspective. Join a free live call with Mystic and receive a five-minute guided relaxation meditation immediately." },
    { property: "og:title", content: "Join Mystic Live—The Mystic Method" },
    { property: "og:description", content: "Join a free live call with Mystic. Take five minutes for yourself with a guided relaxation meditation, ready right now." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LivePage,
});

function LivePage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ready">("idle");
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<"sending" | "sent" | "failed">("sending");
  const welcome = useServerFn(sendLiveWelcome);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const milestones = useRef(new Set<number>());
  // Copy variants: "quiet" is the default; the original founder copy stays available at ?v=founder.
  const [fromNewsletter, setFromNewsletter] = useState<boolean | null>(null);
  useEffect(() => {
    const variant = new URLSearchParams(window.location.search).get("v") === "founder" ? "founder" : "quiet";
    setFromNewsletter(variant === "quiet");
    track("live_invitation_viewed", { variant, source: visitSource() ?? "direct" }, true);
  }, []);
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
    track("live_signup_started");
    try {
      const { error: signupError } = await supabase.from("waitlist_signups").insert(liveSignupRecord(parsed.data));
      if (signupError && signupError.code !== "23505") throw signupError;
      try { localStorage.setItem("mm-email", parsed.data.toLowerCase()); } catch { /* Optional convenience only. */ }
      track("signup_completed", { source: "live", returning: signupError?.code === "23505" });
      setStatus("ready");
      void deliver(parsed.data);
    } catch { setError("We couldn’t save your email. Please try again."); setStatus("idle"); track("live_signup_error", { reason: "save_failed" }); }
  };

  return <main className="live-page">
    <img className="live-scenery" src={scenery} alt="" width={1920} height={1280} fetchPriority="high" />
    <div className="live-veil" aria-hidden="true" />
    <header className="live-header"><h1 className="live-brand">The Mystic Method</h1></header>
    <section className="live-content" style={status !== "ready" && fromNewsletter === null ? { opacity: 0 } : { opacity: 1, transition: "opacity 240ms ease" }} aria-label={status === "ready" ? "Your meditation and live call" : "Join the free live call"}>
      {status !== "ready" ? <>
        {fromNewsletter ? <>
          <p className="live-eyebrow">A free live call with Mystic</p>
          <h2>A quieter way<br /><em>to move forward.</em></h2>
          <p className="live-intro">Not everything worth knowing comes from thinking harder.</p>
          <p className="live-personal">Join me for a live session on listening to a different kind of intelligence, and letting it guide you.</p>
          <div className="live-call"><strong>Join me for The Mystic Method.</strong><span>{NEXT_FREE_CALL} · Free on Zoom</span></div>
        </> : <>
          <p className="live-eyebrow">A free live call with Mystic</p>
          <h2>A little room for<br /><em>something different.</em></h2>
          <p className="live-intro">You can build a successful life and still feel like something is missing.</p>
          <p className="live-personal">I know that place. After decades of chasing success, it took my career falling apart to see what had been driving me. It changed the way I live.<br />I’d like to share a different approach with you.</p>
          <div className="live-call"><strong>Join me for The Mystic Method.</strong><span>{NEXT_FREE_CALL} · Free</span></div>
        </>}
        <form className="live-form" onSubmit={join} noValidate>
          <label htmlFor="live-email">Your email address</label>
          <input id="live-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="you@example.com" value={email} onChange={event => { setEmail(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "live-error" : "live-promise"} disabled={status === "saving"} required />
          {error && <p className="live-error" id="live-error" role="alert">{error}</p>}
          <Button type="submit" className="live-submit" disabled={status === "saving"} data-track="live_join">{status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Saving your place…</> : <>Join the free call <ArrowRight size={18} /></>}</Button>
        </form>
        <p className="live-promise" id="live-promise">I’ll send you the call details. And a free {MEDITATION_MINUTES}-minute guided relaxation meditation is yours to listen to right now.</p>
        <p className="live-consent">You’ll also receive updates from Mystic. Unsubscribe anytime.</p>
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