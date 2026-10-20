import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type React from "react";
import { ArrowLeft, ArrowRight, Check, Download, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { emptyPracticeAnswers, practiceAnswerSchema, practiceEmailSchema, practiceReport, practiceSteps, type PracticeAnswers } from "@/lib/practice";
import { getPracticeArea, practiceStorageKey } from "@/lib/practice-areas";
import practiceCss from "@/practice.css?url";
import trail from "@/assets/mystic-aerial-mountain-trail.jpg.asset.json";
import sky from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import lakePoster from "@/assets/relax-overhead-pond-wide-poster.jpg.asset.json";
import lakeMp4 from "@/assets/relax-overhead-pond-wide-loop.mp4.asset.json";
import lakeWebm from "@/assets/relax-overhead-pond-wide-loop.webm.asset.json";
import logo from "@/assets/mystic-wordmark.png";
import tornEdge from "@/assets/practice-torn-edge.png";
import { DictationButton } from "@/components/dictation-button";
import river from "@/assets/currents-river-loop.webm.asset.json";

export const Route = createFileRoute("/practice")({
  validateSearch: (search: Record<string, unknown>) => ({ area: getPracticeArea(search["area"])?.id }),
  head: () => ({ links: [{ rel: "stylesheet", href: practiceCss }], meta: [
    { title: "Practice — Clarify Your Destination | The Mystic Method" },
    { name: "description", content: "Practice Step One of The Mystic Method. Explore your goal, ideal outcome, inner destination, starting point, and the barriers in between." },
    { property: "og:title", content: "Practice The Mystic Method — Clarify Your Destination" },
    { property: "og:description", content: "A guided journey from where you are to where you want to be. Begin with Step One." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PracticePage,
});

function PracticePage() {
  const { area: areaId } = Route.useSearch();
  const area = getPracticeArea(areaId);
  const navigate = useNavigate();
  const storageKey = practiceStorageKey(areaId);
  const [answers, setAnswers] = useState<PracticeAnswers>(emptyPracticeAnswers);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState<string>();
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [signup, setSignup] = useState<"idle" | "sending" | "done">("idle");
  const [editing, setEditing] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const baseStep = practiceSteps[step];
  const current = step === 0 && baseStep && area ? { ...baseStep, title: area.title, guidance: area.guidance, prompt: area.prompt, placeholder: area.placeholder } : baseStep;
  const landscape = current?.landscape ?? "lake";

  useEffect(() => {
    setReady(undefined);
    setAnswers(emptyPracticeAnswers);
    setStep(0);
    setEditing(false);
    setError("");
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        const restored = { ...emptyPracticeAnswers };
        for (const item of practiceSteps) {
          if (typeof parsed.answers?.[item.key] === "string") restored[item.key] = parsed.answers[item.key].slice(0, 4000);
        }
        setAnswers(restored);
        if (Number.isInteger(parsed.step) && parsed.step >= 0 && parsed.step <= practiceSteps.length && practiceSteps.slice(0, parsed.step).every(item => practiceAnswerSchema.safeParse(restored[item.key]).success)) setStep(parsed.step);
      }
    } catch { /* Storage may be unavailable; the journey still works. */ }
    setReady(storageKey);
  }, [storageKey]);

  useEffect(() => {
    if (ready !== storageKey) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify({ answers, step })); } catch { /* Keep answers in memory if storage is unavailable. */ }
  }, [answers, step, ready, storageKey]);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (reduced.matches || document.hidden) media.pause();
      else void media.play().catch(() => {});
    };
    media.playbackRate = .75;
    update();
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => { media.pause(); document.removeEventListener("visibilitychange", update); reduced.removeEventListener("change", update); };
  }, [landscape]);

  const go = (next: number) => {
    setError(""); setStep(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const advance = (event: FormEvent) => {
    event.preventDefault();
    if (!current) return;
    const result = practiceAnswerSchema.safeParse(answers[current.key]);
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Please add your answer."); return; }
    setAnswers(prev => ({ ...prev, [current.key]: result.data }));
    if (editing) { setEditing(false); go(practiceSteps.length); }
    else go(step + 1);
  };
  const join = async (event: FormEvent) => {
    event.preventDefault();
    const result = practiceEmailSchema.safeParse(email);
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Please check your email."); return; }
    setError(""); setSignup("sending");
    try {
      const { error: signupError } = await supabase.from("waitlist_signups").insert({ email: result.data.toLowerCase(), interest: "general" });
      if (signupError && signupError.code !== "23505") throw signupError;
      setSignup("done");
    } catch { setError("We couldn’t save your signup. Please try again."); setSignup("idle"); }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([practiceReport(answers)], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "my-mystic-method-step-one.txt"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <div className="practice-world">
    <div className="practice-landscape" aria-hidden="true">
      <img src={landscape === "trail" ? trail.url : landscape === "sky" ? sky.url : lakePoster.url} alt="" />
      {(landscape === "lake" || landscape === "river") && <video key={landscape} ref={video} muted loop playsInline preload="auto" poster={lakePoster.url}>
        {landscape === "lake" ? <><source src={lakeMp4.url} type="video/mp4" /><source src={lakeWebm.url} type="video/webm" /></> : <source src={river.url} type="video/webm" />}
      </video>}
    </div>
    <header className="practice-top" style={{ "--torn-edge": `url(${tornEdge})` } as React.CSSProperties}><Link className="practice-brand" to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>
    <main className="practice-main">
      {step > 0 && <nav className="practice-progress" aria-label="Your practice progress">
        {practiceSteps.map((item, index) => <Button key={item.key} variant="quiet" className="practice-dot" disabled={index > step && !answers[item.key].trim()} aria-label={`Go to ${item.label}`} aria-current={index === step ? "step" : undefined} title={item.label} onClick={() => { setEditing(step === practiceSteps.length); go(index); }}>{index < step ? <Check size={12} /> : index + 1}</Button>)}
        <span>{current ? `${step + 1} of 5 · ${current.label}` : "Step One complete"}</span>
      </nav>}
      {current ? <div className="practice-page" key={step}>
        {step > 0 && <p className="practice-eyebrow">{current.marker}</p>}
        <h1 tabIndex={-1} ref={heading}>{current.title}</h1>
        {step > 0 && <p className="practice-guidance">{current.guidance}</p>}
        {step > 0 && <div className="practice-reflection"><span>{step === 1 ? "The intention you’re exploring" : "The outcome you’re moving toward"}</span><p>{step === 1 ? answers.goal : answers.outcome}</p></div>}
        <form className="practice-form" onSubmit={advance}>
          <label htmlFor="practice-answer" className={step === 0 ? "sr-only" : undefined}>{current.prompt}</label>
          <div className="practice-field"><textarea id="practice-answer" maxLength={4000} value={answers[current.key]} onChange={event => { setAnswers(prev => ({ ...prev, [current.key]: event.target.value })); setError(""); }} placeholder={current.placeholder} aria-describedby={error ? "practice-error" : step > 0 ? "practice-note" : undefined} aria-invalid={!!error} rows={step === 0 ? 3 : 5} />
          <DictationButton value={answers[current.key]} onChange={text => { setAnswers(prev => ({ ...prev, [current.key]: text })); setError(""); }} /></div>
          {step > 0 && <p id="practice-note" className="practice-field-note">Take your time. There’s no right answer.</p>}
          {error && <p className="practice-error" id="practice-error" role="alert">{error}</p>}
          <div className="practice-actions"><Button variant="quiet" className="practice-back" type="button" onClick={() => { if (step === 0) window.history.length > 1 ? window.history.back() : void navigate({ to: "/" }); else go(step - 1); }}><ArrowLeft size={16} /> Back</Button><Button className="practice-next" type="submit">{editing ? "Save changes" : step === 4 ? "See my reflection" : "Continue"}<ArrowRight size={17} /></Button></div>
        </form>
      </div> : <div className="practice-page">
        <p className="practice-eyebrow">A little more clarity</p>
        <h1 tabIndex={-1} ref={heading}>You’ve named your destination.</h1>
        <p className="practice-guidance">You have a Point A, a Point B, and a sense of how you want to feel along the way. You don’t have to know every step yet.</p>
        <div className="practice-summary">{practiceSteps.map((item, index) => <section key={item.key}><h2>{item.label}<Button variant="quiet" className="practice-back" size="icon" title={`Edit ${item.label}`} aria-label={`Edit ${item.label}`} onClick={() => { setEditing(true); go(index); }}><Pencil size={14} /></Button></h2><p>{answers[item.key]}</p></section>)}</div>
        <Button variant="quiet" className="practice-back" onClick={download}><Download size={17} /> Keep my reflection</Button>
        <section className="practice-event" aria-label="Free five-day program">
          <p className="practice-date">FREE · LIVE · FIVE DAYS<br />Starts Monday, October 26, 2026</p>
          <h2>Let’s find your way<br />from A to B.</h2>
          <p>Join the free live five-day Mystic Method program. We’ll explore all five steps together, helping you move toward your goal in a way that feels intuitive, natural, and more effortless.</p>
          {signup === "done" ? <div role="status"><h2>You’re on the list.</h2><p>Your email is saved for program updates. Keep your reflection above so you can return to it during the five days.</p></div> : <><p>Already on the list? You’re all set. Otherwise, sign up for information about joining the program.</p><form className="practice-signup" onSubmit={join}><label className="sr-only" htmlFor="practice-email">Email address</label><input id="practice-email" type="email" autoComplete="email" placeholder="Your email address" maxLength={255} required value={email} onChange={event => setEmail(event.target.value)} /><Button className="practice-next" type="submit" disabled={signup === "sending"}>{signup === "sending" ? "Saving…" : "Count me in"}<ArrowRight size={17} /></Button></form></>}
          {error && <p role="alert" className="practice-error">{error}</p>}
          <p className="practice-small">Your reflection stays in this browser tab. Report delivery by email isn’t available yet.</p>
        </section>
      </div>}
    </main>
    {step > 0 && <footer className="practice-footer"><span>A new approach to productivity.</span><span>Your answers stay in this tab.</span></footer>}
  </div>;
}