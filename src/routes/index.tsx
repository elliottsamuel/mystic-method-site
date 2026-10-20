import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import flatLogo from "@/assets/mystic-wordmark-flat.png";
import river from "@/assets/currents-river-loop.webm.asset.json";
import fire from "@/assets/mystic-fire-loop.webm.asset.json";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import trailLandscapeSprite from "@/assets/mystic-trail-smooth-landscape.json";
import paintLandscapeSprite from "@/assets/mystic-paint-sprite-landscape.json";
import paintPortraitSprite from "@/assets/mystic-paint-sprite-portrait.json";
import trailPortraitSprite from "@/assets/mystic-trail-smooth-portrait.json";
import skyLandscape from "@/assets/mystic-prairie-loop-landscape.mp4.asset.json";
import skyPortrait from "@/assets/mystic-prairie-loop-portrait.mp4.asset.json";
import skyLandscapeWebm from "@/assets/mystic-prairie-loop-landscape.webm.asset.json";
import skyPortraitWebm from "@/assets/mystic-prairie-loop-portrait.webm.asset.json";
import skyLandscapePoster from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import skyPortraitPoster from "@/assets/mystic-prairie-loop-portrait.jpg.asset.json";
import gustWebm from "@/assets/mystic-wind-gust.webm.asset.json";
import gustMp4 from "@/assets/mystic-wind-gust.mp4.asset.json";
import { createTrailSprite } from "@/lib/trail-sprite";
import { HOMEPAGE_SCROLL_LENGTH, homepageJourney } from "@/lib/fire-scroll";
import { credentialsAssembly } from "@/lib/credentials-motion";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "The Mystic Method — Imagine Something New" },
    { name: "description", content: "A new approach to productivity. Explore imagination, discover Currents, and take five with a guided relaxation." },
    { property: "og:title", content: "The Mystic Method — Imagine Something New" },
    { property: "og:description", content: "What is now proved was once only imagined." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FireHome,
});

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function FireHome() {
  const wrap = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const feature = useRef<HTMLDivElement>(null);
  const signup = useRef<HTMLDivElement>(null);
  const credBadge = useRef<HTMLButtonElement>(null);
  const [defOpen, setDefOpen] = useState(false);
  const fireVideo = useRef<HTMLVideoElement>(null);
  const trailCanvas = useRef<HTMLCanvasElement>(null);
  const skyVideo = useRef<HTMLVideoElement>(null);
  const paintCanvas = useRef<HTMLCanvasElement>(null);
  const gustVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    scene.current?.querySelectorAll("video[autoplay]").forEach((v) => { if (!(v instanceof HTMLVideoElement)) return; v.playbackRate = .8; if (reduce.matches) v.pause(); else void v.play().catch(() => {}); });
    for (const v of [skyVideo.current, fireVideo.current]) if (v) { v.muted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); }
    let spritePlayer: ReturnType<typeof createTrailSprite> | undefined;
    let spriteWide: boolean | undefined;
    let skyVisible = false;
    let paintPlayer: ReturnType<typeof createTrailSprite> | undefined;
    const play = (video: HTMLVideoElement | null) => {
      if (video && !reduce.matches && document.visibilityState === "visible") void video.play().catch(() => {});
    };
    let fireVisible = true;
    const resumeFire = () => {
      const video = fireVideo.current;
      if (video && fireVisible && !reduce.matches && document.visibilityState === "visible") void video.play().catch(() => {});
      if (skyVisible) play(skyVideo.current);
    };
    document.addEventListener("visibilitychange", resumeFire);
    addEventListener("pageshow", resumeFire);
    let gustArmed = true;
    let gustStarted = 0;
    let frame = 0;
    let viewport = window.innerHeight;
    const update = () => {
      frame = 0;
      const el = scene.current, w = wrap.current;
      if (!el || !w) return;
      const scroll = Math.max(0, -w.getBoundingClientRect().top / viewport);
      const motion = homepageJourney(scroll, viewport);
      const showFire = motion.white < .999;
      if (showFire && !fireVisible && fireVideo.current) fireVideo.current.currentTime = 0;
      fireVisible = showFire;
      if (showFire) { if (fireVideo.current?.paused) resumeFire(); }
      else fireVideo.current?.pause();
      spritePlayer?.update(motion.trailProgress);
      skyVisible = motion.sky > .001;
      if (skyVisible && skyVideo.current?.paused) play(skyVideo.current);
      else if (!skyVisible) skyVideo.current?.pause();
      paintPlayer?.update(motion.paintProgress);
      el.style.setProperty("--paint-dark", String(motion.paintDark));
      const s = el.style;
      s.setProperty("--fire-scale", String(1 + clamp(scroll / 2.2) * 1.6));
      s.setProperty("--fire-dark", String(clamp((scroll - .32) / 1.6)));
      s.setProperty("--logo", String(motion.opening.opacity));
      s.setProperty("--logo-scale", String(motion.opening.scale));
      s.setProperty("--cue", String(1 - clamp(scroll / .2)));
      s.setProperty("--white", String(motion.white));
      s.setProperty("--rain", String(motion.rain));
      s.setProperty("--trail", String(motion.trail));
      s.setProperty("--sky", String(motion.sky));
      s.setProperty("--paint-copy-visible", scroll >= 7.95 && motion.mystical.exit < 1 ? "visible" : "hidden");
      for (const [prefix, copy] of [["quote", motion.quote], ["agency", motion.agency], ["mystical", motion.mystical], ["cred", motion.credentials]] as const) {
        s.setProperty(`--${prefix}`, String(copy.reveal));
        s.setProperty(`--${prefix}-out`, String(copy.exit));
        s.setProperty(`--${prefix}-drift`, String(copy.drift));
      }
      motion.agency.increase.forEach((word, i) => {
        s.setProperty(`--aw${i + 1}`, String(word.t));
        s.setProperty(`--aw${i + 1}-scale`, String(word.scale));
        s.setProperty(`--aw${i + 1}-rise`, `${word.rise}px`);
      });
      motion.mystical.increase.forEach((word, i) => {
        s.setProperty(`--w${i + 1}`, String(word.t));
        s.setProperty(`--w${i + 1}-scale`, String(word.scale));
        s.setProperty(`--w${i + 1}-rise`, `${word.rise}px`);
      });
      s.setProperty("--feature-rise", `${motion.project.rise}px`);
      s.setProperty("--feature-label", String(motion.project.label));
      s.setProperty("--feature-opacity", String(motion.project.cardOpacity));
      s.setProperty("--feature-scale", String(motion.project.cardScale));
      s.setProperty("--signup-opacity", String(motion.project.signup));
      s.setProperty("--signup-rise", `${(1 - motion.project.signup) * viewport}px`);
      if (signup.current) signup.current.inert = motion.project.signup < .1;
      const gust = gustVideo.current;
      let assembly = 0;
      if (gust) {
        if (motion.credentials.reveal > .02 && motion.credentials.exit < 1) {
          if (gustArmed) { gustArmed = false; gustStarted = performance.now(); gust.currentTime = 0; if (!reduce.matches) void gust.play().catch(() => {}); }
          const elapsed = (performance.now() - gustStarted) / 1000;
          const duration = Number.isFinite(gust.duration) && gust.duration > 0 ? gust.duration : 8;
          const playback = gust.currentTime > 0 || !gust.paused ? gust.currentTime : elapsed;
          assembly = credentialsAssembly(playback, duration, reduce.matches);
          if (reduce.matches) gust.pause();
          if (assembly < 1) frame = requestAnimationFrame(update);
        } else { gustArmed = true; gust.pause(); }
      }
      s.setProperty("--cred-assembly", String(assembly));
      if (credBadge.current) { const hide = (motion.agency.increase[0]?.t ?? 0) <= 0 || motion.agency.exit > .3; credBadge.current.inert = hide; credBadge.current.dataset["shown"] = String(!hide); }
      if (feature.current) feature.current.inert = motion.project.cardOpacity < .1;
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    const fitAgency = () => {
      const heading = scene.current?.querySelector<HTMLElement>(".ember-agency-copy h2");
      const name = heading?.querySelector("em");
      if (!heading || !name) return;
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;
      const font = getComputedStyle(name);
      context.font = `${font.fontStyle} ${font.fontWeight} 144px ${font.fontFamily}`;
      const width = context.measureText(name.textContent || "").width;
      if (width > 0) heading.style.setProperty("--agency-font-size", `${144 * heading.clientWidth / (width * 1.04)}px`);
    };
    const measure = () => {
      viewport = scene.current?.clientHeight || window.innerHeight;
      fitAgency();
      const poster = scene.current?.querySelector<HTMLElement>(".ember-cred-poster");
      if (poster) {
        // Justify every row to the same measured width (caps, tracking and mixed faces included) so the words lock into one block.
        const rows = Array.from(poster.querySelectorAll<HTMLElement>(".ember-poster-row"));
        rows.forEach((row) => row.style.setProperty("--row-size", "100px"));
        const W = poster.clientWidth, H = poster.clientHeight;
        const sizes = rows.map((row) => 100 * W / Math.max(1, row.getBoundingClientRect().width));
        const heights = rows.map((row) => row.getBoundingClientRect().height / 100);
        const gap = W * .012;
        const total = sizes.reduce((sum, size, i) => sum + size * (heights[i] || 1), 0) + gap * (rows.length - 1);
        const scale = Math.min(1, (H - gap * (rows.length - 1)) / (total - gap * (rows.length - 1)));
        poster.style.setProperty("--row-gap", `${gap}px`);
        rows.forEach((row, i) => row.style.setProperty("--row-size", `${(sizes[i] || 24) * scale}px`));
      }
      const wide = window.innerWidth / viewport >= .8;
      const canvas = trailCanvas.current;
      if (canvas) {
        if (spriteWide !== wide) {
          spritePlayer?.destroy();
          spritePlayer = createTrailSprite(canvas, wide ? trailLandscapeSprite : trailPortraitSprite);
          paintPlayer?.destroy();
          if (paintCanvas.current) paintPlayer = createTrailSprite(paintCanvas.current, wide ? paintLandscapeSprite : paintPortraitSprite);
          spriteWide = wide;
        }
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        spritePlayer?.resize(Math.round(canvas.clientWidth * ratio), Math.round(viewport * ratio));
        paintPlayer?.resize(Math.round(canvas.clientWidth * ratio), Math.round(viewport * ratio));
      }
      const sky = skyVideo.current;
      if (sky) {
        const webm = sky.canPlayType('video/mp4; codecs="avc1.640028"') === "";
        const asset = wide ? (webm ? skyLandscapeWebm : skyLandscape) : (webm ? skyPortraitWebm : skyPortrait);
        if (sky.getAttribute("src") !== asset.url) {
          sky.src = asset.url;
          sky.poster = (wide ? skyLandscapePoster : skyPortraitPoster).url;
          sky.load();
        }
      }
      wrap.current?.style.setProperty("--journey-height", `${(HOMEPAGE_SCROLL_LENGTH + 1) * viewport}px`);
      on();
    };
    const observer = new ResizeObserver(measure);
    if (scene.current) observer.observe(scene.current);
    measure(); update();
    void document.fonts.ready.then(() => { if (scene.current) measure(); });
    reduce.addEventListener("change", measure);
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", measure);
    return () => { spritePlayer?.destroy(); paintPlayer?.destroy(); observer.disconnect(); reduce.removeEventListener("change", measure); removeEventListener("scroll", on); removeEventListener("resize", measure); document.removeEventListener("visibilitychange", resumeFire); removeEventListener("pageshow", resumeFire); cancelAnimationFrame(frame); };
  }, []);

  return <>
    <main className="ember-home" ref={wrap}>
      <div className="ember-scene" ref={scene}>
        <div className="ember-fire" aria-hidden="true"><video ref={fireVideo} muted loop playsInline autoPlay preload="auto" poster={firePoster}><source src={fire.url} type="video/webm" /></video></div>
        <div className="ember-black" aria-hidden="true" />
        <section className="ember-opening" aria-label="The Mystic Method">
          <h1><span className="sr-only">The Mystic Method</span><img src={flatLogo} alt="" width={1920} height={1088} /></h1>
          <Button variant="quiet" className="ember-scroll" aria-label="Scroll to the quote" onClick={() => window.scrollTo({ top: window.innerHeight * 2.2, behavior: "smooth" })}><span>scroll</span><ArrowDown size={36} strokeWidth={1.3} /></Button>
        </section>
        <section className="ember-quote" aria-label="Inspiration">
          <blockquote><p><span>What is now proved</span><em>was once only</em><span>imagined.</span></p><cite>William Blake</cite></blockquote>
        </section>
        <div className="ember-white" aria-hidden="true" />
        <div className="ember-trail" aria-hidden="true"><canvas ref={trailCanvas} /></div>
        <div className="ember-rain" aria-hidden="true"><canvas ref={paintCanvas} /></div>
        <div className="ember-sky" aria-hidden="true"><video ref={skyVideo} muted loop playsInline preload="none" poster={skyPortraitPoster.url} /></div>
         <section className="ember-agency-copy" aria-label="About the Mystic Method"><h2><em>The Mystic Method</em> is a <span className="ember-word-cyan ember-pop-word">design</span> <span className="ember-word-coral ember-pop-word">thinking</span> <span className="ember-word-pink ember-pop-word">methodology</span><span className="ember-final-period">.</span></h2></section>
         <section className="ember-mystical-copy" aria-label="Our approach"><h2>That will help increase your <span className="ember-word-cyan ember-pop-word">creativity,</span> <span className="ember-word-coral ember-pop-word">productivity,</span> <span className="ember-tied-and">and</span> <span className="ember-word-pink ember-pop-word">impact</span><span className="ember-final-period">.</span></h2></section>
         <div className="ember-gust" aria-hidden="true"><video ref={gustVideo} muted playsInline preload="auto"><source src={gustWebm.url} type="video/webm" /><source src={gustMp4.url} type="video/mp4" /></video></div>
         <section className="ember-cred-copy" aria-label="Who developed the Mystic Method"><h2 className="ember-cred-poster" aria-label={CRED_TEXT}><WindWords /></h2></section>
         <Button ref={credBadge} variant="quiet" type="button" className="ember-def-badge" onClick={() => setDefOpen(true)} inert>What is design thinking?</Button>
    <div className="mystic-agency-stage">
      <p className="mystic-agency-sub">Featured project</p>
      <div className="mystic-agency-feature" ref={feature}>
      <div className="mystic-project-card-motion">
      <a href="https://catchacurrent.com" className="mystic-currents-card" aria-label="Currents — a productivity app that helps you attain enlightenment">
        <video className="mystic-currents-river" muted loop playsInline autoPlay preload="auto" aria-hidden="true"><source src={river.url} type="video/webm" /></video>
        <span className="mystic-currents-copy">Currents is a productivity app that helps you attain enlightenment.</span>
        <span className="mystic-currents-cta">catchacurrent.com <ArrowUpRight size={15} /></span>
      </a>
      </div>
      </div>
      <div className="mystic-signup-motion" ref={signup} inert><RelaxationSignup /></div>
    </div>
        {defOpen && <DefinitionCard onClose={() => setDefOpen(false)} />}
        <footer className="mystic-prompts-footer ember-footer"><Link to="/prompts">Version history</Link></footer>
      </div>
    </main>
  </>;
}

