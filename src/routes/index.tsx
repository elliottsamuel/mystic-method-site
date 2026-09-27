import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Check, Info, X } from "lucide-react";
import prairieWide from "@/assets/prairie-wide.jpg";
import grassBladesSheet from "@/assets/grass-blades-sheet.png";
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

const grassBlades = Array.from({ length: 10 }, (_, index) => index + 1);
const frontBlades = Array.from({ length: 14 }, (_, index) => index + 1);
const focusOptions = ["A single post", "My overall strategy", "I’m just getting started"] as const;
const glassPanes = [
  { clip: "0 0, 31% 0, 22% 100%, 0 100%", entry: "-55vw, -18vh", rotation: "-13deg", delay: ".02s" },
  { clip: "26% 0, 56% 0, 45% 57%, 19% 100%", entry: "8vw, -75vh", rotation: "9deg", delay: ".08s" },
  { clip: "53% 0, 79% 0, 71% 100%, 43% 58%", entry: "18vw, -70vh", rotation: "-8deg", delay: ".14s" },
  { clip: "77% 0, 100% 0, 100% 100%, 69% 100%", entry: "58vw, -8vh", rotation: "14deg", delay: ".05s" },
  { clip: "0 0, 24% 0, 38% 48%, 0 61%", entry: "-62vw, 4vh", rotation: "18deg", delay: ".18s" },
  { clip: "22% 0, 54% 0, 61% 43%, 37% 51%", entry: "-26vw, -70vh", rotation: "-11deg", delay: ".23s" },
  { clip: "54% 0, 83% 0, 69% 47%, 60% 44%", entry: "31vw, -68vh", rotation: "12deg", delay: ".29s" },
  { clip: "82% 0, 100% 0, 100% 61%, 68% 47%", entry: "62vw, -3vh", rotation: "-17deg", delay: ".2s" },
  { clip: "0 59%, 37% 47%, 30% 100%, 0 100%", entry: "-64vw, 19vh", rotation: "-9deg", delay: ".33s" },
  { clip: "37% 48%, 61% 43%, 56% 100%, 30% 100%", entry: "-8vw, 72vh", rotation: "14deg", delay: ".38s" },
  { clip: "61% 43%, 70% 47%, 84% 100%, 56% 100%", entry: "16vw, 76vh", rotation: "-12deg", delay: ".43s" },
  { clip: "70% 47%, 100% 60%, 100% 100%, 83% 100%", entry: "64vw, 24vh", rotation: "9deg", delay: ".35s" },
  { clip: "7% 17%, 29% 8%, 38% 48%, 13% 61%", entry: "-46vw, -48vh", rotation: "21deg", delay: ".48s" },
  { clip: "31% 4%, 55% 9%, 61% 43%, 38% 48%", entry: "2vw, -68vh", rotation: "-16deg", delay: ".52s" },
  { clip: "61% 9%, 89% 14%, 70% 47%, 61% 43%", entry: "45vw, -52vh", rotation: "19deg", delay: ".56s" },
  { clip: "13% 61%, 38% 48%, 31% 92%, 4% 87%", entry: "-58vw, 52vh", rotation: "-15deg", delay: ".59s" },
  { clip: "38% 48%, 61% 43%, 56% 94%, 31% 92%", entry: "4vw, 76vh", rotation: "11deg", delay: ".63s" },
  { clip: "61% 43%, 70% 47%, 94% 88%, 56% 94%", entry: "54vw, 56vh", rotation: "-18deg", delay: ".67s" },
] as const;
function Index() {
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [closing, setClosing] = useState<"info" | "choice" | "social" | null>(null);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [focusChoice, setFocusChoice] = useState<(typeof focusOptions)[number] | null>(null);
  const [glassCycle, setGlassCycle] = useState(0);
  const closeTimer = useRef<number | null>(null);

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
      setFocusChoice(null);
      setClosing(null);
    }, 300);
  };

  const closeSocial = () => {
    if (closing) return;
    setClosing("social");
    closeTimer.current = window.setTimeout(() => {
      setSelected(null);
      setFocusChoice(null);
      setClosing(null);
    }, 1050);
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
    setFocusChoice(null);
    setGlassCycle((cycle) => cycle + 1);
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
        <div className={`glass-modal glass-palette-${focusChoice ? focusOptions.indexOf(focusChoice) + 1 : 0} ${closing === "social" ? "modal-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="glass-title">
          <div key={glassCycle} className="glass-field" aria-hidden="true">
            {glassPanes.map((pane, index) => (
              <span
                key={index}
                className={`glass-pane glass-pane-${(index % 6) + 1}`}
                style={{
                  "--glass-clip": `polygon(${pane.clip})`,
                  "--glass-entry": pane.entry,
                  "--glass-rotation": pane.rotation,
                  "--glass-delay": pane.delay,
                  "--glass-exit-delay": `${(glassPanes.length - index) * 0.018}s`,
                } as CSSProperties}
              />
            ))}
          </div>
          <div className="glass-content">
            <div className="glass-intro">
              <p>Whatever you want to create is easier than you think.</p>
              <p>The Mystic Method is about helping you channel your best ideas...</p>
            </div>
            <div className="glass-focus">
              <p className="glass-kicker">Choose your path</p>
              <h2 id="glass-title">What do you want to focus on?</h2>
              <div className="glass-options">
                {focusOptions.map((option, index) => (
                  <Button
                    key={option}
                    variant="quiet"
                    type="button"
                    aria-pressed={focusChoice === option}
                    className={`glass-option glass-option-${index + 1}`}
                    onClick={() => {
                      setFocusChoice(option);
                      setGlassCycle((cycle) => cycle + 1);
                    }}
                  >
                    <span>{option}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <Button variant="quiet" aria-label="Close expanded view" onClick={closeSocial} className="glass-close"><span aria-hidden="true">×</span></Button>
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