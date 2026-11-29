import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, AudioLines, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from "@/lib/live";
import { sendLiveWelcome } from "@/lib/live-email.functions";
import { getNextCall } from "@/lib/call-schedule";
import { useNextCall } from "@/hooks/use-next-call";
import { chapterAt, coverProgress, liveChromeProgress, holdProgress, finalCallProgress, shortCallDay, scrollPercent } from "@/lib/live-story";
import { MysticMethodSheet } from "@/components/mystic-method-sheet";
import logo from "@/assets/mystic-wordmark.png";
import { isTrackingOptedOut, optOutIfOwner, track, visitSource } from "@/lib/track";
import portrait from "@/assets/mystic-showcase-portrait.jpeg.asset.json";
import meditation from "@/assets/taste-of-kumara.mp3.asset.json";
import "@fontsource/caveat/400.css";
import "@/live.css";

/** Untagged /live visits come from the Instagram bio link. */
function liveSource() { return visitSource() ?? "ig-bio"; }

/** Fixed rotation order: artists → yogis → healers. */
const AUDIENCE = [{ one: "artist", many: "Artists" }, { one: "yogi", many: "Yogis" }, { one: "healer", many: "Healers" }] as const;

/** Word that rolls upward when it changes; its box width eases to the new word so neighbours glide. */
function RollingWord({ word }: { word: string }) {
  const [shown, setShown] = useState({ current: word, previous: "" });
  const [width, setWidth] = useState<number>();
  const measureRef = useRef<HTMLSpanElement>(null);
  useEffect(() => { setShown(s => s.current === word ? s : { current: word, previous: s.current }); }, [word]);
  useLayoutEffect(() => {
    const measure = () => { if (measureRef.current) setWidth(measureRef.current.getBoundingClientRect().width); };
    measure();
    void document.fonts?.ready.then(measure);
    addEventListener("resize", measure); return () => removeEventListener("resize", measure);
  }, [shown.current]);
  return <span className="ls-roll" style={width ? { width: `${width}px` } : undefined}>
    <span ref={measureRef} className="ls-roll-measure" aria-hidden="true">{shown.current}</span>
    {shown.previous && <span key={`out-${shown.previous}-${shown.current}`} className="ls-roll-out" aria-hidden="true">{shown.previous}</span>}
    <span key={`in-${shown.current}`} className={shown.previous ? "ls-roll-in" : undefined}>{shown.current}</span>
  </span>;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { v?: "founder" } => (search["v"] === "founder" ? { v: "founder" } : {}),
  head: () => ({ meta: [
    { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
    { title: "Market like a Mystic | The Mystic Method" },
    { name: "description", content: `Two facts you've never heard together: you're a spiritual being having a human experience, and you need to understand marketing. Join Mystic for a free live call, ${getNextCall().label}.` },
    { property: "og:title", content: "Market like a Mystic" },
    { property: "og:description", content: "Two facts you've never heard together. A free live call with Mystic on marketing that feels like you." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LivePage,
});

function LivePage() {
  const call = useNextCall();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ready">("idle");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  // Always open on "artists"; start cycling once the "Nothing!" frame is reached.
  useEffect(() => {
    const target = pageRef.current?.querySelector('[data-chapter="nothing"]');
    if (!target) return undefined;
    let timer: number | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting) || timer !== undefined) return;
      observer.disconnect();
      const step = () => { setWordIndex(i => (i + 1) % AUDIENCE.length); timer = window.setTimeout(step, 5000); };
      timer = window.setTimeout(step, 5000);
    }, { threshold: 0.6 });
    observer.observe(target);
    return () => { observer.disconnect(); if (timer !== undefined) window.clearTimeout(timer); };
  }, []);
  const [portraitOpen, setPortraitOpen] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const [bioOpen, setBioOpen] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const jobsRef = useRef<HTMLImageElement>(null);
  const [delivery, setDelivery] = useState<"sending" | "sent" | "failed">("sending");
  const welcome = useServerFn(sendLiveWelcome);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const milestones = useRef(new Set<number>());
  const seenChapters = useRef(new Set<string>());
  const endReached = useRef(false);
  const formEngaged = useRef(false);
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
        document.fonts.load('400 24px "Caveat"'),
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
    const root = document.documentElement;
    const theme = document.createElement("meta");
    theme.name = "theme-color";
    document.head.append(theme);
    root.classList.add("live-screen");
    // Resolve semantic colors to sRGB for Safari's browser-chrome metadata.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const tokens = getComputedStyle(root);
    const rgb = (token: string) => {
      if (!context) return undefined;
      context.fillStyle = tokens.getPropertyValue(token).trim();
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
    };
    const light = rgb("--live-light");
    const dark = rgb("--live-ink");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const next = pageRef.current?.querySelectorAll<HTMLElement>(".ls-sheet")[1];
      const progress = status === "ready" || !next ? 0 : liveChromeProgress(next.getBoundingClientRect().top);
      if (!light || !dark) return;
      const color = `rgb(${light.map((channel, i) => Math.round(channel + ((dark[i] ?? channel) - channel) * progress)).join(", ")})`;
      root.style.setProperty("--live-chrome-color", color);
      theme.content = color;
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      removeEventListener("scroll", request); removeEventListener("resize", request);
      cancelAnimationFrame(frame); theme.remove();
      root.classList.remove("live-screen"); root.style.removeProperty("--live-chrome-color");
    };
  }, [status]);
  useEffect(() => {
    if (!open && !portraitOpen && !bioOpen) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { if (portraitOpen) setPortraitOpen(false); else if (bioOpen) setBioOpen(false); else setOpen(false); } };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [open, portraitOpen, bioOpen]);
  useEffect(() => {
    const sheet = pageRef.current?.querySelector<HTMLElement>(".ls-call-sheet");
    if (!sheet) return undefined;
    const measure = () => {
      sheet.style.setProperty("--call-height", `${sheet.offsetHeight}px`);
      const invitation = sheet.querySelector<HTMLElement>(".ls-ending-links");
      if (invitation) pageRef.current?.style.setProperty("--app-height", `${invitation.offsetHeight}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(sheet); measure();
    const invitation = sheet.querySelector(".ls-ending-links");
    if (invitation) observer.observe(invitation);
    return () => observer.disconnect();
  }, [status]);

  // Layer motion: each sheet recedes as the next one slides over it.
  useEffect(() => {
    const page = pageRef.current; if (!page) return undefined;
    let frame = 0;
    let revealFrame = 0;
    let reveal = 0;
    let targetReveal = 0;
    let lastPaint = performance.now();
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paintReveal = (now: number) => {
      revealFrame = 0;
      const elapsed = Math.min(64, now - lastPaint);
      lastPaint = now;
      reveal += (targetReveal - reveal) * (reducedMotion ? 1 : 1 - Math.exp(-elapsed / 85));
      if (Math.abs(targetReveal - reveal) < .0001) reveal = targetReveal;
      page.style.setProperty("--call-reveal", reveal.toFixed(5));
      if (reveal !== targetReveal) revealFrame = requestAnimationFrame(paintReveal);
    };
    const update = () => {
      frame = 0;
      const sheets = Array.from(page.querySelectorAll<HTMLElement>(".ls-sheet"));
      const chapter = chapterAt(sheets, innerHeight);
      if (sceneReady && !document.hidden && !seenChapters.current.has(chapter) && !isTrackingOptedOut()) {
        seenChapters.current.add(chapter);
        if (status !== "ready") track("live_chapter_reached", { chapter });
        window.__lovableEvents?.track?.("project.live_chapter_reached", { chapter });
      }
      sheets.forEach((sheet, i) => {
        const next = sheets[i + 1];
        sheet.style.setProperty("--cover", next ? coverProgress(next.getBoundingClientRect().top, innerHeight).toFixed(3) : "0");
        const hold = sheet.nextElementSibling;
        if (hold?.classList.contains("ls-hold")) { const rect = hold.getBoundingClientRect(); sheet.style.setProperty("--hold", holdProgress(rect.top, rect.height, innerHeight).toFixed(3)); }
      });
      const ending = page.querySelector(".ls-ending-hold");
      if (ending) {
        targetReveal = finalCallProgress(ending.getBoundingClientRect().top, innerHeight);
        if (sceneReady && status !== "ready" && !document.hidden && targetReveal >= .99 && !endReached.current) { endReached.current = true; track("live_story_end_reached"); }
        if (!revealFrame) { lastPaint = performance.now(); revealFrame = requestAnimationFrame(paintReveal); }
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", request, { passive: true }); addEventListener("resize", request);
    return () => { removeEventListener("scroll", request); removeEventListener("resize", request); cancelAnimationFrame(frame); cancelAnimationFrame(revealFrame); };
  }, [status, sceneReady]);

  const openFooter = () => {
    const sheets = Array.from(pageRef.current?.querySelectorAll<HTMLElement>(".ls-sheet") ?? []);
    track("live_footer_open", {
      variant,
      chapter: chapterAt(sheets, innerHeight),
      scroll_percent: scrollPercent(scrollY, document.documentElement.scrollHeight, innerHeight),
    });
    setOpen(true);
    if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "signup_open", chapter: chapterAt(sheets, innerHeight) });
  };

  const deliver = async (address: string) => {
    setDelivery("sending");
    try {
      const result = await welcome({ data: { email: address, source: liveSource(), device: innerWidth < 768 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop", referrer: document.referrer ? new URL(document.referrer).hostname : "" } });
      setDelivery(result.sent ? "sent" : "failed");
      if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: result.sent ? "email_sent" : "email_failed" });
      track("live_email_delivery", { sent: result.sent });
    } catch { setDelivery("failed"); track("live_email_delivery", { sent: false }); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "email_failed" }); }
  };
  const join = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "saving") return;
    const parsed = liveEmailSchema.safeParse(email);
    if (!parsed.success) { setError("Please enter a valid email address."); track("live_signup_error", { reason: "invalid_email" }); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_signup", { result: "invalid_email" }); return; }
    optOutIfOwner(parsed.data);
    setStatus("saving"); setError("");
    track("live_signup_started", { variant });
    if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_signup", { result: "started" });
    try {
      const { error: signupError } = await supabase.from("waitlist_signups").insert(liveSignupRecord(parsed.data));
      if (signupError && signupError.code !== "23505") throw signupError;
      try { localStorage.setItem("mm-email", parsed.data.toLowerCase()); } catch { /* Optional convenience only. */ }
      track("signup_completed", { source: "live", channel: liveSource(), variant, returning: signupError?.code === "23505" });
      if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_signup", { result: "success", returning: signupError?.code === "23505" });
      setOpen(false);
      setStatus("ready");
      scrollTo({ top: 0 });
      void deliver(parsed.data);
    } catch { setError("We couldn’t save your email. Please try again."); setStatus("idle"); track("live_signup_error", { reason: "save_failed" }); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_signup", { result: "save_failed" }); }
  };

  if (status === "ready") return <main className="live-page ls-page ls-ready">
    <section className="ls-sheet ls-paper ls-listen" aria-label="Your meditation and live call">
      <div className="ls-inner">
        <AudioLines size={30} strokeWidth={1.3} aria-hidden="true" />
        <h2 ref={successHeading} tabIndex={-1} className="ls-title">Take five.<br /><em>You’re in.</em></h2>
        <p className="ls-body">Nothing to figure out right now. Just get comfortable and listen.</p>
        <audio className="live-audio" controls preload="metadata" src={meditation.url} aria-label="Five-minute guided relaxation meditation"
          onPlay={() => { track("live_meditation_started", {}, true); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "meditation_play" }); }} onPause={() => { track("live_meditation_paused"); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "meditation_pause" }); }}
          onEnded={() => { track("live_meditation_completed", {}, true); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "meditation_complete" }); }}
          onTimeUpdate={event => { const audio = event.currentTarget; if (!Number.isFinite(audio.duration) || audio.duration <= 0) return; for (const percent of [25, 50, 75]) { if (audio.currentTime / audio.duration >= percent / 100 && !milestones.current.has(percent)) { milestones.current.add(percent); track("live_meditation_progress", { percent }); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "meditation_progress", percent }); } } }} />
        <div className="live-call"><strong>Your next live call with Mystic</strong><span>{call.shortLabel}</span></div>
        <p className="live-promise" role="status">{delivery === "sent" ? "The call details and your meditation link are on their way to your inbox." : delivery === "sending" ? "Your place is saved. Sending your call details…" : "Your place is saved, but the email couldn’t be delivered. You can still listen here and find the call details below."}</p>
        <div className="live-success-links">
          <Button asChild className="live-submit"><Link to="/callprep" data-track="live_call_preparation" onClick={() => { if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "callprep_click" }); }}>Prepare for the call <ArrowRight size={18} /></Link></Button>
          {delivery === "failed" && <Button variant="link" className="live-text-link" onClick={() => void deliver(email)}>Try sending the email again</Button>}
          <Link className="live-text-link" to="/relax" data-track="live_meditation_page" onClick={() => { if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "meditation_page_click" }); }}>Open the meditation page</Link>
          <p className="live-promise"><Link to="/daa" target="_blank" rel="noopener noreferrer" onClick={() => { if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "daa_click" }); }}>Design an App in 5 Weeks</Link> is my upcoming program. I’ll answer questions about it at the end of the call.</p>
        </div>
      </div>
    </section>
  </main>;

  return <main className="live-page ls-page ls-current ls-yogi" ref={pageRef} data-loading={!sceneReady} aria-busy={!sceneReady}>
    <div className="ls-safe-area" aria-hidden="true" />
    {!sceneReady && <div className="ls-loader" role="status" aria-label="Loading The Mystic Method">
      <div className="ls-loader-papers" aria-hidden="true"><i /><i /><i /></div>
      <p>The Mystic Method</p>
      <div className="ls-loader-track" aria-hidden="true"><i /></div>
    </div>}
    <section className="ls-sheet ls-paper ls-question ls-fade-under" data-chapter="question" aria-labelledby="ls-q">
      <header className="ls-header"><img className="ls-logo" src={logo} alt="The Mystic Method" width={1536} height={1024} /></header>
      <div className="ls-inner">
        <h1 id="ls-q" className="ls-hero"><span className="ls-line">Did you hear</span> <span className="ls-line">what the <RollingWord word={AUDIENCE[wordIndex]!.one} /> said</span> <em><span className="ls-line">about marketing?</span></em></h1>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-gallery ls-jobs-sheet" data-chapter="nothing" aria-labelledby="ls-nothing">
      <div className="ls-inner ls-nothing">
        <h2 id="ls-nothing" className="ls-nothing-word">Nothing!</h2>
        <p className="ls-nothing-line"><RollingWord word={AUDIENCE[wordIndex]!.many} /> don’t talk about marketing.</p>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-ink" data-chapter="too-long" aria-label="For too long">
      <div className="ls-inner">
        <h2 className="ls-title ls-gifts">For too long, too many talented people—<em>like you</em>—have failed to reach a larger audience, for a simple reason…</h2>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-gallery" data-chapter="great-marketing" aria-label="They don’t have great marketing">
      <div className="ls-inner">
        <h2 className="ls-title ls-marketer">They don’t have <em>great marketing.</em></h2>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-ink" data-chapter="change" aria-label="That’s about to change">
      <div className="ls-inner">
        <h2 className="ls-title ls-change">That’s about to <em>change.</em></h2>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-gallery" data-chapter="mystic" aria-labelledby="ls-hi">
      <div className="ls-inner ls-mystic">
        <img className="ls-agency-logo" src={logo} alt="" width={1536} height={1024} loading="lazy" decoding="async" />
        <h2 id="ls-hi" className="ls-title"><em>The Mystic Method</em></h2>
        <p className="ls-mystic-sub">is a new type of marketing agency.</p>
        <p className="ls-body">Instead of keeping an expensive staff and charging you industry rates to improve your marketing, we equip you with the tools to create great marketing yourself, based on an approach used by the world’s biggest brands.</p>
        <p className="ls-body">The Mystic Method was founded by a <button type="button" className="ls-method-link" onClick={() => { setBioOpen(true); track("live_bio_opened"); }}>25-year ad industry veteran turned mystic</button>.</p>
      </div>
    </section>
    <div className="ls-hold" aria-hidden="true" />

    <section className="ls-sheet ls-ink ls-call-sheet" data-chapter="call" aria-label="The free live call">
      <div className="ls-inner">
        {call.pending ? <p className="ls-pending-intro">The next call will be announced soon.</p> : <p className="ls-kicker">Free call · {shortCallDay(call.shortLabel).replace(" a.m.", "am").replace(" p.m.", "pm")}</p>}
        <p className="ls-body ls-call-intro ls-call-lead">On our call, I’ll give you 3 tools for attracting new customers over the holidays:</p>
        <ol className="ls-agenda">
          <li><span>01</span><div><h3>Story</h3><p>Learn how to connect with your audience through the power of story.</p></div></li>
          <li><span>02</span><div><h3>Value</h3><p>Discover new ways to convey the value of what you offer.</p></div></li>
          <li><span>03</span><div><h3>Personality</h3><p>See how your authentic creative expression can help grow your business.</p></div></li>
        </ol>
      </div>
      <footer className="ls-ending-links">
        <p className="ls-body ls-app-invitation"><a href="https://marketlikeamystic.com" target="_blank" rel="noopener noreferrer" onClick={() => { track("live_program_clicked"); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "program_2027_click" }); }}>Market like a Mystic</a> · First 5-week workshop begins 1/11/2027</p>
      </footer>
    </section>

    <div className="ls-ending-hold" aria-hidden="true" />

    <button type="button" className={`ls-scrim${open ? " is-open" : ""}`} aria-label="Close" tabIndex={open ? 0 : -1} aria-hidden={!open} onClick={() => { setOpen(false); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "signup_close" }); }} />
    <aside className={`ls-dock${open ? " is-open" : ""}`} aria-label="Join the free call">
      {open
        ? <div className="ls-dock-bar">
            <div className="ls-dock-info is-expanded"><strong>Have an authentic impact with The Mystic Method</strong>{!call.pending && <span>{call.shortLabel} <em>Free</em></span>}</div>
            <button type="button" className="ls-dock-close" aria-label="Close" onClick={() => { setOpen(false); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "signup_close" }); }}><X size={18} /></button>
          </div>
        : <button type="button" className="ls-dock-bar ls-dock-trigger" onClick={openFooter} aria-expanded={false}>
            <span className="ls-dock-info"><strong>Free live call</strong><span>{call.pending ? "To be announced shortly" : call.shortLabel}</span></span>
            <span className="ls-dock-button">Learn more</span>
          </button>}
      <div className="ls-dock-panel" inert={!open} aria-hidden={!open}><div className="ls-dock-panel-inner">
        {call.pending && <p className="ls-signup-announcement">The next free call will be announced soon.</p>}
        <form className="live-form" onSubmit={join} noValidate>
          <label htmlFor="ls-email">Your email address</label>
          <input ref={inputRef} id="ls-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={255} placeholder="you@example.com" value={email} onFocus={() => { if (!formEngaged.current && !isTrackingOptedOut()) { formEngaged.current = true; track("live_form_engaged"); window.__lovableEvents?.track?.("project.live_action", { action: "form_engaged" }); } }} onChange={e => { setEmail(e.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "ls-error" : "ls-promise"} disabled={status === "saving"} required />
          {error && <p className="live-error" id="ls-error" role="alert">{error}</p>}
          <Button type="submit" className="live-submit" disabled={status === "saving"} data-track="live_join">{status === "saving" ? <><LoaderCircle className="animate-spin" size={18} /> Saving your place…</> : <>{call.pending ? "Notify me" : "Save my place"} <ArrowRight size={18} /></>}</Button>
        </form>
        <p className="live-promise" id="ls-promise">{call.pending ? `Get a free ${MEDITATION_MINUTES}-minute guided meditation to listen to right now.` : `I’ll send you the call details, plus a free ${MEDITATION_MINUTES}-minute guided meditation to listen to right now.`} Unsubscribe anytime.</p>
      </div></div>
    </aside>

    <MysticMethodSheet open={methodOpen} onClose={() => setMethodOpen(false)} />

    {bioOpen && <div className="ls-bio" role="dialog" aria-modal="true" aria-labelledby="ls-bio-title">
      <button type="button" className="ls-bio-close" aria-label="Close" onClick={() => setBioOpen(false)}><X size={22} /></button>
      <div className="ls-inner ls-mystic">
        <button type="button" className="ls-portrait-button" aria-label="View Mystic’s portrait full screen" onClick={() => { setPortraitOpen(true); track("live_portrait_expanded"); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "portrait_open" }); }}>
          <img className="ls-portrait" src={portrait.url} alt="Mystic, smiling outdoors" width={220} height={220} loading="lazy" decoding="async" />
        </button>
        <h2 id="ls-bio-title" className="ls-title">Hi, I’m <em>Mystic,</em></h2>
        <p className="ls-mystic-sub">and I want to teach you marketing.</p>
        <p className="ls-body">I spent 25 years as a designer for the world’s biggest brands.</p>
        <p className="ls-body">In that time, I developed my own approach to producing creative work that holds attention and fosters transformation. I’ve taught it at <em>Stanford University.</em></p>
        <p className="ls-body ls-strong">Now I want to teach it to you.</p>
        <button type="button" className="ls-bio-start" onClick={() => { setBioOpen(false); track("live_bio_get_started"); openFooter(); setTimeout(() => inputRef.current?.focus(), 450); }}>Get Started</button>
      </div>
    </div>}

    {portraitOpen && <div className="ls-lightbox" role="dialog" aria-modal="true" aria-label="Mystic’s portrait" onClick={() => { setPortraitOpen(false); if (!isTrackingOptedOut()) window.__lovableEvents?.track?.("project.live_action", { action: "portrait_close" }); }}>
      <img src={portrait.url} alt="Mystic, smiling outdoors" />
    </div>}
  </main>;
}
