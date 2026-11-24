import { track } from "@/lib/track";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PracticeInvitation } from "@/components/practice-invitation";
import { OpeningPaths } from "@/components/opening-paths";
import river from "@/assets/currents-river-loop.webm.asset.json";
import fireTall from "@/assets/fullfire-clean-portrait-compatible.mp4.asset.json";
import fire from "@/assets/fullfire-seamless-landscape.mp4.asset.json";
import fireTallWebm from "@/assets/fullfire-clean-portrait.webm.asset.json";
import fireWebm from "@/assets/fullfire-seamless-landscape.webm.asset.json";
import firePoster from "@/assets/fullfire-clean-portrait.jpg";
import firePosterWide from "@/assets/fullfire-frame-landscape.jpg";
import { openingTabVisible } from "@/lib/opening-tab";
import trailLandscapeSprite from "@/assets/mystic-mountain-motion-landscape.json";
import paintLandscapeSprite from "@/assets/mystic-paint-sprite-landscape.json";
import paintPortraitSprite from "@/assets/mystic-paint-sprite-portrait.json";
import trailPortraitSprite from "@/assets/mystic-mountain-motion-portrait.json";
import skyLandscape from "@/assets/mystic-prairie-loop-landscape.mp4.asset.json";
import skyPortrait from "@/assets/mystic-prairie-loop-portrait.mp4.asset.json";
import skyLandscapeWebm from "@/assets/mystic-prairie-loop-landscape.webm.asset.json";
import skyPortraitWebm from "@/assets/mystic-prairie-loop-portrait.webm.asset.json";
import skyLandscapePoster from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import skyPortraitPoster from "@/assets/mystic-prairie-loop-portrait.jpg.asset.json";
import gustSprite from "@/assets/mystic-gust-sprite.json";
import { createTrailSprite } from "@/lib/trail-sprite";
import { HOMEPAGE_SCROLL_LENGTH, homepageJourney, fireSceneMotion } from "@/lib/fire-scroll";
import { credentialsAssembly } from "@/lib/credentials-motion";
import { startTabPhraseCycle, TAB_CTA } from "@/lib/tab-phrase-cycle";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [
    { title: "The Mystic Method: Imagine Something New" },
    { name: "description", content: "A new approach to productivity. Explore imagination, discover Currents, and take five with a guided relaxation." },
    { property: "og:title", content: "The Mystic Method: Imagine Something New" },
    { property: "og:description", content: "What is now proved was once only imagined." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FireHome,
});

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Cycles the invitation tab between the call to action and short inspiring phrases. */
function TryTabLabel() {
  const box = useRef<HTMLSpanElement>(null);
  const first = useRef<HTMLSpanElement>(null);
  const second = useRef<HTMLSpanElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!box.current || !first.current || !second.current) return;
    return startTabPhraseCycle(box.current, [first.current, second.current], arrow.current);
  }, []);
  return <>
    <span ref={box} className="ember-try-tab-phrases" aria-hidden="true">
      <span ref={first} className="ember-try-tab-phrase">{TAB_CTA}</span>
      <span ref={second} className="ember-try-tab-phrase" />
    </span>
    {" "}
    <span ref={arrow} className="ember-try-tab-arrow" aria-hidden="true"><ArrowDown size={14} /></span>
  </>;
}

