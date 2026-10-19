import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import flatLogo from "@/assets/mystic-wordmark-flat.png";
import river from "@/assets/currents-river-loop.webm.asset.json";
import fire from "@/assets/mystic-fire-loop.webm.asset.json";
import firePoster from "@/assets/mystic-fire-poster.jpg";
import smoke from "@/assets/mystic-calm-smoke.webm.asset.json";
import { blakeQuote, fireOpening, featuredProject } from "@/lib/fire-scroll";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "The Mystic Method — Glass and Fire" },
    { name: "description", content: "A glass Mystic Method logo floats in firelight before William Blake's words on imagination." },
    { property: "og:title", content: "The Mystic Method — Glass and Fire" },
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
  const stage = useRef<HTMLDivElement>(null);
  const feature = useRef<HTMLDivElement>(null);
  const signup = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    scene.current?.querySelectorAll("video").forEach((v) => { v.playbackRate = .8; if (reduce.matches) v.pause(); else void v.play().catch(() => {}); });
    let frame = 0;
    let travel = 0;
    const measure = () => {
      const f = feature.current, el = scene.current;
      const card = f?.querySelector<HTMLElement>(".mystic-project-card-motion");
      if (f && el && card) travel = f.offsetTop + card.offsetTop + card.offsetHeight / 2 - el.clientHeight / 2;
    };
    const update = () => {
      frame = 0;
      const el = scene.current, w = wrap.current;
      if (!el || !w) return;
      const vh = el.clientHeight;
      const p = clamp(-w.getBoundingClientRect().top / (w.offsetHeight - el.clientHeight));
      const st = stage.current, f = feature.current;
      if (st && f) {
        const motion = featuredProject(-st.getBoundingClientRect().top, vh, travel);
        st.style.setProperty("--agency-fade", String(motion.headline));
        st.style.setProperty("--feature-rise", `${motion.rise}px`);
        st.style.setProperty("--feature-label", String(motion.label));
        st.style.setProperty("--feature-opacity", String(motion.cardOpacity));
        st.style.setProperty("--feature-scale", String(motion.cardScale));
        st.style.setProperty("--signup-opacity", String(motion.signup));
        st.style.setProperty("--signup-rise", `${(1 - motion.signup) * vh}px`);
        st.style.setProperty("--agency-hold", `${motion.duration}px`);
        if (signup.current) signup.current.inert = motion.signup < .1;
        f.inert = motion.cardOpacity < .1;
      }
      const s = el.style;
      s.setProperty("--fire-scale", String(1 + clamp(p / .55) * 1.6));
      s.setProperty("--fire-dark", String(clamp((p - .08) / .4)));
      const logo = fireOpening(Math.max(0, -w.getBoundingClientRect().top / vh));
      s.setProperty("--logo", String(logo.opacity));
      s.setProperty("--logo-scale", String(logo.scale));
      s.setProperty("--cue", String(1 - clamp(p / .05)));
      const quote = blakeQuote(p);
      s.setProperty("--quote", String(quote.reveal));
      s.setProperty("--quote-out", String(quote.exit));
      s.setProperty("--quote-drift", String(quote.drift));
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(() => { measure(); on(); });
    if (feature.current) observer.observe(feature.current);
    if (scene.current) observer.observe(scene.current);
    measure(); update();
    void document.fonts.ready.then(() => { measure(); on(); });
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { observer.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(frame); };
  }, []);

  return <>
    <main className="ember-home" ref={wrap}>
      <div className="ember-scene" ref={scene}>
        <div className="ember-fire" aria-hidden="true"><video muted loop playsInline autoPlay preload="auto" poster={firePoster}><source src={fire.url} type="video/webm" /></video></div>
        <div className="ember-black" aria-hidden="true" />
        <div className="ember-smoke" aria-hidden="true"><video muted loop playsInline autoPlay preload="auto"><source src={smoke.url} type="video/webm" /></video></div>
        <section className="ember-opening" aria-label="The Mystic Method">
          <h1><span className="sr-only">The Mystic Method</span><img src={flatLogo} alt="" width={1920} height={1088} /></h1>
          <Button variant="quiet" className="ember-scroll" aria-label="Scroll to the quote" onClick={() => window.scrollTo({ top: window.innerHeight * 2.2, behavior: "smooth" })}><span>scroll</span><ArrowDown size={36} strokeWidth={1.3} /></Button>
        </section>
        <section className="ember-quote" aria-label="Inspiration">
          <blockquote><p><span>What is now proved</span><em>was once only</em><span>imagined.</span></p><cite>William Blake</cite></blockquote>
        </section>
      </div>
    </main>
    <div className="mystic-agency-stage" ref={stage}>
    <section className="mystic-agency" aria-label="About the Mystic Method">
      <h2 className="mystic-agency-headline"><span>Mystic Method</span> is a new type of creative agency. <em>Where we get mystical.</em></h2>
      <div className="mystic-agency-feature" ref={feature}>
      <p className="mystic-agency-sub">Featured project</p>
      <div className="mystic-project-card-motion">
      <a href="https://catchacurrent.com" className="mystic-currents-card" aria-label="Currents — a productivity app that helps you attain enlightenment">
        <video className="mystic-currents-river" muted loop playsInline autoPlay preload="auto" aria-hidden="true"><source src={river.url} type="video/webm" /></video>
        <span className="mystic-currents-copy">Currents is a productivity app that helps you attain enlightenment.</span>
        <span className="mystic-currents-cta">catchacurrent.com <ArrowUpRight size={15} /></span>
      </a>
      </div>
      </div>
      <div className="mystic-signup-motion" ref={signup} inert><RelaxationSignup /></div>
    </section>
    <div className="mystic-agency-hold" aria-hidden="true" />
    </div>
    <footer className="mystic-prompts-footer"><Link to="/prompts">Version history</Link></footer>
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
            <p className="mystic-relax-note">Leave your email and we'll send you a free five-minute guided relaxation.</p>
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
