import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendDeltaWelcome } from "@/lib/delta-email.functions";
import { supabase } from "@/integrations/supabase/client";
import { optOutIfOwner, track } from "@/lib/track";
import hero from "@/assets/db/delta-hero.jpg";
import bridge from "@/assets/db/light-bridge.jpg";
import deltaLogo from "@/assets/db/delta-bridging-logo.png";
import deltaShare from "@/assets/db/delta-bridging-share.jpg.asset.json";
import "@/db.css";

const deltaShareUrl = `https://mysticmethod.com${deltaShare.url}`;

export const Route = createFileRoute("/db")({
  head: () => ({
    meta: [
      { title: "Delta Bridging | Cross the Gap Between Where You Are and Where You Want to Be" },
      { name: "description", content: "Delta Bridging is a new transformational modality using breath and focus to close the gap between where you are and where you want to be. Join the free introductory call." },
      { property: "og:title", content: "Delta Bridging—Cross the bridge" },
      { property: "og:description", content: "What if the gap between where you are and where you want to be could be easier to navigate than you ever imagined? Join the free call." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: deltaShareUrl },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Delta Bridging in golden neon lettering woven into an illuminated bridge" },
      { property: "og:url", content: "https://mysticmethod.com/db" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: deltaShareUrl },
    ],
    links: [
      { rel: "canonical", href: "https://mysticmethod.com/db" },
      { rel: "icon", type: "image/png", href: "/delta-favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Figtree:wght@400;500;600&display=swap" },
      { rel: "preload", as: "image", href: hero },
      { rel: "preload", as: "image", href: deltaLogo },
    ],
  }),
  component: DeltaBridgingPage,
});

const emailSchema = z.string().trim().email().max(255);

const MEANINGS = [
  { glyph: "Δ", title: "The gap", body: "The space between where you are and where you want to be." },
  { glyph: "≋", title: "The river delta", body: "Where the river finally meets the sea." },
  { glyph: "∿", title: "Delta waves", body: "The mind’s deepest state of rest." },
];

const THINKERS = [
  { name: "Ancient mystics", body: "Across traditions, the teaching that the cure for pain is found by going into it." },
  { name: "Carl Jung", body: "Wholeness comes from making the hidden parts of ourselves conscious." },
  { name: "Neville Goddard", body: "Living from the feeling of the life you want, as if it’s already real." },
  { name: "Vadim Zeland, Reality Transurfing", body: "All possible versions of your life already exist; you choose which one to step into." },
  { name: "Jon Kabat-Zinn, Mindfulness-Based Stress Reduction", body: "Decades of research showing that turning toward discomfort with awareness, instead of running from it, reduces stress and improves quality of life." },
  { name: "Gabor Maté", body: "We suppress parts of ourselves to belong, and reclaiming them is part of healing." },
  { name: "Peter Levine, Somatic Experiencing", body: "Stuck energy in the body can be released gently, a little at a time." },
  { name: "Pema Chödrön", body: "Leaning into what’s uncomfortable is a path to freedom." },
];

