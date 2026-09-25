import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Check, Info, X } from "lucide-react";
import prairieWide from "@/assets/prairie-wide.jpg";
import grassForegroundNear from "@/assets/grass-foreground-near.png";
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
  { label: "Social media content", experience: "social media content experience", slug: "social-media", station: "leaf-social" },
  { label: "A mobile app", experience: "mobile app experience", slug: "mobile-app", station: "leaf-app" },
  { label: "A website", experience: "website experience", slug: "website", station: "leaf-web" },
  { label: "A marketing campaign", experience: "marketing campaign experience", slug: "marketing-campaign", station: "leaf-campaign" },
  { label: "A product", experience: "product experience", slug: "product", station: "leaf-product" },
] as const;

function Index() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEffect(() => {
    if (!selected && !showInfo) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
        setShowInfo(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected, showInfo]);

  const choose = async (option: (typeof options)[number]) => {
    setSelected(option);
    if (option.slug === "social-media") {
      window.setTimeout(() => navigate({ to: "/social-media" }), 620);
      return;
    }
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
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((group) => <span key={group} className={`grass-slice grass-slice-${group}`}><img src={grassForegroundNear} alt="" width={1536} height={1024} /></span>)}
        </div>

        <div className="prairie-intro">
          <h1 id="welcome-title">The Mystic Method</h1>
        </div>

        <div className="prairie-question">
          <span>What are you creating?</span>
          <Button variant="quiet" aria-label="About The Mystic Method" onClick={() => setShowInfo(true)} className="info-trigger"><Info aria-hidden="true" /></Button>
        </div>

        <div className="grass-depth grass-depth-mid" aria-hidden="true">
          {["a", "b", "c", "d", "e", "f"].map((group) => <span key={group} className={`grass-slice grass-slice-${group}`}><img src={grassForegroundNear} alt="" width={1536} height={1024} /></span>)}
        </div>

        <div className="leaf-field">
          {options.map((option) => (
            <Button key={option.slug} variant="quiet" onClick={() => choose(option)} className={`choice-leaf ${option.station}`}>
              <span>{option.label}</span>
            </Button>
          ))}
        </div>

        <div className="grass-depth grass-depth-front" aria-hidden="true">
          {["a", "b", "c", "d"].map((group) => <span key={group} className={`grass-slice grass-slice-${group}`}><img src={grassForegroundNear} alt="" width={1536} height={1024} /></span>)}
        </div>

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
        <div className="info-modal" role="dialog" aria-modal="true" aria-labelledby="method-info-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowInfo(false); }}>
          <div className="info-modal-stage">
            <div className="info-modal-panel">
              <p id="method-info-title">The Mystic Method is a five-step product development methodology that teaches you how to channel your best ideas.</p>
            </div>
            <Button variant="quiet" aria-label="Close" onClick={() => setShowInfo(false)} className="info-close"><X size={25} strokeWidth={1.8} /></Button>
          </div>
        </div>
      )}

      {selected && (
        <div className={`leaf-zoom leaf-zoom-${selected.slug}`} role="dialog" aria-modal="true" aria-labelledby="soon-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          {selected.slug !== "social-media" && <Button variant="quiet" aria-label="Close" onClick={() => setSelected(null)} className="leaf-close"><X size={26} strokeWidth={1.8} /></Button>}
          {selected.slug !== "social-media" && <div className="leaf-zoom-content">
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
          </div>}
        </div>
      )}
    </main>
  );
}