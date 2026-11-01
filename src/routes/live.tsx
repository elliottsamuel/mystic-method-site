import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, AudioLines, CircleHelp, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LivePresenterDialog } from "@/components/live-presenter-dialog";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from "@/lib/live";
import { sendLiveWelcome } from "@/lib/live-email.functions";
import { NEXT_FREE_CALL } from "@/lib/practice";
import { SHOWCASE_DURATION_MINUTES, SHOWCASE_PRESENTER_COUNT, SHOWCASE_VARIANT } from "@/lib/live-showcase";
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
    { title: "Learn How to Talk About Your Work | Mystic Live" },
    { name: "description", content: "A corporate career. A leap of faith. A more authentic next chapter. Hear Mystic’s story and learn how to talk about your work on Monday, November 2 at 10:00 a.m. Pacific Time. Free, live, one hour." },
    { property: "og:title", content: "Learn How to Talk About Your Work—Mystic Live" },
    { property: "og:description", content: "Hear what happened when Mystic left a senior corporate career to follow his bliss. A free one-hour story, showcase and workshop on Monday, November 2 at 10:00 a.m. Pacific Time." },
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
  const [applicationOpen, setApplicationOpen] = useState(false);
  const welcome = useServerFn(sendLiveWelcome);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const milestones = useRef(new Set<number>());
  const variant = SHOWCASE_VARIANT;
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

  const openApplication = () => { setApplicationOpen(true); track("live_presenter_application_opened", { variant }); };
  const returnToSignup = () => { document.getElementById("live-email")?.scrollIntoView({ behavior: "auto", block: "center" }); };

  return <main className="live-page live-showcase">
    <img className="live-scenery" src={scenery} alt="" width={1920} height={1280} fetchPriority="high" />
    <div className="live-veil" aria-hidden="true" />
    <header className="live-header"><Link to="/" className="live-brand">The Mystic Method</Link><span className="live-edition">A live story & showcase</span></header>
    <section className="live-content" aria-label={status === "ready" ? "Your meditation and live call" : "Join the free live call"}>
      {status !== "ready" ? <>
        <p className="live-eyebrow">For the next chapter of your working life</p>
        <h1 className="live-showcase-title">Learn how to talk<br />about <em>what you do.</em></h1>
        <p className="live-intro">But first, a story about remembering who you are.</p>
        <div className="live-host"><img src={portrait.url} alt="Mystic, smiling outdoors" width={112} height={112} fetchPriority="high" /><div><strong>Hi, I’m Mystic.</strong><span>Designer. Former art director. Following my bliss.</span></div></div>
        <p className="live-personal">Almost three years ago, at 47, I left a very senior corporate job. My career looked successful. But I didn’t feel like myself. Instead of looking for another job, I took a chance on a quieter voice:</p>
        <blockquote className="live-opening-quote">“Focus on your healing.<br />Everything is going to be okay.”</blockquote>
        <p className="live-personal">On Monday, I’m sharing what happened next—and how it changed the way I think about work, success, and what we have to offer.</p>
        <div className="live-call"><strong>Monday, November 2 · 10:00 a.m. Pacific Time</strong><span>Free on Zoom · {SHOWCASE_DURATION_MINUTES} minutes · With Mystic</span></div>
        <form className="live-form" onSubmit={join} noValidate>
          <label htmlFor="live-email">Your email address</label>
          <input id="live-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="you@example.com" value={email} onChange={event => { setEmail(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "live-error" : "live-promise"} disabled={status === "saving"} required />
          {error && <p className="live-error" id="live-error" role="alert">{error}</p>}
          <Button type="submit" className="live-submit" disabled={status === "saving"} data-track="live_join">{status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Saving your place…</> : <>Join the free call <ArrowRight size={18} /></>}</Button>
        </form>
        <p className="live-promise" id="live-promise">I’ll send you the call details. And a free {MEDITATION_MINUTES}-minute guided relaxation meditation is yours to listen to right now.</p>
        <p className="live-consent">You’ll also receive updates from Mystic. Unsubscribe anytime.</p>
        <div className="live-presenter-links"><Button variant="link" className="live-text-link" onClick={openApplication}>Presenter application <ArrowRight size={15} /></Button><Button variant="ghost" size="icon" className="live-info-button" aria-label="About presenting your work" title="About presenting your work" onClick={openApplication}><CircleHelp size={18} /></Button></div>
        <section className="live-story" aria-labelledby="live-story-title">
          <p className="live-eyebrow">A gamble on myself</p>
          <h2 id="live-story-title">What was on the other<br />side of <em>my anxiety?</em></h2>
          <p>I’d spent years in design, with a heavy emphasis on product design, and many more as an advertising art director. I knew how to create value and communicate it. But I wanted to find a way to use those skills that didn’t feel like a struggle.</p>
          <p>So I stopped working. I focused on healing. I trusted Joseph Campbell’s invitation to “follow your bliss,” even when I couldn’t see where it would lead.</p>
          <p>It wasn’t a neat, easy reinvention. Over the last couple of years, I used my savings to support my family. And yes, I’ve been scared.</p>
          <blockquote>But it brought me back to a version of myself I love. One I thought didn’t exist anymore.</blockquote>
          <p>I feel alive, awake, and connected to the present moment again. To me, that’s the greatest abundance of all. I wouldn’t trade it for the old version of success.</p>
          <p>If you’ve built an impressive career but find yourself wondering whether there’s something more authentic on the other side, I’d love to have you there.</p>
        </section>
        <section className="live-agenda" aria-labelledby="live-agenda-title">
          <p className="live-eyebrow">Our hour together</p>
          <h2 id="live-agenda-title">My story.<br /><em>Then, your work.</em></h2>
          <ol>
            <li><span>01</span><div><h3>The leap—and what came out of it</h3><p>I’ll share my journey and introduce The Mystic Method, the 5-step process for life and business that emerged from it.</p></div></li>
            <li><span>02</span><div><h3>Learn to speak about your work</h3><p>A workshop on expressing what you do, why it matters, and the story behind it—with clarity and confidence, without pretending to be someone else.</p></div></li>
            <li><span>03</span><div><h3>{SHOWCASE_PRESENTER_COUNT} people. Live coaching.</h3><p>Five people will share their work with the group. I’ll coach them on how to communicate the value of what they offer. You can learn by presenting or simply listening.</p></div></li>
          </ol>
          <div className="live-presenter-invitation"><p>Have work you’d love to share?<br /><strong>Any field. Any kind of offering.</strong></p><Button variant="outline" className="live-apply-button" onClick={openApplication}>Presenter application <ArrowRight size={16} /></Button></div>
        </section>
        <section className="live-closing" aria-label="Save your place"><h2>A different kind<br />of <em>success.</em></h2><p>A story, a new perspective, and a chance to see your own work more clearly.</p><Button className="live-submit" onClick={returnToSignup}>Join the free call <ArrowRight size={18} /></Button><p className="live-consent">Monday, November 2 · 10:00 a.m. Pacific Time</p></section>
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
    <LivePresenterDialog open={applicationOpen} onOpenChange={setApplicationOpen} />
  </main>;
}