import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Heart, Info, Instagram, MessageCircle, Music2, Share2, ThumbsUp, X, Youtube } from "lucide-react";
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
  { label: "Social media", experience: "social media content experience", slug: "social-media", station: "leaf-social" },
  { label: "A mobile app", experience: "mobile app experience", slug: "mobile-app", station: "leaf-app" },
  { label: "A website", experience: "website experience", slug: "website", station: "leaf-web" },
  { label: "A marketing campaign", experience: "marketing campaign experience", slug: "marketing-campaign", station: "leaf-campaign" },
  { label: "A product", experience: "product experience", slug: "product", station: "leaf-product" },
] as const;

const grassBlades = Array.from({ length: 10 }, (_, index) => index + 1);
const frontBlades = Array.from({ length: 14 }, (_, index) => index + 1);

function Index() {
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [closing, setClosing] = useState<"info" | "choice" | "social" | null>(null);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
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
      setClosing(null);
    }, 300);
  };

  const closeSocial = () => {
    if (closing) return;
    setClosing("social");
    closeTimer.current = window.setTimeout(() => {
      setSelected(null);
      setClosing(null);
    }, 750);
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
          <span>What are you creating?</span>
          <Button variant="quiet" aria-label="About The Mystic Method" onClick={() => setShowInfo(true)} className="info-trigger"><Info aria-hidden="true" /></Button>
        </div>

        <div className="leaf-field">
          {options.map((option) => (
            <Button key={option.slug} variant="quiet" onClick={() => choose(option)} className={`choice-leaf ${option.station}`}>
              <span>{option.label}</span>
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
        <div className={`social-world-modal ${closing === "social" ? "modal-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Social media" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSocial(); }}>
          <div className="social-world-scene" aria-hidden="true">
            <div className="social-sky" />
            <div className="social-sun" />
            <div className="social-ground" />
            <div className="social-icon social-icon-instagram"><Instagram /><span className="social-face">⌣</span></div>
            <div className="social-icon social-icon-video"><Youtube /><span className="social-face">⌣</span></div>
            <div className="social-icon social-icon-chat"><MessageCircle /><span className="social-face">⌣</span></div>
            <div className="social-icon social-icon-music"><Music2 /><span className="social-face">⌣</span></div>
            <div className="social-icon social-icon-heart"><Heart /><span className="social-face">⌣</span></div>
            <div className="social-icon social-icon-like"><ThumbsUp /><span className="social-face">⌣</span></div>
            <div className="social-icon social-icon-share"><Share2 /><span className="social-face">⌣</span></div>
            <div className="corporate-shadow" />
            <div className="corporate-tower">
              <div className="tower-crown">CORP</div>
              <div className="tower-windows">{Array.from({ length: 30 }, (_, index) => <span key={index} />)}</div>
            </div>
          </div>
          <Button variant="quiet" aria-label="Close expanded view" onClick={closeSocial} className="social-board-close"><X size={25} strokeWidth={1.8} /></Button>
          <div className="social-world-content" onMouseDown={(event) => event.stopPropagation()}>
            <div className="social-world-message">
              <p>Creating a great piece of marketing requires knowing where you want to take your customer.</p>
              <p>The process that follows will guide you through the necessary steps to creating a transformative experience.</p>
            </div>
          </div>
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