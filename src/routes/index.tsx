import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowLeft, Check, Info, X } from "lucide-react";
import prairieWide from "@/assets/prairie-wide.jpg";
import grassBladesSheet from "@/assets/grass-blades-sheet.png";
import signupRock from "@/assets/signup-rock.png";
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
  { lead: "A lovable", thing: "website", experience: "website experience", slug: "website", station: "leaf-web" },
  { lead: "Captivating", thing: "marketing", experience: "marketing campaign experience", slug: "marketing-campaign", station: "leaf-campaign" },
  { lead: "A world-class", thing: "product", experience: "product experience", slug: "product", station: "leaf-product" },
] as const;

const grassBlades = Array.from({ length: 10 }, (_, index) => index + 1);
const frontBlades = Array.from({ length: 14 }, (_, index) => index + 1);
const focusOptions = ["A single post", "My overall strategy", "I’m just getting started"] as const;
const glassPanes = [
  { clip: "-2% -2%, 39% -2%, 31% 49%, -2% 62%", entry: "-64vw, -30vh", rotation: "-18deg", exit: "-108vw, -8vh", exitRotation: "-27deg", delay: ".02s" },
  { clip: "35% -2%, 72% -2%, 61% 45%, 30% 50%", entry: "-5vw, -82vh", rotation: "13deg", exit: "-104vw, -7vh", exitRotation: "22deg", delay: ".1s" },
  { clip: "69% -2%, 102% -2%, 102% 58%, 61% 46%", entry: "64vw, -24vh", rotation: "-15deg", exit: "106vw, -6vh", exitRotation: "-24deg", delay: ".06s" },
  { clip: "-2% 57%, 31% 47%, 42% 102%, -2% 102%", entry: "-72vw, 19vh", rotation: "15deg", exit: "-110vw, 5vh", exitRotation: "25deg", delay: ".2s" },
  { clip: "30% 48%, 62% 44%, 70% 102%, 41% 102%", entry: "-6vw, 80vh", rotation: "-12deg", exit: "105vw, 8vh", exitRotation: "-21deg", delay: ".28s" },
  { clip: "62% 44%, 102% 56%, 102% 102%, 69% 102%", entry: "70vw, 28vh", rotation: "17deg", exit: "109vw, 7vh", exitRotation: "27deg", delay: ".16s" },
] as const;
function Index() {
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [closing, setClosing] = useState<"info" | "choice" | "social" | null>(null);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [focusChoice, setFocusChoice] = useState<(typeof focusOptions)[number] | null>(null);
  const [socialStep, setSocialStep] = useState<"intro" | "focus">("intro");
  const [glassCycle, setGlassCycle] = useState(0);
  const closeTimer = useRef<number | null>(null);
  const rockPreload = useRef<Promise<void> | null>(null);
  const openingChoice = useRef(false);

  const preloadRock = () => {
    if (rockPreload.current) return rockPreload.current;
    rockPreload.current = new Promise((resolve) => {
      const image = new Image();
      const finish = () => resolve();
      image.addEventListener("load", finish, { once: true });
      image.addEventListener("error", finish, { once: true });
      image.src = signupRock;
      if (image.complete) resolve();
    });
    return rockPreload.current;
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
      setFocusChoice(null);
      setSocialStep("intro");
      setClosing(null);
    }, 300);
  };

  const closeSocial = () => {
    if (closing) return;
    setClosing("social");
    closeTimer.current = window.setTimeout(() => {
      setSelected(null);
      setFocusChoice(null);
      setSocialStep("intro");
      setClosing(null);
    }, 650);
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

  useEffect(() => {
    void preloadRock();
  }, []);

  const choose = async (option: (typeof options)[number]) => {
    if (selected || showInfo || openingChoice.current) return;
    openingChoice.current = true;
    if (option.slug !== "social-media") await preloadRock();
    setSelected(option);
    openingChoice.current = false;
    setFocusChoice(null);
    setSocialStep("intro");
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
        <div className={`glass-modal glass-palette-${focusChoice ? focusOptions.indexOf(focusChoice) + 1 : 0} ${socialStep === "focus" ? "show-glass-focus" : ""} ${closing === "social" ? "modal-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="glass-title">
          <div key={glassCycle} className="glass-field" aria-hidden="true">
            {glassPanes.map((pane, index) => (
              <span
                key={index}
                className={`glass-pane glass-pane-${(index % 6) + 1}`}
                style={{
                  "--glass-clip": `polygon(${pane.clip})`,
                  "--glass-entry": pane.entry,
                  "--glass-rotation": pane.rotation,
                  "--glass-exit": pane.exit,
                  "--glass-exit-rotation": pane.exitRotation,
                  "--glass-delay": pane.delay,
                  "--glass-exit-delay": `${(glassPanes.length - index) * 0.012}s`,
                } as CSSProperties}
              />
            ))}
          </div>
          <div className="glass-shade" aria-hidden="true" />
          <div className="glass-journey">
            <div className="glass-intro">
              <h2 id="glass-title">Creating viral social media content is easy with the Mystic Method.</h2>
              <Button variant="quiet" type="button" className="glass-next" onClick={() => setSocialStep("focus")}>
                <span>Next</span>
              </Button>
            </div>
            <div className="glass-focus">
              <Button variant="quiet" type="button" className="glass-back" aria-label="Back to introduction" onClick={() => setSocialStep("intro")}>
                <ArrowLeft aria-hidden="true" /><span>Back</span>
              </Button>
              <p className="glass-kicker">Choose Your Path</p>
              <h2>Where do you want to focus?</h2>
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
          <div className="choice-modal-stage">
            <div className="choice-modal-panel">
              <img className="choice-modal-rock" src={signupRock} alt="" width={1024} height={1024} aria-hidden="true" />
              <div className="choice-modal-content">
            {savedEmail ? (
              <h2 id="soon-title"><Check className="mr-2 inline" />We’ll email you as soon as the {selected.experience} is ready.</h2>
            ) : (
              <>
                <h2 id="soon-title">Enter your email, and we’ll let you know as soon as the {selected.experience} is ready.</h2>
                <form onSubmit={(event) => submit(event)} className="leaf-form">
                  <label className="sr-only" htmlFor="modal-email">Email address</label>
                  <input id="modal-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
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