/** Poster rows: each row is justified to the full block width; segments mix faces within a row. */
const CRED_ROWS: [string, string][][] = [
  [["The Mystic", "cp-heavy"]],
  [["METHOD", "cp-heavy cp-pink"]],
  [["was created by a former", "cp-caps"]],
  [["Tesla", "cp-heavy cp-red"], ["designer", "cp-serif cp-red"]],
  [["(turned Mystic),", "cp-hand cp-pink"]],
  [["creative leader of over", "cp-caps"]],
  [["25", "cp-heavy cp-teal"], ["years", "cp-heavy cp-teal"]],
  [["and has been taught at the", "cp-caps"]],
  [["Stanford", "cp-heavy cp-violet"], ["d.school.", "cp-serif cp-violet"]],
];
const CRED_TEXT = CRED_ROWS.flat().map(([t]) => t).join(" ");

function WindWords() {
  const count = CRED_ROWS.flat().reduce((sum, [text]) => sum + text.split(" ").length, 0);
  let index = 0;
  return CRED_ROWS.map((row, r) => <span key={r} className="ember-poster-row" style={{ "--dir": r % 2 ? -1 : 1 } as CSSProperties} aria-hidden="true">{row.map(([text, cls], s) => <span key={s} className={`cp-seg ${cls}`}>{text.split(" ").map((word, i, all) => {
    const k = index++;
    const style = { "--k": k / (count - 1), "--wob": ((k * 37) % 7) / 3 - 1 } as CSSProperties;
    const lower = cls.includes("cp-caps") && ["by", "a", "of"].includes(word);
    return <span key={i}><span className={`ember-wind${lower ? " cp-lower" : ""}`} style={style}>{word}</span>{i < all.length - 1 ? " " : ""}</span>;
  })}</span>)}</span>);
}

