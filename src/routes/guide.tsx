import { createFileRoute } from "@tanstack/react-router";
import shareImage from "@/assets/guide/market-like-a-mystic-share.jpg.asset.json";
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
import book from "@/assets/guide/market-like-a-mystic-turquoise-book.png.asset.json";
import "@/guide.css";

const SHARE_IMAGE = `https://mysticmethod.com${shareImage.url}`;
function guideSource() { return visitSource() ?? GUIDE_DEFAULT_SOURCE; }

export const Route = createFileRoute("/guide")({
  head: () => ({ meta: [
    { title: "Market like a Mystic | A Free Marketing Guide for Artists" },
    { name: "description", content: "A free guide to marketing your art in ways that agree with your sensibilities. Find your own approach with Mystic." },
    { property: "og:title", content: "Market like a Mystic—a Free Guide for Artists" },
    { property: "og:description", content: "The next big thing in marketing? You, being yourself. Market your art without a corporate personality transplant." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://mysticmethod.com/guide" },
    { property: "og:image", content: SHARE_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "Market like a Mystic: a free marketing guide for artists, shown as a turquoise book." },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: "Market like a Mystic—a Free Guide for Artists" },
    { name: "twitter:description", content: "The next big thing in marketing? You, being yourself. Market your art without a corporate personality transplant." },
    { name: "twitter:image", content: SHARE_IMAGE },
  ], links: [{ rel: "canonical", href: "https://mysticmethod.com/guide" }] }),
  component: GuidePage,
});

function GuideHeader() {
  return <header className="guide-header"><span>A guide for artists</span><span>By Mystic / Free</span></header>;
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
        <p className="guide-success-lede">Your next big marketing idea starts with you. Find your own approach to getting your work noticed—without becoming someone else.</p>
        <Button asChild className="guide-primary"><a href={HOLIDAY_GUIDE_URL} target="_blank" rel="noopener noreferrer" data-track="guide_opened" onClick={() => track("guide_opened", { channel: guideSource() })}>Read Market like a Mystic <ArrowUpRight size={19} /></a></Button>
        <p className="guide-delivery" role="status">
          {delivery === "sending" ? "I’m emailing you a copy now." : delivery === "sent" ? "I’ve also sent a copy to your inbox." : "The email copy couldn’t be sent, but your guide is ready here."}
        </p>
        {delivery === "failed" && <Button variant="link" type="button" className="guide-retry" onClick={() => void deliver(email)}>Try sending the email again</Button>}

        <aside className="guide-call-card" aria-label="Your next free live call">
          <p className="guide-kicker">Free live call</p>
          {call.pending ? <>
            <h2 className="guide-call-title">The next free call will be announced soon.</h2>
            <p className="guide-call-time">You’re on the list, so you’ll be among the first to know.</p>
          </> : <>
            <h2 className="guide-call-title">How to get more business over the holidays.</h2>
            <p className="guide-call-time">{call.shortLabel}<br /><br />Details and the Zoom link will be sent to your email before the call.</p>
          </>}
        </aside>
      </section>
    </div>
  </main>;

  return <main className="guide-page">
    <section className="guide-hero" aria-labelledby="guide-title">
      <GuideHeader />
      <div className="guide-hero-copy">
        <p className="guide-overline">A rather grand introduction to</p>
        <h1 id="guide-title">Market like<br /><em className="guide-hero-article">a</em> <em>Mystic.</em></h1>
      </div>
      <figure className="guide-book"><img src={book.url} alt="Market like a Mystic: a turquoise clothbound book with oversized yellow lettering, a chrome sculpture and a yellow block." width={1472} height={1104} fetchPriority="high" /><figcaption>A small guide. A potentially enormous shift.</figcaption></figure>
    </section>
    <div className="guide-strip"><p>The next big thing in marketing? <em>You, being yourself.</em></p></div>
    <div className="guide-main">
        <section className="guide-copy" aria-labelledby="guide-offer-title">
          <p className="guide-kicker">For artists. Not marketing departments.</p>
          <h2 id="guide-offer-title">Make yourself known.<br /><em>Still feel like yourself.</em></h2>
          <p className="guide-lede">A free guide to marketing your art in ways that agree with your sensibilities. Not a script to copy. A new way to find your own approach.</p>
          <ul className="guide-benefits">
            <li>See marketing as an extension of your creativity.</li>
            <li>Find the people who will value what you make.</li>
            <li>Show up in a way that actually feels like you.</li>
          </ul>
          <form className="guide-form" onSubmit={join} noValidate>
            <div className="guide-field">
              <label htmlFor="guide-email" className="guide-sr-only">Your email address</label>
              <input className="guide-input" id="guide-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="Your email address" value={email} onChange={event => { setEmail(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "guide-error" : "guide-fineprint"} disabled={status === "saving"} required />
              <Button className="guide-submit" type="submit" disabled={status === "saving"} data-track="guide_signup">
                {status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Sending…</> : <>Get the free guide <ArrowRight size={18} /></>}
              </Button>
            </div>
            {error && <p className="guide-error" id="guide-error" role="alert">{error}</p>}
            <p className="guide-fineprint" id="guide-fineprint">Free access + occasional notes from Mystic. Unsubscribe anytime.</p>
          </form>
          <p className="guide-author"><strong>By Mystic</strong> · 25 years in marketing and product development, named inventor on 100+ patents, and founder of The Mystic Method.</p>
          <p className="guide-aside"><span className="guide-aside-line">No corporate personality</span> <span>transplant required.</span></p>
        </section>
    </div>
  </main>;
}