function DeltaBridgingPage() {
  const [progress, setProgress] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");
  const rippleLayer = useRef<HTMLDivElement>(null);
  const lastRipple = useRef(0);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const welcome = useServerFn(sendDeltaWelcome);

  useEffect(() => {
    track("db_viewed", {}, true);
    let frame = 0;
    const update = () => {
      frame = 0;
      const signup = document.getElementById("cross");
      if (!signup) return;
      const end = signup.offsetTop + signup.offsetHeight / 2 - window.innerHeight / 2;
      setProgress(Math.min(1, Math.max(0, window.scrollY / Math.max(1, end))));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => { if (status === "done") doneRef.current?.focus({ preventScroll: true }); }, [status]);

  const ripple = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !rippleLayer.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = performance.now();
    if (now - lastRipple.current < 140) return;
    lastRipple.current = now;
    const dot = document.createElement("span");
    dot.className = "db-ripple";
    dot.style.left = `${event.clientX}px`;
    dot.style.top = `${event.clientY}px`;
    rippleLayer.current.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "saving") return;
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) { setError("Please enter a valid email address."); return; }
    optOutIfOwner(parsed.data);
    setStatus("saving"); setError("");
    try {
      const { error: saveError } = await supabase.from("delta_bridging_signups").insert({ email: parsed.data.toLowerCase(), first_name: name.trim() || null });
      if (saveError && saveError.code !== "23505") throw saveError;
      track("signup_completed", { source: "db", named: Boolean(name.trim()), returning: saveError?.code === "23505" });
      setStatus("done");
      void welcome({ data: { email: parsed.data, name: name.trim() || undefined } }).catch(() => undefined);
    } catch {
      setError("We couldn’t save your spot. Please try again.");
      setStatus("idle");
    }
  };

  const scrollToCall = () => document.getElementById("cross")?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <main className="db-page" onPointerMove={ripple}>
      <div className="db-ripples" ref={rippleLayer} aria-hidden="true" />

      <div className="db-bridge-line" aria-hidden="true">
        <span className="db-shore db-shore-near" />
        <span className="db-span"><span className="db-light" style={{ transform: `scaleY(${progress})` }} /></span>
        <span className={`db-shore db-shore-far${progress > 0.98 ? " reached" : ""}`} />
      </div>

      <section className="db-hero">
        <img className="db-hero-art" src={hero} alt="" width={1088} height={1920} fetchPriority="high" />
        <div className="db-hero-veil" aria-hidden="true" />
        <div className="db-logo-span">
          <img className="db-logo" src={deltaLogo} alt="Delta Bridging" width={1600} height={800} fetchPriority="high" />
        </div>
        <div className="db-hero-copy">
          <h1>The biggest pain most of us experience in life is the gap between where we are and where we want to be.</h1>
          <p className="db-sub">What if that gap could be easier to navigate than you ever imagined?</p>
          <button type="button" className="db-cta" onClick={scrollToCall}>Join the free call</button>
        </div>
      </section>

      <section className="db-section db-intro">
        <h2>Introducing <em>Delta Bridging</em></h2>
        <p>A new transformational modality, born in a spiritual bookstore in Silicon Valley. Closing the gap between where you are and where you want to be is no longer about all the things you need to do. It can be closed by learning to intentionally take full advantage of your breath and your focus.</p>
      </section>

      <section className="db-section db-meanings" aria-label="Three meanings of delta">
        <p className="db-kicker">Three meanings of delta</p>
        <ul>
          {MEANINGS.map((item, index) => (
            <li key={item.title} className={`db-card db-card-${index}`}>
              <span className="db-glyph" aria-hidden="true">{item.glyph}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="db-section db-question">
        <p>Some physicists suggest that every possible reality already exists at once. If that’s true, why do we work so hard to reach our biggest goals, only to arrive and discover they weren’t what we thought they’d be?</p>
        <figure className="db-bridge-figure">
          <img src={bridge} alt="A bridge of golden light crossing a mist-filled gap at dusk" width={1600} height={1008} loading="lazy" />
        </figure>
        <blockquote>What if you could cross the bridge into your desired reality in a single afternoon, and find out if it’s really the direction you want your life to move in?</blockquote>
      </section>

      <section className="db-section">
        <h2>Life was never meant to be <em>hard.</em></h2>
        <p>Achieving success in life isn’t meant to be a struggle. 2,500 years ago, the Buddha taught that while suffering is part of existence for so many of us, enlightenment is available to every one of us. None of us need to suffer.</p>
      </section>

      <section className="db-section db-does">
        <p>Delta Bridging helps you find—inside yourself—the satisfaction you’ve been seeking out in the world. It helps you become the healer of your own life, and the conscious creator of your own reality.</p>
      </section>

      <section className="db-section db-signup" id="cross" aria-labelledby="db-cross-title">
        {status !== "done" ? (
          <>
            <h2 id="db-cross-title">Cross the <em>bridge.</em></h2>
            <p>Join a free introductory call to learn about Delta Bridging and how you can start practicing it today. On the call, you’ll receive a practice you can learn and use on your own, and you’ll hear about opportunities to work with practitioners who use this technique.</p>
            <form className="db-form" onSubmit={submit} noValidate>
              <label htmlFor="db-name">First name <span>(optional)</span></label>
              <input id="db-name" type="text" autoComplete="given-name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} disabled={status === "saving"} />
              <label htmlFor="db-email">Email</label>
              <input id="db-email" type="email" inputMode="email" autoComplete="email" maxLength={255} required value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "db-error" : undefined} disabled={status === "saving"} />
              {error && <p className="db-error" id="db-error" role="alert">{error}</p>}
              <button type="submit" className="db-cta" disabled={status === "saving"}>{status === "saving" ? "Saving…" : "Save my spot"}</button>
            </form>
          </>
        ) : (
          <div role="status">
            <h2 className="db-done" ref={doneRef} tabIndex={-1}>Thank you for <em>signing up.</em></h2>
            <p>We will send you information about the call as soon as it’s scheduled.</p>
          </div>
        )}
      </section>

      <section className="db-section db-how" aria-labelledby="db-how-title">
        <h2 id="db-how-title">How <em>Delta Bridging</em> works</h2>
        <p>We think of life as a linear journey, where we have to get somewhere. But the place you want to be already exists. It exists in your imagination. The journey isn’t a long road from here to there. It’s a crossing, from one reality into another.</p>

        <h3>Built for the in-between</h3>
        <p>Delta Bridging is for people standing at the edge of a change: a career that no longer fits, a next chapter that hasn’t arrived, the uncertainty of not knowing what’s next. It’s the shaky middle of the bridge, and it’s where this work begins.</p>

        <h3>The way across is through, not around</h3>
        <p>Most of us want to reach a new reality because there’s pain in this one, and we imagine that over there, the pain will be gone. So we run from it. Delta Bridging takes a different approach. You don’t arrive in a new reality by getting rid of your pain. You arrive by transmuting it. To leave one reality and enter another, you have to be in touch with all of yourself, including the parts you’ve learned to hide.</p>

        <h3>Pain is energy that stopped moving</h3>
        <p>Many of us learned to show up a certain way in order to be accepted. It worked, until it didn’t. The emotions we set aside don’t disappear. They get stuck, and they keep us from the life we imagine. Delta Bridging helps you turn your discomfort into a teacher, so that energy can move again.</p>

        <h3>One practice, many mediums</h3>
        <p>Like an artistic style that can be painted in oil, watercolor, or charcoal, Delta Bridging can be practiced through many healing modalities. Breathwork, coaching, astrology, hypnotherapy and energy work can all become a way across.</p>

        <h3>Rooted in ideas that have stood the test of time</h3>
        <ul className="db-thinkers">
          {THINKERS.map((thinker) => (
            <li key={thinker.name}>
              <strong>{thinker.name}</strong>
              <p>{thinker.body}</p>
            </li>
          ))}
        </ul>

        <h3>Your first crossing</h3>
        <p>A single afternoon won’t change everything. But it can be your first crossing: a chance to step into the reality you imagine, feel what it’s like to be there, and find out if it’s truly where you want your life to go. From there, Delta Bridging becomes a practice you can return to as often as you need.</p>

        <h3>A note on care</h3>
        <p>Delta Bridging is a practice for growth and transition. It isn’t therapy, and it isn’t a substitute for medical or mental health care. If you’re carrying deep trauma, we encourage you to work with a licensed therapist alongside or before this practice. We’ll always go at a pace that feels safe.</p>

        <p className="db-how-close">Ready to take your first step onto the bridge?</p>
        <button type="button" className="db-cta" onClick={scrollToCall}>Join the free call</button>
      </section>

      <footer className="db-footer">
        <p className="db-wordmark">Delta Bridging</p>
        <p>Born in Silicon Valley.</p>
      </footer>
    </main>
  );
}