function FireHome() {
  const { hash } = useLocation();
  const tryTab = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const feature = useRef<HTMLDivElement>(null);
  const signup = useRef<HTMLDivElement>(null);
  const credBadge = useRef<HTMLButtonElement>(null);
  const footer = useRef<HTMLElement>(null);
  const [defOpen, setDefOpen] = useState(false);
  const fireVideo = useRef<HTMLVideoElement>(null);
  const fireNeedsWebm = useRef(false);
  const recoverFirePlayback = () => {
    const video = fireVideo.current;
    if (!video || fireNeedsWebm.current) return;
    fireNeedsWebm.current = true;
    video.src = window.innerWidth <= (scene.current?.clientHeight || window.innerHeight) ? fireTallWebm.url : fireWebm.url;
    video.load();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) void video.play().catch(() => {});
  };
  const trailCanvas = useRef<HTMLCanvasElement>(null);
  const skyVideo = useRef<HTMLVideoElement>(null);
  const paintCanvas = useRef<HTMLCanvasElement>(null);
  const gustCanvas = useRef<HTMLCanvasElement>(null);
  const jumpToInvitation = (animate = false) => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate && !reduce && !document.documentElement.dataset["mysticJumping"]) {
      const veil = document.createElement("div");
      veil.style.cssText = "position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0";
      veil.style.background = "oklch(0.12 0.01 60)";
      document.documentElement.dataset["mysticJumping"] = "1";
      document.body.appendChild(veil);
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-in", fill: "forwards" }).finished.then(() => {
        jumpToInvitation(true);
        veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: "ease-out", fill: "forwards" }).finished.then(() => { veil.remove(); delete document.documentElement.dataset["mysticJumping"]; });
      });
      return;
    }
    const viewport = scene.current?.clientHeight || window.innerHeight;
    window.scrollTo({ top: (wrap.current?.offsetTop || 0) + HOMEPAGE_SCROLL_LENGTH * viewport, behavior: "instant" });
    if (tryTab.current) { tryTab.current.dataset["exiting"] = "true"; tryTab.current.inert = true; }
    document.getElementById("try-mystic-method")?.focus({ preventScroll: true });
    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      signup.current?.getAnimations().forEach(animation => animation.cancel());
      signup.current?.animate([{ opacity: 0, transform: "translate3d(0, 75vh, 0)" }, { opacity: 1, transform: "translate3d(0, 0, 0)" }], { duration: 1150, delay: 120, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      scene.current?.querySelector(".ember-sky")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 950, easing: "ease-out" });
    }
  };
  useLayoutEffect(() => {
    let returning = false;
    try { returning = sessionStorage.getItem("mystic-return-to-invitation") === "yes"; sessionStorage.removeItem("mystic-return-to-invitation"); } catch { /* Hash navigation still works. */ }
    if (hash === "try-mystic-method" || returning) {
      jumpToInvitation();
      const sky = scene.current?.querySelector(".ember-sky");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const arrival = sky?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 200 : 950, easing: "ease-out", fill: "backwards" });
      const cardArrival = signup.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 200 : 650, delay: reduced ? 0 : 120, easing: "ease-out", fill: "backwards" });
      return () => { arrival?.cancel(); cardArrival?.cancel(); };
    }
    return undefined;
  }, [hash]);
  useEffect(() => {
    track("homepage_view", {}, true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    scene.current?.querySelectorAll("video[autoplay]").forEach((v) => { if (!(v instanceof HTMLVideoElement)) return; v.playbackRate = .8; if (reduce.matches) v.pause(); else void v.play().catch(() => {}); });
    for (const v of [skyVideo.current, fireVideo.current]) if (v) { v.muted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); }
    let spritePlayer: ReturnType<typeof createTrailSprite> | undefined;
    let spriteWide: boolean | undefined;
    let skyVisible = false;
    let paintPlayer: ReturnType<typeof createTrailSprite> | undefined;
    let gustPlayer: ReturnType<typeof createTrailSprite> | undefined;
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
    let frame = 0;
    let viewport = window.innerHeight;
    const update = () => {
      const el = scene.current, w = wrap.current;
      if (!el || !w) return;
      const scroll = Math.max(0, -w.getBoundingClientRect().top / viewport);
      const motion = homepageJourney(scroll, viewport);
      for (const m of [1, 4, 8, 12, 16, HOMEPAGE_SCROLL_LENGTH - .3]) if (scroll >= m) track("scroll_depth", { screens: Math.round(m) }, true);
      if (tryTab.current) {
        const exiting = !openingTabVisible(scroll, motion.project.signup);
        tryTab.current.dataset["exiting"] = String(exiting);
        tryTab.current.inert = exiting;
      }
      const showFire = motion.white < .999;
      if (showFire && !fireVisible && fireVideo.current) fireVideo.current.currentTime = 0;
      fireVisible = showFire;
      if (showFire) { if (fireVideo.current?.paused) resumeFire(); }
      else fireVideo.current?.pause();
      spritePlayer?.update(motion.trailProgress);
      skyVisible = motion.sky > .001;
      if (skyVisible && skyVideo.current?.paused) play(skyVideo.current);
      else if (!skyVisible && !skyVideo.current?.dataset["practiceHandoff"]) skyVideo.current?.pause();
      paintPlayer?.update(motion.paintProgress);
      el.style.setProperty("--paint-dark", String(motion.paintDark));
      const s = el.style;
      const fireMotion = fireSceneMotion(scroll);
      s.setProperty("--fire-scale", String(fireMotion.scale));
      s.setProperty("--fire-lift", `${fireMotion.lift}%`);
      // Ghosted behind the quote, then fully gone exactly as the trail arrives.
      s.setProperty("--fire-dark", String(clamp((scroll - .05) / 1.6) * .82 + clamp((scroll - 3.35) / .6) * .18));
      s.setProperty("--logo", String(motion.opening.opacity));
      s.setProperty("--logo-scale", String(motion.opening.scale));
      s.setProperty("--cue", String(1 - clamp(scroll / .2)));
      s.setProperty("--opening-space", String(1 - clamp(scroll / .8)));
      const paths = el.querySelector<HTMLElement>(".opening-paths");
      if (paths) paths.inert = scroll > .2;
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
      if (footer.current) footer.current.dataset["open"] = String(motion.project.signup >= .95);
      s.setProperty("--signup-rise", `${(1 - motion.project.signup) * viewport}px`);
      gustPlayer?.update(motion.gustProgress);
      s.setProperty("--cred-assembly", String(credentialsAssembly(motion.gustProgress, reduce.matches)));
      if (credBadge.current) {
        credBadge.current.dataset["shown"] = String(motion.badgeVisible);
        s.setProperty("--badge-exit", String(motion.badgeExit));
      }
      el.dataset["timelineReady"] = "true";
    };
    // Follow the page position frame-by-frame while it is moving, so missed or coalesced scroll events
    // (momentum scrolling, in-app browsers, a non-window scroller) can never leave the scene frozen.
    let lastTop = NaN;
    const tick = () => {
      const top = wrap.current?.getBoundingClientRect().top ?? 0;
      if (top !== lastTop) { lastTop = top; try { update(); } catch (error) { console.error(error); } }
      frame = requestAnimationFrame(tick);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(tick); };
    const fitAgency = () => {
      const heading = scene.current?.querySelector<HTMLElement>(".ember-agency-copy h2");
      const name = heading?.querySelector("em");
      if (!heading || !name) return;
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;
      const font = getComputedStyle(name);
      context.font = `${font.fontStyle} ${font.fontWeight} 144px ${font.fontFamily}`;
      const width = context.measureText(name.textContent || "").width;
      if (width > 0) heading.style.setProperty("--agency-font-size", `${Math.min(72, 144 * heading.clientWidth * .8 / (width * 1.04))}px`);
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
      // Select explicitly: some mobile browsers ignore <source media> on videos.
      const openingFire = fireVideo.current;
      if (openingFire) {
        const portrait = window.innerWidth <= viewport;
        const webm = fireNeedsWebm.current || openingFire.canPlayType("video/webm") !== "";
        const asset = portrait ? (webm ? fireTallWebm : fireTall) : (webm ? fireWebm : fire);
        openingFire.poster = portrait ? firePoster : firePosterWide;
        if (openingFire.getAttribute("src") !== asset.url) {
          openingFire.src = asset.url;
          openingFire.load();
          resumeFire();
        }
      }
      const canvas = trailCanvas.current;
      if (canvas) {
        if (spriteWide !== wide) {
          spritePlayer?.destroy();
          spritePlayer = createTrailSprite(canvas, wide ? trailLandscapeSprite : trailPortraitSprite, { smooth: true });
          paintPlayer?.destroy();
          if (paintCanvas.current) paintPlayer = createTrailSprite(paintCanvas.current, wide ? paintLandscapeSprite : paintPortraitSprite);
          gustPlayer?.destroy();
          if (gustCanvas.current) gustPlayer = createTrailSprite(gustCanvas.current, gustSprite);
          spriteWide = wide;
        }
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        spritePlayer?.resize(Math.round(canvas.clientWidth * ratio), Math.round(viewport * ratio));
        paintPlayer?.resize(Math.round(canvas.clientWidth * ratio), Math.round(viewport * ratio));
        gustPlayer?.resize(Math.round(canvas.clientWidth * ratio), Math.round(viewport * ratio));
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
      lastTop = NaN; on();
    };
    // Keyboard and screen-reader focus moves the journey to where the focused control is fully visible.
    const reveal = (test: (m: ReturnType<typeof homepageJourney>) => boolean) => {
      const w = wrap.current; if (!w) return;
      for (let t = 0; t <= HOMEPAGE_SCROLL_LENGTH; t += .05) if (test(homepageJourney(t, viewport))) { window.scrollTo({ top: w.offsetTop + t * viewport, behavior: "instant" }); return; }
    };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as Node;
      // Pointer focus must never move a button between touch-down and click.
      // Keyboard/assistive focus only reveals controls that are actually offscreen.
      if (pointerFocus) return;
      const current = homepageJourney(Math.max(0, -(wrap.current?.getBoundingClientRect().top ?? 0) / viewport), viewport);
      if (signup.current?.contains(el) && current.project.signup < .95) reveal(m => m.project.signup >= .999);
      else if (feature.current?.contains(el) && current.project.cardOpacity < .95) reveal(m => m.project.cardOpacity >= .95 && m.project.signup < .05);
      else if (credBadge.current?.contains(el) && !current.badgeVisible) reveal(m => m.badgeVisible);
    };
    let pointerFocus = false;
    const pointerDown = () => { pointerFocus = true; };
    const keyboard = () => { pointerFocus = false; };
    document.addEventListener("pointerdown", pointerDown, true);
    document.addEventListener("keydown", keyboard, true);
    scene.current?.addEventListener("focusin", onFocus);
    const observer = new ResizeObserver(measure);
    if (scene.current) observer.observe(scene.current);
    measure(); update();
    void document.fonts.ready.then(() => { if (scene.current) measure(); });
    reduce.addEventListener("change", measure);
    document.addEventListener("scroll", on, { passive: true, capture: true }); addEventListener("touchmove", on, { passive: true }); addEventListener("wheel", on, { passive: true }); addEventListener("resize", measure);
    return () => { document.removeEventListener("pointerdown", pointerDown, true); document.removeEventListener("keydown", keyboard, true); scene.current?.removeEventListener("focusin", onFocus); spritePlayer?.destroy(); paintPlayer?.destroy(); gustPlayer?.destroy(); observer.disconnect(); reduce.removeEventListener("change", measure); document.removeEventListener("scroll", on, { capture: true }); removeEventListener("touchmove", on); removeEventListener("wheel", on); removeEventListener("resize", measure); document.removeEventListener("visibilitychange", resumeFire); removeEventListener("pageshow", resumeFire); cancelAnimationFrame(frame); };
  }, []);

  return <>
    <Button ref={tryTab} variant="quiet" className="ember-try-tab" data-exiting="true" inert aria-label={TAB_CTA} onClick={() => { track("try_tab_tap"); jumpToInvitation(true); }}><TryTabLabel /></Button>
    <main className="ember-home" ref={wrap}>
      <a className="mystic-skip" href="#try-mystic-method" onClick={(e) => { e.preventDefault(); jumpToInvitation(); }}>Skip to Try The Mystic Method</a>
      <section className="sr-only" aria-labelledby="described-title">
        <h2 id="described-title">Welcome to The Mystic Method. Bring your imagination.</h2>
        <p>Consider this your private seat beside the storyteller. We’ll put the scenery into words; you can give it whatever shape you like. No picture in your mind? No problem. Follow the textures, the movement, the feeling. There’s room for you here.</p>
        <p>Our travelling companions are fire, earth, wind, and water. A secret elemental thread runs through the whole adventure. And there’s a fifth companion we’ll meet along the way: the creativity you bring with you.</p>
        <h3>Scene one: the fire</h3>
        <p>Night has settled around an open-air bonfire. Three rows of thick timber spell THE, MYSTIC, METHOD. Flames curl around the letters; little sparks take the night shift among the stars. Below, a bed of glowing logs gives way to rough, dark ground. There’s space to linger.</p>
        <h3>Your first bit of magic: choose a path</h3>
        <p>Which path do you want to take? The scenic route sends the choices flying away, and a ribbon of real flame writes “just scroll” in the air. It keeps gently dancing until you move on. Scroll whenever you’re ready: we’ll lean closer to those glowing logs, then follow the trail.</p>
        <p>Prefer the direct flight? Water pours over the burning name. Fire gives way to steam, and a button announces “The plane has landed.” Choose it to arrive straight at the invitation to explore an area of your life where you want more. Same destination, less hiking. Both choices follow this tour, along with a skip link if you’d like to go straight there.</p>
        <h3>Scene two: a whisper in the dark</h3>
        <p>Over the fire, a thought drifts into view: “What is now proved was once only imagined.” William Blake wrote that. Once, even a trail was just a possibility. Let the words linger as the bonfire gives way to the mountains.</p>
        <h3>Scene three: the trail</h3>
        <p>Now you’re walking. Look down at a rugged mountain trail, with greenery stirring in a gentle breeze on both sides. At the lookout, your gaze lifts to a beautiful lake far below, rippling in the embrace of mountains. The last words settle over the water: The Mystic Method is a design thinking methodology. Your gaze keeps rising toward the moving clouds as the scene fades. This is earth: something solid beneath your imagination, a place to begin.</p>
        <h3>Scene four: the paint</h3>
        <p>Suddenly, giant paintbrushes sweep across your view. Thick, joyful strokes of pink, teal, coral and gold, faster and faster, until every inch is covered in color. Over the paint, more words pop in: That will help increase your creativity… your productivity… and your impact.</p>
        <p>And here’s our fifth element: creativity. Not something you have to find outside yourself, but the spark you bring. Imagine it turning all these colors into something that didn’t exist a moment ago. That’s the spirit of The Mystic Method: making room for what you can imagine, then bringing it to life.</p>
        <h3>Scene five: the gust</h3>
        <p>The paint is swept away and you’re looking at a clean white page. Then, like the tornado in The Wizard of Oz, a huge gust of wind rushes through from left to right, carrying words that tumble and spin and land, one by one, into a bold poster: {CRED_TEXT}</p>
        <h3>Scene six: the open sky</h3>
        <p>The gust leaves us beneath a wide blue sky, with clouds wandering above a golden prairie. Our featured project, Catch a Current, offers a little breathing room: a river flowing beneath you, seen from above. Water has travelled with us too, from the direct flight’s splash to the mountain lake and this moving river.</p>
        <p>Then a paper-like invitation settles into the sky: “What’s an area of your life where you want more?” My personal life. A relationship. Money. Work. My spirituality. Choose whatever calls to you, then Continue into your own Mystic Method practice.</p>
        <p>Fire sparks. Earth grounds. Wind carries. Water flows. Creativity makes a new possibility out of it all. That’s our journey; what comes next belongs to you.</p>
      </section>
      <div className="ember-scene" ref={scene}>
        <div className="ember-fire ember-burning" aria-hidden="true"><div className="ember-opening-media"><video ref={fireVideo} muted loop playsInline autoPlay preload="auto" poster={firePoster} onError={recoverFirePlayback} /></div></div>
        <div className="ember-black" aria-hidden="true" />
        <section className="ember-opening" aria-label="The Mystic Method">
          <h1><span className="sr-only">The Mystic Method</span></h1>
        </section>
        <OpeningPaths onLand={() => jumpToInvitation(true)} />
        <section className="ember-quote" aria-hidden="true">
          <blockquote><p><span>What is now proved</span><em>was once only</em><span>imagined.</span></p><cite>William Blake</cite></blockquote>
        </section>
        <div className="ember-white" aria-hidden="true" />
        <div className="ember-trail" aria-hidden="true"><canvas ref={trailCanvas} /></div>
        <div className="ember-rain" aria-hidden="true"><canvas ref={paintCanvas} /></div>
        <div className="ember-sky" aria-hidden="true"><video ref={skyVideo} muted loop playsInline preload="none" poster={skyPortraitPoster.url} /></div>
         <section className="ember-agency-copy" aria-hidden="true"><h2><em>The Mystic Method</em> is a <span className="ember-word-cyan ember-pop-word">design</span> <span className="ember-word-coral ember-pop-word">thinking</span> <span className="ember-word-yellow ember-pop-word">methodology</span><span className="ember-final-period">.</span></h2></section>
         <section className="ember-mystical-copy" aria-hidden="true"><h2>That will help increase your <span className="ember-word-cyan ember-pop-word">creativity,</span> <span className="ember-word-coral ember-pop-word">productivity,</span> <span className="ember-tied-and">and</span> <span className="ember-word-yellow ember-pop-word">impact</span><span className="ember-final-period">.</span></h2></section>
         <div className="ember-gust" aria-hidden="true"><canvas ref={gustCanvas} /></div>
         <section className="ember-cred-copy" aria-hidden="true"><h2 className="ember-cred-poster"><WindWords /></h2></section>
         <Button ref={credBadge} variant="quiet" type="button" className="ember-def-badge" onClick={() => setDefOpen(true)}>What is design thinking?</Button>
    <div className="mystic-agency-stage">
      <h2 className="mystic-agency-sub">Featured project</h2>
      <div className="mystic-agency-feature" ref={feature}>
      <div className="mystic-project-card-motion">
      <a href="https://catchacurrent.com" className="mystic-currents-card" aria-label="Currents — a productivity app that helps you attain enlightenment">
        <video className="mystic-currents-river" muted loop playsInline autoPlay preload="auto" aria-hidden="true"><source src={river.url} type="video/webm" /></video>
        <span className="mystic-currents-copy">Currents is a productivity app that helps you attain enlightenment.</span>
        <span className="mystic-currents-cta">catchacurrent.com <ArrowUpRight size={15} /></span>
      </a>
      </div>
      </div>
       <div className="mystic-signup-motion" ref={signup}><PracticeInvitation /></div>
    </div>
        {defOpen && <DefinitionCard onClose={() => setDefOpen(false)} />}
        <footer ref={footer} className="mystic-prompts-footer ember-footer"><Link to="/prompts">Version history</Link></footer>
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
  [["Stanford", "cp-heavy cp-violet"], ["d.school", "cp-serif cp-violet"]],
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

