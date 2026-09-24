import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import workshopWide from "@/assets/mystic-workshop-wide.jpg";
import workshopTall from "@/assets/mystic-workshop-tall.jpg";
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
  { label: "Social media content", experience: "social media content experience", slug: "social-media", station: "station-social" },
  { label: "A mobile app", experience: "mobile app experience", slug: "mobile-app", station: "station-app" },
  { label: "A website", experience: "website experience", slug: "website", station: "station-web" },
  { label: "A marketing campaign", experience: "marketing campaign experience", slug: "marketing-campaign", station: "station-campaign" },
  { label: "A product", experience: "product experience", slug: "product", station: "station-product" },
] as const;

function Index() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  const choose = async (option: (typeof options)[number]) => {
    if (option.slug === "social-media") {
      navigate({ to: "/social-media" });
      return;
    }
    setSelected(option);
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
      <section className="workshop-stage" aria-labelledby="welcome-title">
        <picture className="absolute inset-0">
          <source media="(max-width: 640px)" srcSet={workshopTall} />
          <img src={workshopWide} alt="A hand-painted midnight workshop filled with curious creative machines" width={1920} height={1200} className="h-full w-full object-cover" />
        </picture>
        <div className="workshop-shade" />

        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
          <span className="font-display text-base font-bold text-foreground sm:text-xl">The Mystic Method <span className="text-secondary">✦</span></span>
          <a href="#updates" className="text-xs font-bold text-foreground/75 underline decoration-secondary decoration-2 underline-offset-4">Keep me posted</a>
        </header>

        <div className="intro-copy">
          <p className="mb-2 text-xs font-bold uppercase text-secondary sm:text-sm">Welcome, maker</p>
          <h1 id="welcome-title" className="font-display text-[2.45rem] font-extrabold leading-[0.92] sm:text-6xl lg:text-7xl">Welcome to<br />The Mystic Method.</h1>
          <p className="mt-3 max-w-lg text-sm font-semibold leading-snug sm:text-lg">A simple five-step process designed to help you make better things.</p>
          <p className="mt-2 max-w-xl text-[10px] leading-snug text-foreground/70 sm:text-xs">Created by a world-class user experience designer and creative leader, from building breakthrough products at the world’s biggest companies.</p>
        </div>

        <div className="choice-prompt">
          <p className="font-display text-lg font-extrabold sm:text-2xl">What are you creating?</p>
        </div>

        <div className="station-field">
          {options.map((option) => (
            <Button key={option.slug} variant="quiet" onClick={() => choose(option)} className={`workshop-station ${option.station}`}>
              <span>{option.label}</span><span aria-hidden="true">↗</span>
            </Button>
          ))}
        </div>

        <a href="#updates" aria-label="Scroll to email updates" className="stage-scroll"><span>Updates</span><span aria-hidden="true">↓</span></a>
      </section>

      <section id="updates" className="signup-strip px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase text-accent">From the workshop</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">New creations are brewing.</h2>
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="soon-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <div className="modal-paper relative w-full max-w-lg px-7 py-12 text-center sm:px-12">
            <Button variant="quiet" aria-label="Close" onClick={() => setSelected(null)} className="modal-close absolute right-3 top-3 h-11 w-11 p-0"><X size={24} strokeWidth={2.5} /></Button>
            {savedEmail ? (
              <h2 id="soon-title" className="font-display text-2xl font-extrabold leading-tight sm:text-3xl"><Check className="mr-2 inline text-accent" />We’ll email you as soon as the {selected.experience} is ready.</h2>
            ) : (
              <>
                <h2 id="soon-title" className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">Enter your email, and we’ll let you know as soon as the {selected.experience} is ready.</h2>
                <form onSubmit={(event) => submit(event)} className="mt-6 space-y-3">
                  <label className="sr-only" htmlFor="modal-email">Email address</label>
                  <input id="modal-email" autoFocus type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="min-h-12 w-full rounded-sm border-2 border-input bg-card px-5 outline-none focus:border-secondary" />
                  <Button type="submit" disabled={status === "sending"} className="paper-submit w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">{status === "sending" ? "Joining…" : "Let me know"}</Button>
                  {status === "error" && <p className="text-sm font-bold text-destructive">That didn’t work. Please try again.</p>}
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}