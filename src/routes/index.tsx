import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowLeft, Check, Info, X } from "lucide-react";
import prairieWide from "@/assets/prairie-wide.jpg";
import grassBladesSheet from "@/assets/grass-blades-sheet.png";
import handprintBlue from "@/assets/handprint-blue-solid.webp";
import handprintCoral from "@/assets/handprint-coral-solid.webp";
import handprintGreen from "@/assets/handprint-green-solid.webp";
import handprintPinkOne from "@/assets/handprint-pink-1-solid.webp";
import handprintPinkTwo from "@/assets/handprint-pink-2-solid.webp";
import handprintYellow from "@/assets/handprint-yellow-solid.webp";
import focusHandprintsBaked from "@/assets/focus-handprints-baked.webp";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "The Mystic Method — Make Better Things" },
    { name: "description", content: "A simple five-step creative process for making better things." },
    { property: "og:title", content: "The Mystic Method — Make Better Things" },
    { property: "og:description", content: "A simple five-step creative process for making better things." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

const options = [
  { lead: "Viral", thing: "social content", experience: "social media content experience", slug: "social-media", station: "leaf-social" },
  { lead: "An engaging", thing: "mobile app", experience: "mobile app experience", slug: "mobile-app", station: "leaf-app" },
  { lead: "An effective", thing: "website", experience: "website experience", slug: "website", station: "leaf-web" },
  { lead: "Captivating", thing: "marketing", experience: "marketing campaign experience", slug: "marketing-campaign", station: "leaf-campaign" },
  { lead: "A world-class", thing: "product", experience: "product experience", slug: "product", station: "leaf-product" },
] as const;

const handprintSources = [handprintBlue, handprintYellow, handprintCoral, handprintGreen, handprintPinkOne, handprintPinkTwo];
const openingHandprints = [
  { x: 24, y: 12, rotation: -18, size: 34 },
  { x: 76, y: 88, rotation: 24, size: 38 },
  { x: 82, y: 28, rotation: -34, size: 31 },
  { x: 18, y: 68, rotation: 38, size: 36 },
  { x: 52, y: 47, rotation: -5, size: 33 },
];
const scatter = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};
const gustFor = (x: number, y: number, seed: number) => {
  const centeredX = x - 50;
  const centeredY = y - 50;
  const angle = Math.atan2(centeredY, centeredX) + (scatter(seed + 1901) - 0.5) * 0.7;
  const distance = 96 + scatter(seed + 2203) * 54;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    rotation: (scatter(seed + 2503) - 0.5) * 150,
    delay: scatter(seed + 2801) * 0.075,
  };
};
const handprints = Array.from({ length: 84 }, (_, index) => {
  const opening = openingHandprints[index];
  const x = opening?.x ?? -6 + scatter(index + 1) * 112;
  const y = opening?.y ?? -6 + scatter(index + 401) * 112;
  const rotation = opening?.rotation ?? -44 + scatter(index + 809) * 88;
  const size = opening?.size ?? 48 + scatter(index + 1201) * 18;
  const delay = 0.006 * index + 1.7 * (1 - Math.exp(-index / 13));
  const src = index < 20 ? handprintSources[index % handprintSources.length] : (index % 2 === 0 ? handprintPinkOne : handprintPinkTwo);
  return { src, x, y, rotation, size, delay, gust: gustFor(x, y, index) };
});
const rightEdgeHandprints = [
  { src: handprintPinkTwo, x: 98, y: -2, rotation: 14, size: 64, delay: 1.96 },
  { src: handprintPinkOne, x: 104, y: 12, rotation: -24, size: 58, delay: 2.02 },
  { src: handprintPinkTwo, x: 116, y: 38, rotation: 31, size: 62, delay: 2.08 },
  { src: handprintPinkOne, x: 128, y: 22, rotation: -16, size: 68, delay: 2.11 },
  { src: handprintPinkOne, x: 108, y: 66, rotation: -9, size: 64, delay: 2.14 },
  { src: handprintPinkTwo, x: 121, y: 91, rotation: 22, size: 60, delay: 2.2 },
  { src: handprintPinkOne, x: 132, y: 58, rotation: 28, size: 70, delay: 2.22 },
  { src: handprintPinkTwo, x: 126, y: 108, rotation: -21, size: 66, delay: 2.25 },
].map((handprint, index) => ({ ...handprint, gust: gustFor(handprint.x, handprint.y, index + 500) }));

