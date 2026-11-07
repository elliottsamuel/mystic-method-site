import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, AudioLines, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from "@/lib/live";
import { sendLiveWelcome } from "@/lib/live-email.functions";
import { getNextCall } from "@/lib/call-schedule";
import { useNextCall } from "@/hooks/use-next-call";
import { activeChapter, coverProgress, holdProgress, shortCallDay, DESIGN_ELEMENTS, LIVE_CHAPTERS, scrollPercent, STEVE_JOBS_CITATION, STEVE_JOBS_QUOTE } from "@/lib/live-story";
import { optOutIfOwner, track, visitSource } from "@/lib/track";
import jobsSketch from "@/assets/live-jobs-sketch.jpg";
import portrait from "@/assets/mystic-showcase-portrait.jpeg.asset.json";
import meditation from "@/assets/taste-of-kumara.mp3.asset.json";
import "@/live.css";

/** Untagged /live visits come from the Instagram bio link. */
function liveSource() { return visitSource() ?? "ig-bio"; }

export const Route = createFileRoute("/live_/v2")({
  validateSearch: (search: Record<string, unknown>): { v: "quiet" | "founder" } => ({
    v: search["v"] === "founder" ? "founder" : "quiet",
  }),
  head: () => ({ meta: [
    { title: "Do You Like Good Design? (V2) | The Mystic Method" },
    { name: "robots", content: "noindex" },
    { name: "description", content: `Good design is table stakes. The thinking behind it is what matters. Join Mystic for a free live call on design thinking, ${getNextCall().label}.` },
    { property: "og:title", content: "Do you like good design?" },
    { property: "og:description", content: "Great, me too. But what is good design? A free live call with Mystic on the thinking behind better design." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "preload", as: "image", href: jobsSketch }] }),
  component: LivePage,
});

