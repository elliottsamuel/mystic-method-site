import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import mysticMachine from "@/assets/mystic-machine.jpg";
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
  { label: "Social media content", slug: "social-media", color: "bg-coral" },
  { label: "A mobile app", slug: "mobile-app", color: "bg-primary" },
  { label: "A website", slug: "website", color: "bg-mint" },
  { label: "A marketing campaign", slug: "marketing-campaign", color: "bg-berry" },
  { label: "A product", slug: "product", color: "bg-sun text-secondary-foreground" },
] as const;

function Index() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<(typeof options)[number] | null>(null);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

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
    <main className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="#top" className="font-display text-xl font-extrabold text-foreground">The Mystic Method<span className="text-coral">✦</span></a>
        <span className="rounded-full border border-border bg-paper px-3 py-1 text-xs font-extrabold uppercase text-muted-foreground">Five curious steps</span>
      </header>

      <section id="top" className="mx-auto max-w-6xl px-5 pb-12 pt-9 text-center sm:px-8 sm:pt-16">
        <div className="mx-auto mb-5 flex w-fit items-center gap-2 text-sm font-extrabold uppercase text-primary"><Sparkles size={17} /> Hello, maker</div>
        <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-[0.98] text-foreground sm:text-7xl lg:text-8xl">Welcome to<br/><span className="text-primary">The Mystic Method.</span></h1>
        <div className="scribble-line mx-auto mt-5 w-64 sm:w-96" />
        <p className="mx-auto mt-7 max-w-2xl text-xl font-semibold leading-relaxed text-foreground sm:text-2xl">A simple five-step process designed to help you make better things.</p>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">Created by a world-class user experience designer and creative leader, shaped by building breakthrough products at the world’s biggest companies.</p>
        <img src={mysticMachine} alt="A whimsical creative machine turning ideas into colorful creations" width={1600} height={900} className="float-gently mx-auto mt-10 w-full max-w-5xl mix-blend-multiply" />
      </section>

      <section className="relative bg-primary px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-extrabold uppercase text-primary-foreground/70">Choose a path into the method</p>
          <h2 className="mt-3 text-4xl font-extrabold text-primary-foreground sm:text-6xl">What are you creating?</h2>
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-6 sm:gap-6">
            {options.map((option, index) => (
              <Button key={option.slug} variant="choice" onClick={() => choose(option)} className={`${option.color} ${index < 3 ? "sm:col-span-2" : "sm:col-span-3 sm:max-w-sm sm:justify-self-center"}`}>
                {option.label}<ArrowRight className="ml-2 shrink-0" size={19} />
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-24">
        <div className="paper-panel mx-auto max-w-3xl px-6 py-12 text-center sm:px-14">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sun text-secondary-foreground"><Sparkles /></span>
          <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">New creations are brewing.</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Leave your email and we’ll let you know as soon as more paths through The Mystic Method are ready.</p>
          {status === "done" && !selected ? <p className="mt-6 font-bold text-primary"><Check className="mr-2 inline" />You’re on the list. We’ll be in touch.</p> : (
            <form onSubmit={(event) => submit(event)} className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input id="footer-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="min-h-12 flex-1 rounded-full border-2 border-input bg-background px-5 text-base outline-none focus:border-primary" />
              <Button type="submit" disabled={status === "sending"} className="rounded-full">{status === "sending" ? "Joining…" : "Keep me posted"}</Button>
            </form>
          )}
          {status === "error" && <p className="mt-3 text-sm font-bold text-destructive">That didn’t work. Please try again.</p>}
        </div>
      </section>

      <footer className="px-5 pb-8 text-center text-xs font-bold text-muted-foreground">THE MYSTIC METHOD · MAKE SOMETHING WONDERFUL</footer>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="soon-title">
          <div className="paper-panel relative w-full max-w-lg px-6 py-10 text-center sm:px-10">
            <Button variant="quiet" aria-label="Close" onClick={() => setSelected(null)} className="absolute right-3 top-3 h-10 w-10 rounded-full p-0"><X /></Button>
            <span className="text-4xl">✦</span>
            <h2 id="soon-title" className="mt-3 text-3xl font-extrabold">{selected.label} is brewing.</h2>
            {savedEmail ? (
              <p className="mt-4 text-muted-foreground"><Check className="mr-2 inline text-mint" />We’ll email you at <strong className="text-foreground">{savedEmail}</strong> as soon as this option is available.</p>
            ) : (
              <>
                <p className="mt-3 text-muted-foreground">Enter your email and we’ll let you know as soon as this one’s ready.</p>
                <form onSubmit={(event) => submit(event)} className="mt-6 space-y-3">
                  <label className="sr-only" htmlFor="modal-email">Email address</label>
                  <input id="modal-email" autoFocus type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="min-h-12 w-full rounded-full border-2 border-input bg-background px-5 outline-none focus:border-primary" />
                  <Button type="submit" disabled={status === "sending"} className="w-full rounded-full">{status === "sending" ? "Joining…" : "Let me know"}</Button>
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