const grassBlades = Array.from({ length: 10 }, (_, index) => index + 1);
const frontBlades = Array.from({ length: 14 }, (_, index) => index + 1);
const focusOptions = ["A single post", "My overall strategy", "I’m just getting started"] as const;
const focusExitHandprints = handprints.slice(56).map((handprint, index) => ({
  ...handprint,
  size: Math.min(handprint.size * 1.42, 94),
  gust: gustFor(handprint.x, handprint.y, index + 700),
}));
function Index() {
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [closing, setClosing] = useState<"info" | "choice" | "social" | null>(null);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [socialStep, setSocialStep] = useState<"reveal" | "focus">("reveal");
  const [focusChoice, setFocusChoice] = useState<(typeof focusOptions)[number] | null>(null);
  const closeTimer = useRef<number | null>(null);

  const goToStep = (step: "reveal" | "focus") => {
    setSocialStep(step);
  };

  const closeInfo = () => {
    if (closing) return;
    setClosing("info");
    closeTimer.current = window.setTimeout(() => {
      setShowInfo(false);
      setClosing(null);
    }, 300);
  };

  const closeChoice = () => {
    if (closing) return;
    setClosing("choice");
    closeTimer.current = window.setTimeout(() => {
      setSelected(null);
      setSocialStep("reveal");
      setFocusChoice(null);
      setClosing(null);
    }, 300);
  };

  const closeSocial = () => {
    if (closing) return;
    setClosing("social");
    closeTimer.current = window.setTimeout(() => {
      setSelected(null);
      setSocialStep("reveal");
      setFocusChoice(null);
      setClosing(null);
    }, 720);
  };

  useEffect(() => {
    if (!selected && !showInfo) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showInfo) closeInfo();
        else if (selected?.slug === "social-media") closeSocial();
        else closeChoice();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected, showInfo, closing]);

  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  const choose = async (option: (typeof options)[number]) => {
    if (selected || showInfo) return;
    setSelected(option);
    setSocialStep("reveal");
    setFocusChoice(null);
    if (option.slug === "social-media") return;
    if (savedEmail) {
      await supabase.from("waitlist_signups").upsert(
        { email: savedEmail, interest: option.slug },
        { onConflict: "email,interest", ignoreDuplicates: true },
      );
      setStatus("done");
    } else {
      setStatus("idle");
    }
  };

  async function submit(event: FormEvent<HTMLFormElement>, interest = selected?.slug ?? "general") {
    event.preventDefault();
    if (!email) return;
    setStatus("sending");
    const { error } = await supabase.from("waitlist_signups").upsert(
      { email: email.trim().toLowerCase(), interest },
      { onConflict: "email,interest", ignoreDuplicates: true },
    );
    if (error) { setStatus("error"); return; }
    setSavedEmail(email.trim().toLowerCase());
    setStatus("done");
  }

  return (
    <main className="bg-background text-foreground">
      <section className="prairie-stage" aria-labelledby="welcome-title">
        <picture className="absolute inset-0">
          <img src={prairieWide} alt="A ground-level view looking upward through towering real grass" width={1920} height={1200} className="prairie-photo h-full w-full object-cover" />
        </picture>
        <div className="prairie-light" />
        <div className="grass-depth grass-depth-back" aria-hidden="true">
          {grassBlades.map((blade) => <span key={blade} className={`grass-blade grass-blade-${blade}`} style={{ backgroundImage: `url(${grassBladesSheet})` }} />)}
        </div>

        <div className="prairie-intro">
          <h1 id="welcome-title">The Mystic Method</h1>
        </div>

        <div className="prairie-question">
          <span className="prairie-question-copy"><span>What do you</span><span>want to create?</span></span>
          <Button variant="quiet" aria-label="About The Mystic Method" onClick={() => setShowInfo(true)} className="info-trigger"><Info aria-hidden="true" /></Button>
        </div>

        <div className="leaf-field">
          {options.map((option) => (
            <Button key={option.slug} variant="quiet" onClick={() => choose(option)} className={`choice-leaf ${option.station}`}>
              <span className="choice-descriptor">{option.lead}</span>
              <span className="choice-thing">{option.thing}</span>
            </Button>
          ))}
        </div>

        <div className="grass-depth grass-depth-front" aria-hidden="true">
          {frontBlades.map((blade) => <span key={blade} className={`grass-blade grass-blade-f${blade}`} style={{ backgroundImage: `url(${grassBladesSheet})` }} />)}
        </div>

        <div className="grass-foreground" aria-hidden="true" />

        <a href="#updates" aria-label="Scroll to email updates" className="prairie-scroll"><span>Updates</span><span aria-hidden="true">↓</span></a>
      </section>

      <section id="updates" className="signup-strip px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase text-accent">Stay in the field</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">See what grows next.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">Leave your email and we’ll let you know as soon as more paths through The Mystic Method are ready.</p>
          {status === "done" && !selected ? <p className="mt-6 font-bold text-accent"><Check className="mr-2 inline" />You’re on the list. We’ll be in touch.</p> : (
            <form onSubmit={(event) => submit(event)} className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input id="footer-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="min-h-12 flex-1 rounded-full border-2 border-input bg-card px-5 text-base outline-none focus:border-secondary" />
              <Button type="submit" disabled={status === "sending"} className="rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90">{status === "sending" ? "Joining…" : "Keep me posted"}</Button>
            </form>
          )}
          {status === "error" && <p className="mt-3 text-sm font-bold text-destructive">That didn’t work. Please try again.</p>}
        </div>
      </section>

      {showInfo && (
        <div className={`info-modal ${closing === "info" ? "modal-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="method-info-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeInfo(); }}>
          <div className="info-modal-stage">
            <div className="info-modal-panel">
              <div id="method-info-title" className="info-modal-copy">
                <p>Your best ideas are channeled from beyond.</p>
                <p>The Mystic Method is a five-step product development methodology that teaches you how to access them.</p>
              </div>
            </div>
            <Button variant="quiet" aria-label="Close" onClick={closeInfo} className="info-close"><X size={25} strokeWidth={1.8} /></Button>
          </div>
        </div>
      )}

      {selected?.slug === "social-media" && (
        <div className={`handprint-modal ${socialStep === "focus" ? "show-focus" : ""} ${closing === "social" ? "modal-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby={socialStep === "focus" ? "focus-title" : "social-reveal-title"}>
          <div className="social-journey-track">
            <section className="social-journey-scene handprint-scene">
              <div className="handprint-field" aria-hidden="true">
                {handprints.map(({ src, x, y, rotation, size, delay, gust }, index) => (
                  <img
                    key={`hand-${index}`}
                    className="painted-handprint exit-handprint"
                    style={{
                      "--hand-x": `${x}%`,
                      "--hand-y": `${y}%`,
                      "--hand-rotation": `${rotation}deg`,
                      "--hand-size": `${size}vmax`,
                      "--hand-delay": `${delay}s`,
                      "--gust-x": `${gust.x}vw`,
                      "--gust-y": `${gust.y}vh`,
                      "--gust-rotation": `${gust.rotation}deg`,
                      "--gust-delay": `${gust.delay}s`,
                      "--exit-delay": `${(handprints.length - index) * 0.0018}s`,
                    } as CSSProperties}
                    src={src}
                    alt=""
                    decoding="async"
                    width={480}
                    height={480}
                  />
                ))}
                {rightEdgeHandprints.map(({ src, x, y, rotation, size, delay, gust }, index) => (
                  <img
                    key={`right-edge-hand-${index}`}
                    className="painted-handprint right-edge-handprint exit-handprint"
                    style={{
                      "--hand-x": `${x}%`,
                      "--hand-y": `${y}%`,
                      "--hand-rotation": `${rotation}deg`,
                      "--hand-size": `${size}vmax`,
                      "--hand-delay": `${delay}s`,
                      "--gust-x": `${gust.x}vw`,
                      "--gust-y": `${gust.y}vh`,
                      "--gust-rotation": `${gust.rotation}deg`,
                      "--gust-delay": `${gust.delay}s`,
                      "--exit-delay": `${index * 0.006}s`,
                    } as CSSProperties}
                    src={src}
                    alt=""
                    decoding="async"
                    width={480}
                    height={480}
                  />
                ))}
              </div>
              <div className="handprint-content">
                <h2 id="social-reveal-title">
                  <span>Whatever you want to create is easier than you think.</span>
                  <span>The Mystic Method is about helping you channel your best ideas...</span>
                </h2>
                <div className="next-paper-wrap">
                  <Button type="button" className="next-paper" onClick={() => goToStep("focus")}>Next</Button>
                </div>
              </div>
            </section>
            <section className="social-journey-scene focus-scene">
              <div className="focus-handprint-field" aria-hidden="true">
                <img className="focus-painted-canvas" src={focusHandprintsBaked} alt="" width={1200} height={1200} decoding="async" />
                {focusExitHandprints.map(({ src, x, y, rotation, size, gust }, index) => (
                  <img
                    key={`focus-hand-${index}`}
                    className="focus-painted-handprint exit-handprint"
                    style={{
                      "--hand-x": `${x}%`,
                      "--hand-y": `${y}%`,
                      "--hand-rotation": `${rotation}deg`,
                      "--hand-size": `${size}vmax`,
                      "--gust-x": `${gust.x}vw`,
                      "--gust-y": `${gust.y}vh`,
                      "--gust-rotation": `${gust.rotation}deg`,
                      "--gust-delay": `${gust.delay}s`,
                      "--exit-delay": `${(focusExitHandprints.length - index) * 0.004}s`,
                    } as CSSProperties}
                    src={src}
                    alt=""
                    decoding="async"
                    width={480}
                    height={480}
                  />
                ))}
              </div>
              <Button variant="quiet" type="button" className="focus-back" onClick={() => goToStep("reveal")} aria-label="Back to introduction"><ArrowLeft aria-hidden="true" /></Button>
              <div className="focus-copy">
                <p className="focus-step">Choose your path</p>
                <h2 id="focus-title">What do you want to focus on?</h2>
                <div className="focus-options">
                  {focusOptions.map((option, index) => (
                    <Button
                      key={option}
                      variant="quiet"
                      type="button"
                      aria-pressed={focusChoice === option}
                      className={`focus-option focus-option-${index + 1}`}
                      onClick={() => setFocusChoice(option)}
                    >
                      <span>{option}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </section>
            <div className="journey-continuous-line" aria-hidden="true"><span /></div>
          </div>
          <Button variant="quiet" aria-label="Close expanded view" onClick={closeSocial} className="handprint-close"><span aria-hidden="true">×</span></Button>
        </div>
      )}

      {selected && selected.slug !== "social-media" && (
        <div className={`choice-modal ${closing === "choice" ? "modal-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="soon-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeChoice(); }}>
          <div className={`choice-modal-stage choice-modal-${selected.slug}`}>
            <div className="choice-modal-panel">
              <div className="choice-modal-content">
            {savedEmail ? (
              <h2 id="soon-title"><Check className="mr-2 inline" />We’ll email you as soon as the {selected.experience} is ready.</h2>
            ) : (
              <>
                <h2 id="soon-title">Enter your email, and we’ll let you know as soon as the {selected.experience} is ready.</h2>
                <form onSubmit={(event) => submit(event)} className="leaf-form">
                  <label className="sr-only" htmlFor="modal-email">Email address</label>
                  <input id="modal-email" autoFocus type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                  <Button type="submit" disabled={status === "sending"}>{status === "sending" ? "Joining…" : "Let me know"}</Button>
                  {status === "error" && <p className="text-sm font-bold text-destructive">That didn’t work. Please try again.</p>}
                </form>
              </>
            )}
              </div>
            </div>
            <Button variant="quiet" aria-label="Close" onClick={closeChoice} className="info-close"><X size={25} strokeWidth={1.8} /></Button>
          </div>
        </div>
      )}
    </main>
  );
}