function LivePage() {
  const call = useNextCall();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ready">("idle");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [portraitOpen, setPortraitOpen] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const jobsRef = useRef<HTMLImageElement>(null);
  const endRef = useRef<HTMLElement>(null);
  const [delivery, setDelivery] = useState<"sending" | "sent" | "failed">("sending");
  const welcome = useServerFn(sendLiveWelcome);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const milestones = useRef(new Set<number>());
  const variant = "good-design";

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const prepare = async () => {
      const assets = Promise.allSettled([
        jobsRef.current?.decode() ?? Promise.resolve(),
        document.fonts.load('400 48px "Cormorant Infant"'),
        document.fonts.load('italic 400 48px "Cormorant Infant"'),
        document.fonts.load('600 24px "Cormorant Infant"'),
        document.fonts.load('400 16px "DM Sans"'),
      ]);
      // A failed transfer must not leave visitors trapped on the loading screen.
      await Promise.race([assets, new Promise<void>(resolve => { timeout = setTimeout(resolve, 10000); })]);
      clearTimeout(timeout);
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (!cancelled) setSceneReady(true);
    };
    void prepare();
    return () => { cancelled = true; clearTimeout(timeout); };
  }, []);

  useEffect(() => { track("live_invitation_viewed", { variant, source: liveSource() }, true); }, []);
  useEffect(() => { if (status === "ready") successHeading.current?.focus({ preventScroll: true }); }, [status]);
  useEffect(() => {
    if (!open && !portraitOpen) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setPortraitOpen(false); } };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [open, portraitOpen]);
  useEffect(() => {
    const end = endRef.current; if (!end) return undefined;
    const io = new IntersectionObserver(([entry]) => setAtEnd(Boolean(entry?.isIntersecting)));
    io.observe(end); return () => io.disconnect();
  }, [status]);

  useEffect(() => {
    const sheet = pageRef.current?.querySelector<HTMLElement>(".ls-call-sheet");
    if (!sheet) return undefined;
    const measure = () => sheet.style.setProperty("--call-height", `${sheet.offsetHeight}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(sheet); measure();
    return () => observer.disconnect();
  }, [status]);

  // Layer motion: each sheet recedes as the next one slides over it.
  useEffect(() => {
    const page = pageRef.current; if (!page) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const sheets = Array.from(page.querySelectorAll<HTMLElement>(".ls-sheet"));
      sheets.forEach((sheet, i) => {
        const next = sheets[i + 1];
        sheet.style.setProperty("--cover", next ? coverProgress(next.getBoundingClientRect().top, innerHeight).toFixed(3) : "0");
        const hold = sheet.nextElementSibling;
        if (hold?.classList.contains("ls-hold")) { const rect = hold.getBoundingClientRect(); sheet.style.setProperty("--hold", holdProgress(rect.top, rect.height, innerHeight).toFixed(3)); }
      });
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", request, { passive: true }); addEventListener("resize", request);
    return () => { removeEventListener("scroll", request); removeEventListener("resize", request); cancelAnimationFrame(frame); };
  }, [status]);

  const openFooter = () => {
    const sheets = Array.from(pageRef.current?.querySelectorAll<HTMLElement>(".ls-sheet") ?? []);
    track("live_footer_open", {
      variant,
      chapter: activeChapter(sheets.map(s => s.getBoundingClientRect().top), innerHeight),
      scroll_percent: scrollPercent(scrollY, document.documentElement.scrollHeight, innerHeight),
    });
    setOpen(true);
  };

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
      setOpen(false);
      setStatus("ready");
      scrollTo({ top: 0 });
      void deliver(parsed.data);
    } catch { setError("We couldn’t save your email. Please try again."); setStatus("idle"); track("live_signup_error", { reason: "save_failed" }); }
  };

  if (status === "ready") return <main className="live-page ls-page ls-ready">
    <section className="ls-sheet ls-paper ls-listen" aria-label="Your meditation and live call">
      <div className="ls-inner">
        <AudioLines size={30} strokeWidth={1.3} aria-hidden="true" />
        <h2 ref={successHeading} tabIndex={-1} className="ls-title">Take five.<br /><em>You’re in.</em></h2>
        <p className="ls-body">Nothing to figure out right now. Just get comfortable and listen.</p>
        <audio className="live-audio" controls preload="metadata" src={meditation.url} aria-label="Five-minute guided relaxation meditation"
          onPlay={() => track("live_meditation_started", {}, true)} onPause={() => track("live_meditation_paused")}
          onEnded={() => track("live_meditation_completed", {}, true)}
          onTimeUpdate={event => { const audio = event.currentTarget; if (!Number.isFinite(audio.duration) || audio.duration <= 0) return; for (const percent of [25, 50, 75]) { if (audio.currentTime / audio.duration >= percent / 100 && !milestones.current.has(percent)) { milestones.current.add(percent); track("live_meditation_progress", { percent }); } } }} />
        <div className="live-call"><strong>Your next live call with Mystic</strong><span>{call.shortLabel}</span></div>
        <p className="live-promise" role="status">{delivery === "sent" ? "The call details and your meditation link are on their way to your inbox." : delivery === "sending" ? "Your place is saved. Sending your call details…" : "Your place is saved, but the email couldn’t be delivered. You can still listen here and find the call details below."}</p>
        <div className="live-success-links">
          <Button asChild className="live-submit"><Link to="/callprep" data-track="live_call_preparation">Prepare for the call <ArrowRight size={18} /></Link></Button>
          {delivery === "failed" && <Button variant="link" className="live-text-link" onClick={() => void deliver(email)}>Try sending the email again</Button>}
          <Link className="live-text-link" to="/relax" data-track="live_meditation_page">Open the meditation page</Link>
          <p className="live-promise"><Link to="/daa" target="_blank" rel="noopener noreferrer">Design an App in 5 Weeks</Link> is my upcoming program. I’ll answer questions about it at the end of the call.</p>
        </div>
      </div>
    </section>
  </main>;

  return <main className="live-page ls-page" ref={pageRef} data-loading={!sceneReady} aria-busy={!sceneReady}>
    <div className={`ls-loader${sceneReady ? " is-ready" : ""}`} role={sceneReady ? undefined : "status"} aria-label={sceneReady ? undefined : "Loading The Mystic Method"} aria-hidden={sceneReady}>
      <div className="ls-loader-papers" aria-hidden="true"><i /><i /><i /></div>
      <p>The Mystic Method</p>
      <div className="ls-loader-track" aria-hidden="true"><i /></div>
    </div>
    <section className="ls-sheet ls-paper ls-question ls-fade-under" data-chapter={LIVE_CHAPTERS[0]} aria-labelledby="ls-q">
      <header className="ls-header"><Link to="/live/history" className="ls-brand ls-brand-pill" style={{ position: "fixed", top: "1rem", left: "1rem", zIndex: 60 }}>Back</Link><a href="https://mysticmethod.com" target="_blank" rel="noopener noreferrer" className="ls-brand ls-brand-pill">The Mystic Method</a></header>
      <div className="ls-inner">
        <h1 id="ls-q" className="ls-hero">Do you like <em>good design?</em></h1>
        <p className="ls-answer">Great, me too.</p>
        <p className="ls-followup">But what <em>is</em> good design?</p>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-gallery ls-jobs-sheet" data-chapter={LIVE_CHAPTERS[1]} aria-label="Steve Jobs on design">
      <div className="ls-inner ls-jobs">
        <figure className="ls-print"><img ref={jobsRef} src={jobsSketch} alt="Pencil sketch of Steve Jobs, hand on chin" width={896} height={1120} loading="eager" fetchPriority="high" /></figure>
        <blockquote className="ls-quote"><p>“{STEVE_JOBS_QUOTE}”</p><footer>{STEVE_JOBS_CITATION}</footer></blockquote>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-ink" data-chapter={LIVE_CHAPTERS[2]} aria-label="Why Apple succeeded">
      <div className="ls-inner">
        <p className="ls-statement">Apple didn’t succeed because its computers looked beautiful.</p>
        <p className="ls-statement ls-strong">It succeeded because it made personal computing feel <em>accessible.</em></p>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-kraft" data-chapter={LIVE_CHAPTERS[3]} aria-label="Good design is table stakes">
      <div className="ls-inner">
        <p className="ls-kicker">Today</p>
        <h2 className="ls-title">Good design is <em>table stakes.</em></h2>
        <p className="ls-body">For every business, and for every person bringing their gifts to the world.</p>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-paper ls-elements-sheet" data-chapter={LIVE_CHAPTERS[4]} aria-label="The classic elements of design">
      <div className="ls-inner">
        <ul className="ls-elements">{DESIGN_ELEMENTS.map((item, i) => <li key={item} style={{ ["--i" as string]: i }}>{item}</li>)}</ul>
        <p className="ls-body">These things matter.</p>
        <h2 className="ls-title">But what matters more is <em>the thinking</em> behind them.</h2>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-gallery" data-chapter={LIVE_CHAPTERS[5]} aria-labelledby="ls-hi">
      <div className="ls-inner ls-mystic">
        <button type="button" className="ls-portrait-button" aria-label="View Mystic’s portrait full screen" onClick={() => { setPortraitOpen(true); track("live_portrait_expanded"); }}>
          <img className="ls-portrait" src={portrait.url} alt="Mystic, smiling outdoors" width={220} height={220} loading="lazy" decoding="async" />
        </button>
        <h2 id="ls-hi" className="ls-title">Hi, I’m <em>Mystic.</em></h2>
        <p className="ls-body">Over 25 years as a designer, I learned that great work requires a well-designed process. So I invented one that I’ve used at some of the world’s biggest companies, and taught at Stanford University.</p>
        <p className="ls-body ls-strong">Now I want to teach it to you.</p>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-ink ls-call-sheet" data-chapter={LIVE_CHAPTERS[6]} aria-labelledby="ls-call">
      <div className="ls-inner">
        <p className="ls-kicker">Free live call · {shortCallDay(call.shortLabel).replace("10:00 a.m.", "10am")}</p>
        <h2 id="ls-call" className="ls-title">Learn a 5-step process <em>for producing your best work.</em></h2>
        <ol className="ls-agenda">
          <li><span>01</span><div><h3>Bring a design challenge.</h3><p>Something you’re working on right now.</p></div></li>
          <li><span>02</span><div><h3>Learn the process.</h3><p>See new possibilities.</p></div></li>
          <li><span>03</span><div><h3>Create from inspiration.</h3><p>Get your creative juices flowing in the right direction.</p></div></li>
        </ol>
        <p className="ls-body">Ever thought about creating your own app? <Link to="/daa" target="_blank" rel="noopener noreferrer">Today, it’s easier than ever.</Link></p>
      </div>
    </section>

    <div className="ls-ending-hold" aria-hidden="true" />

    <footer className="ls-end" ref={endRef}><Link to="/live/history" className="ls-history-link">Version history</Link></footer>

    <button type="button" className={`ls-scrim${open ? " is-open" : ""}`} aria-label="Close" tabIndex={open ? 0 : -1} aria-hidden={!open} onClick={() => setOpen(false)} />
    <aside className={`ls-dock${open ? " is-open" : ""}${atEnd && !open ? " is-raised" : ""}`} aria-label="Join the free call">
      {open
        ? <div className="ls-dock-bar">
            <div className="ls-dock-info"><strong>Free live call</strong><span>{call.shortLabel}</span></div>
            <button type="button" className="ls-dock-close" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
          </div>
        : <button type="button" className="ls-dock-bar ls-dock-trigger" onClick={openFooter} aria-expanded={false}>
            <span className="ls-dock-info"><strong>Free live call</strong><span>{call.shortLabel}</span></span>
            <span className="ls-dock-button">Learn more</span>
          </button>}
      <div className="ls-dock-panel" inert={!open} aria-hidden={!open}><div className="ls-dock-panel-inner">
        <form className="live-form" onSubmit={join} noValidate>
          <label htmlFor="ls-email">Your email address</label>
          <input ref={inputRef} id="ls-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "ls-error" : "ls-promise"} disabled={status === "saving"} required />
          {error && <p className="live-error" id="ls-error" role="alert">{error}</p>}
          <Button type="submit" className="live-submit" disabled={status === "saving"} data-track="live_join">{status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Saving your place…</> : <>Save my place <ArrowRight size={18} /></>}</Button>
        </form>
        <p className="live-promise" id="ls-promise">I’ll send you the call details, plus a free {MEDITATION_MINUTES}-minute guided meditation to listen to right now. Unsubscribe anytime.</p>
      </div></div>
    </aside>

    {portraitOpen && <div className="ls-lightbox" role="dialog" aria-modal="true" aria-label="Mystic’s portrait" onClick={() => setPortraitOpen(false)}>
      <img src={portrait.url} alt="Mystic, smiling outdoors" />
    </div>}
  </main>;
}