function DefinitionCard({ onClose }: { onClose: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; dx: number; dy: number; t: number } | null>(null);
  const [mode, setMode] = useState<"open" | "dragging" | "flung" | "closing">("open");
  const closed = useRef(false);
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finish = () => { if (!closed.current) { closed.current = true; onClose(); } };
  const close = () => { setMode("closing"); setTimeout(finish, reducedMotion() ? 140 : 480); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, []);
  const move = (dx: number, dy: number) => { if (card.current) card.current.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${dx / 18}deg)`; };
  const down = (e: import("react").PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    card.current?.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now() };
    setMode("dragging");
  };
  const pmove = (e: import("react").PointerEvent) => {
    const d = drag.current; if (!d) return;
    d.dx = e.clientX - d.x; d.dy = e.clientY - d.y; if (!reducedMotion()) move(d.dx, d.dy);
  };
  const up = () => {
    const d = drag.current; drag.current = null; if (!d) return;
    const dist = Math.hypot(d.dx, d.dy), speed = dist / Math.max(1, performance.now() - d.t);
    if (dist > 110 || (dist > 30 && speed > .6)) {
      if (reducedMotion()) { if (card.current) card.current.style.transform = ""; close(); return; }
      const k = Math.max(innerWidth, innerHeight) * 1.4 / Math.max(dist, 1);
      setMode("flung");
      requestAnimationFrame(() => move(d.dx * k, d.dy * k));
      setTimeout(finish, 380);
    } else {
      if (card.current && !reducedMotion()) { card.current.style.transition = "transform .35s cubic-bezier(.2,1.4,.4,1)"; move(0, 0); setTimeout(() => { if (card.current) { card.current.style.transition = ""; card.current.style.transform = ""; } }, 360); }
      setMode("open");
    }
  };
  const closing = mode === "closing";
  return <div className={`ember-def-backdrop${closing || mode === "flung" ? " is-closing" : ""}`} onClick={close}>
    <div ref={card} className={`ember-def-card${mode === "dragging" ? " is-dragging" : ""}${mode === "flung" ? " is-flung" : ""}${closing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="def-title" onClick={(e) => e.stopPropagation()} onPointerDown={down} onPointerMove={pmove} onPointerUp={up} onPointerCancel={up}>
      <Button variant="quiet" type="button" className="ember-def-close" aria-label="Close" autoFocus onClick={close}><X size={22} /></Button>
      <p className="ember-def-kicker">de·sign think·ing</p>
      <h3 id="def-title">The skill nobody taught you in school.</h3>
      <p>Designers use it to invent things that don't exist yet, but it works on anything you want to change: your career, your health, a relationship, your dreams.</p>
      <p>You get <strong>clear</strong> on what you really want, <strong>understand</strong> what's actually in the way, <strong>imagine</strong> creative solutions, then <strong>try</strong> small steps and <strong>learn</strong> as you go.</p>
    </div>
  </div>;
}

function RelaxationSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    const { error } = await supabase.from("waitlist_signups").upsert(
      { email: email.trim().toLowerCase(), interest: "guided-relaxation" },
      { onConflict: "email,interest", ignoreDuplicates: true },
    );
    setStatus(error ? "error" : "done");
  };
  return (
    <section className="mystic-relax" aria-label="Free guided relaxation">
      <div className="mystic-relax-card">
        <h2>Take 5.</h2>
        {status === "done" ? (
          <p className="mystic-relax-note">It's on its way. Check your inbox, close your eyes, and breathe.</p>
        ) : (
          <>
             <p className="mystic-relax-note">Learn the Mystic Method for free, and get a 5-minute guided relaxation meditation delivered to your inbox.</p>
            <form onSubmit={submit} noValidate={false}>
              <label className="sr-only" htmlFor="relax-email">Email address</label>
              <input id="relax-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@somewhere.com" autoComplete="email" />
              <Button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send it to me now, please!"}</Button>
            </form>
            {status === "error" && <p className="mystic-relax-error" role="alert">Something went wrong — please try again.</p>}
          </>
        )}
      </div>
    </section>
  );
}
