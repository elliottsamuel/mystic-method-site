import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema } from "@/lib/live";
import { useNextCall } from "@/hooks/use-next-call";
import { GUIDE_DEFAULT_SOURCE, guideSignupRecord, HOLIDAY_GUIDE_URL } from "@/lib/guide";
import { sendHolidayGuide } from "@/lib/guide-email.functions";
import { optOutIfOwner, track, visitSource } from "@/lib/track";
import logo from "@/assets/mystic-wordmark.png";
import "@/guide.css";

function guideSource() { return visitSource() ?? GUIDE_DEFAULT_SOURCE; }

export const Route = createFileRoute("/guide")({
  head: () => ({ meta: [
    { title: "Free Holiday Marketing Guide | The Mystic Method" },
    { name: "description", content: "Create holiday marketing you’re excited about with Mystic’s 5-step guide to authenticity and best practices from a 25-year career in marketing and product development." },
    { property: "og:title", content: "Your Free Holiday Marketing Guide" },
    { property: "og:description", content: "Create holiday marketing you’re excited about. Five simple steps to help you get more attention and more business over the holidays." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: GuidePage,
});

function GuideHeader() {
  return <header className="guide-header">
    <Link to="/" aria-label="The Mystic Method home"><img className="guide-logo" src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link>
  </header>;
}

function GuidePage() {
  const call = useNextCall();
  const welcome = useServerFn(sendHolidayGuide);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ready">("idle");
  const [delivery, setDelivery] = useState<"sending" | "sent" | "failed">("sending");
  const [error, setError] = useState("");
  const successHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { track("guide_page_view", { source: guideSource() }, true); }, []);
  useEffect(() => { if (status === "ready") successHeading.current?.focus({ preventScroll: true }); }, [status]);

  const deliver = async (address: string) => {
    setDelivery("sending");
    try {
      const result = await welcome({ data: { email: address } });
      setDelivery(result.sent ? "sent" : "failed");
      track("guide_email_delivery", { sent: result.sent });
    } catch {
      setDelivery("failed");
      track("guide_email_delivery", { sent: false });
    }
  };

  const join = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "saving") return;
    const parsed = liveEmailSchema.safeParse(email);
    if (!parsed.success) {
      setError("Please enter a valid email address.");
      track("guide_signup_error", { reason: "invalid_email" });
      return;
    }

    optOutIfOwner(parsed.data);
    setStatus("saving");
    setError("");
    track("guide_signup_started", { source: "guide", channel: guideSource() });
    try {
      const { error: signupError } = await supabase.from("waitlist_signups").insert(guideSignupRecord(parsed.data));
      if (signupError && signupError.code !== "23505") throw signupError;
      const normalized = parsed.data.toLowerCase();
      setEmail(normalized);
      try { localStorage.setItem("mm-email", normalized); } catch { /* Optional convenience only. */ }
      track("signup_completed", { source: "guide", channel: guideSource(), variant: "holiday-guide", returning: signupError?.code === "23505" });
      setStatus("ready");
      scrollTo({ top: 0 });
      void deliver(normalized);
    } catch {
      setError("We couldn’t save your email. Please try again.");
      setStatus("idle");
      track("guide_signup_error", { reason: "save_failed" });
    }
  };

  if (status === "ready") return <main className="guide-page">
    <div className="guide-shell">
      <GuideHeader />
      <section className="guide-success" aria-labelledby="guide-ready-title">
        <h1 id="guide-ready-title" ref={successHeading} tabIndex={-1} className="guide-title">Your guide<br /><em>is ready.</em></h1>
        <p className="guide-success-lede">Follow the 5 simple steps outlined in this guide to help you get more attention and more business over the holidays.</p>
        <a className="guide-primary" href={HOLIDAY_GUIDE_URL} target="_blank" rel="noopener noreferrer" data-track="guide_opened" onClick={() => track("guide_opened", { channel: guideSource() })}>Read the free guide <ArrowUpRight size={19} /></a>
        <p className="guide-delivery" role="status">
          {delivery === "sending" ? "I’m emailing you a copy now." : delivery === "sent" ? "I’ve also sent a copy to your inbox." : "The email copy couldn’t be sent, but your guide is ready here."}
        </p>
        {delivery === "failed" && <button type="button" className="guide-retry" onClick={() => void deliver(email)}>Try sending the email again</button>}

        <aside className="guide-call-card" aria-label="Your next free live call">
          <p className="guide-kicker">Free live call</p>
          {call.pending ? <>
            <h2 className="guide-call-title">The next free call will be announced soon.</h2>
            <p className="guide-call-time">You’re on the list, so you’ll be among the first to know.</p>
          </> : <>
            <h2 className="guide-call-title">How to get more business over the holidays.</h2>
            <p className="guide-call-time">Join Mystic on {call.shortLabel}.<br />Details and the Zoom link will be sent to your email before the call.</p>
          </>}
        </aside>
      </section>
    </div>
  </main>;

  return <main className="guide-page">
    <div className="guide-shell">
      <GuideHeader />
      <div className="guide-main">
        <section className="guide-copy" aria-labelledby="guide-title">
          <h1 id="guide-title" className="guide-title">Get the <em>5-step holiday marketing guide.</em></h1>
          <p className="guide-lede">Create an authentic campaign that helps bring in business—on a minimal budget.</p>
          <ul className="guide-benefits">
            <li><span><strong>Find your direction.</strong> Follow a simple, 5-step creative framework.</span></li>
            <li><span><strong>Make more of what you have.</strong> Explore marketing ideas for a minimal budget.</span></li>
            <li><span><strong>Make it your own.</strong> Find an approach that feels like you—not a script to copy.</span></li>
          </ul>
          <p className="guide-author"><strong>By Mystic</strong> · 25-year ad industry veteran, Stanford lecturer, and founder of The Mystic Method.</p>
          <form className="guide-form" onSubmit={join} noValidate>
            <div className="guide-field">
              <label htmlFor="guide-email" className="guide-sr-only">Your email address</label>
              <input className="guide-input" id="guide-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="Your email address" value={email} onChange={event => { setEmail(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "guide-error" : "guide-fineprint"} disabled={status === "saving"} required />
              <Button className="guide-submit" type="submit" disabled={status === "saving"} data-track="guide_signup">
                {status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Sending…</> : <>Send me the free guide <ArrowRight size={18} /></>}
              </Button>
            </div>
            {error && <p className="guide-error" id="guide-error" role="alert">{error}</p>}
            <p className="guide-fineprint" id="guide-fineprint">Free instant access, plus a link in your inbox. You’ll also receive notes and call invitations from The Mystic Method. Unsubscribe anytime.</p>
          </form>
        </section>

        <div className="guide-cover-wrap" aria-hidden="true">
          <div className="guide-cover">
            <p className="guide-cover-brand">A Mystic’s guide to holiday marketing</p>
            <div className="guide-cover-five">5</div>
            <p className="guide-cover-title">steps to a campaign only you could create</p>
            <p className="guide-cover-foot">Minimal budget · Maximum you</p>
          </div>
        </div>
      </div>
    </div>
  </main>;
}
