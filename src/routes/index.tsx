import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import flatLogo from "@/assets/mystic-wordmark-flat.png";
import river from "@/assets/currents-river-loop.webm.asset.json";
import fire from "@/assets/mystic-fire-loop.webm.asset.json";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import paintPortrait from "@/assets/mystic-stroke-fill-portrait.mp4.asset.json";
import paintLandscape from "@/assets/mystic-stroke-fill-landscape.mp4.asset.json";
import paintPortraitWebm from "@/assets/mystic-stroke-fill-portrait.webm.asset.json";
import paintLandscapeWebm from "@/assets/mystic-stroke-fill-landscape.webm.asset.json";
import paintPortraitPoster from "@/assets/mystic-stroke-fill-portrait.jpg.asset.json";
import paintLandscapePoster from "@/assets/mystic-stroke-fill-landscape.jpg.asset.json";
import trailLandscapeSprite from "@/assets/mystic-trail-smooth-landscape.json";
import trailPortraitSprite from "@/assets/mystic-trail-smooth-portrait.json";
import skyLandscape from "@/assets/mystic-prairie-loop-landscape.mp4.asset.json";
import skyPortrait from "@/assets/mystic-prairie-loop-portrait.mp4.asset.json";
import skyLandscapeWebm from "@/assets/mystic-prairie-loop-landscape.webm.asset.json";
import skyPortraitWebm from "@/assets/mystic-prairie-loop-portrait.webm.asset.json";
import skyLandscapePoster from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import skyPortraitPoster from "@/assets/mystic-prairie-loop-portrait.jpg.asset.json";
import { createTrailSprite } from "@/lib/trail-sprite";
import { HOMEPAGE_SCROLL_LENGTH, homepageJourney } from "@/lib/fire-scroll";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "The Mystic Method — Imagine Something New" },
    { name: "description", content: "A new type of creative agency. Explore imagination, discover Currents, and take five with a guided relaxation." },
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
  const fireVideo = useRef<HTMLVideoElement>(null);
  const trailCanvas = useRef<HTMLCanvasElement>(null);
  const skyVideo = useRef<HTMLVideoElement>(null);
  const paintVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    scene.current?.querySelectorAll("video[autoplay]").forEach((v) => { if (!(v instanceof HTMLVideoElement)) return; v.playbackRate = .8; if (reduce.matches) v.pause(); else void v.play().catch(() => {}); });
    for (const v of [paintVideo.current, skyVideo.current, fireVideo.current]) if (v) { v.muted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); }
    let spritePlayer: ReturnType<typeof createTrailSprite> | undefined;
    let spriteWide: boolean | undefined;
    let skyVisible = false;
    let paintVisible = false;
    let paintFinished = false;
    const play = (video: HTMLVideoElement | null) => {
      if (video && !reduce.matches && document.visibilityState === "visible") void video.play().catch(() => {});
    };
    const finishPaint = () => { paintFinished = true; };
    paintVideo.current?.addEventListener("ended", finishPaint);
    let fireVisible = true;
    const resumeFire = () => {
      const video = fireVideo.current;
      if (video && fireVisible && !reduce.matches && document.visibilityState === "visible") void video.play().catch(() => {});
      if (skyVisible) play(skyVideo.current);
      if (paintVisible && !paintFinished) play(paintVideo.current);
    };
    document.addEventListener("visibilitychange", resumeFire);
    addEventListener("pageshow", resumeFire);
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
      const showPaint = motion.rain > .01;
      if (scroll < 7.45) {
        paintFinished = false;
        if (paintVideo.current && paintVideo.current.currentTime > 0) paintVideo.current.currentTime = 0;
      }
      if (showPaint && !paintFinished) play(paintVideo.current);
      else paintVideo.current?.pause();
      paintVisible = showPaint;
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
      for (const [prefix, copy] of [["quote", motion.quote], ["agency", motion.agency], ["mystical", motion.mystical]] as const) {
        s.setProperty(`--${prefix}`, String(copy.reveal));
        s.setProperty(`--${prefix}-out`, String(copy.exit));
        s.setProperty(`--${prefix}-drift`, String(copy.drift));
      }
      s.setProperty("--feature-rise", `${motion.project.rise}px`);
      s.setProperty("--feature-label", String(motion.project.label));
      s.setProperty("--feature-opacity", String(motion.project.cardOpacity));
      s.setProperty("--feature-scale", String(motion.project.cardScale));
      s.setProperty("--signup-opacity", String(motion.project.signup));
      s.setProperty("--signup-rise", `${(1 - motion.project.signup) * viewport}px`);
      if (signup.current) signup.current.inert = motion.project.signup < .1;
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
      const wide = window.innerWidth / viewport >= .8;
      const canvas = trailCanvas.current;
      if (canvas) {
        if (spriteWide !== wide) {
          spritePlayer?.destroy();
          spritePlayer = createTrailSprite(canvas, wide ? trailLandscapeSprite : trailPortraitSprite);
          spriteWide = wide;
        }
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        spritePlayer?.resize(Math.round(canvas.clientWidth * ratio), Math.round(viewport * ratio));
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
      const video = paintVideo.current;
      if (video) {
        const webm = video.canPlayType('video/mp4; codecs="avc1.640028"') === "";
        const asset = wide ? (webm ? paintLandscapeWebm : paintLandscape) : (webm ? paintPortraitWebm : paintPortrait);
        if (video.getAttribute("src") !== asset.url) {
          video.src = asset.url;
          video.poster = (wide ? paintLandscapePoster : paintPortraitPoster).url;
          paintFinished = false;
          video.load();
        }
      }
      wrap.current?.style.setProperty("--journey-height", `${(HOMEPAGE_SCROLL_LENGTH + 1) * viewport}px`);
      on();
    };
    const observer = new ResizeObserver(measure);
    if (scene.current) observer.observe(scene.current);
    measure(); update();
    void document.fonts.ready.then(() => { if (scene.current) fitAgency(); });
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", measure);
    return () => { spritePlayer?.destroy(); observer.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", measure); document.removeEventListener("visibilitychange", resumeFire); removeEventListener("pageshow", resumeFire); paintVideo.current?.removeEventListener("ended", finishPaint); cancelAnimationFrame(frame); };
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
        <div className="ember-rain" aria-hidden="true"><video ref={paintVideo} muted playsInline preload="auto" poster={paintPortraitPoster.url} /></div>
        <div className="ember-sky" aria-hidden="true"><video ref={skyVideo} muted loop playsInline preload="none" poster={skyPortraitPoster.url} /></div>
        <section className="ember-agency-copy" aria-label="About the Mystic Method"><h2><em>The Mystic Method</em> is a new type of creative agency.</h2></section>
        <section className="ember-mystical-copy" aria-label="Our approach"><h2>Where <em>we</em> empower <em>you</em><br />to do your best work.</h2></section>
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
        <footer className="mystic-prompts-footer ember-footer"><Link to="/prompts">Version history</Link></footer>
      </div>
    </main>
  </>;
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
        <Sparkles className="mystic-relax-spark" size={26} strokeWidth={1.4} aria-hidden="true" />
        <h2>Take five.</h2>
        {status === "done" ? (
          <p className="mystic-relax-note">It's on its way. Check your inbox, close your eyes, and breathe.</p>
        ) : (
          <>
            <p className="mystic-relax-note">Leave your email and we'll send you a free 5-minute guided relaxation meditation.</p>
            <form onSubmit={submit} noValidate={false}>
              <label className="sr-only" htmlFor="relax-email">Email address</label>
              <input id="relax-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@somewhere.com" autoComplete="email" />
              <Button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send it to me"}</Button>
            </form>
            {status === "error" && <p className="mystic-relax-error" role="alert">Something went wrong — please try again.</p>}
          </>
        )}
      </div>
    </section>
  );
}
