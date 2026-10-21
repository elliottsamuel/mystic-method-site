import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type React from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { emptyPracticeAnswers, practiceAnswerSchema, practiceEmailSchema, practiceSteps, PROGRAM_CALL_TIME, PROGRAM_START_LABEL, type PracticeAnswers } from "@/lib/practice";
import { reflectPractice, summarizeGoal } from "@/lib/practice-ai.functions";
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
  const navigate = useNavigate();
  const area = getPracticeArea(areaId);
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
  const [summary, setSummary] = useState<{ for: string; ok: boolean; verb?: string; gerund?: string; hypothetical?: string }>();
  const [reflection, setReflection] = useState<{ feeling: string } | null>();
  const phraseReady = !!summary && summary.for === answers.goal.trim();
  const verb = phraseReady && summary.ok ? summary.verb : "reach your goal";
  const gerund = phraseReady && summary.ok ? summary.gerund : "your goal";
  const baseStep = practiceSteps[step];
  const current = !baseStep ? undefined
    : step === 0 ? (area ? { ...baseStep, title: area.title, placeholder: area.placeholder } : baseStep)
    : step === 1 ? { ...baseStep, title: summary?.ok && summary.hypothetical ? `If you ${summary.hypothetical} today, how would you feel?` : "If your goal were a reality today, how would you feel?" }
    : { ...baseStep, title: summary?.ok ? `Describe where you are right now in relationship to ${gerund}.` : "Describe where you are right now in relationship to what you’d like to change." };
  const landscape: string = current?.landscape ?? "lake";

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
        if (Number.isInteger(parsed.step) && parsed.step >= 0 && parsed.step <= practiceSteps.length && practiceSteps.slice(0, parsed.step).every(item => (item.key === "present" || practiceAnswerSchema.safeParse(restored[item.key]).success))) setStep(parsed.step);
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

  useEffect(() => {
    if (ready !== storageKey || step !== practiceSteps.length || reflection !== undefined) return;
    let live = true;
    void reflectPractice({ data: answers }).then(r => { if (live) setReflection(r); }).catch(() => { if (live) setReflection(null); });
    return () => { live = false; };
  }, [ready, storageKey, step, reflection]);

  useEffect(() => {
    const goal = answers.goal.trim();
    if (ready !== storageKey || step === 0 || !goal || summary?.for === goal) return;
    let live = true;
    void summarizeGoal({ data: { goal } }).then(r => { if (live) setSummary(r.ok ? { for: goal, ok: true, verb: r.verb, gerund: r.gerund, hypothetical: r.hypothetical } : { for: goal, ok: false }); }).catch(() => { if (live) setSummary({ for: goal, ok: false }); });
    return () => { live = false; };
  }, [ready, storageKey, step]);

  const go = (next: number) => {
    setError(""); setStep(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const advance = (event: FormEvent) => {
    event.preventDefault();
    if (!current) return;
    const skipping = current.key === "present" && !answers.present.trim();
    const result = skipping ? { success: true as const, data: "" } : practiceAnswerSchema.safeParse(answers[current.key]);
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Please add your answer."); return; }
    setAnswers(prev => ({ ...prev, [current.key]: result.data }));
    if (step === practiceSteps.length - 1 || editing) setReflection(undefined);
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
      try { sessionStorage.setItem("practice-confirmed", JSON.stringify({ verb: summary?.ok ? verb : "", gerund: summary?.ok ? gerund : "" })); } catch { /* optional */ }
      void navigate({ to: "/practice/confirmed" });
    } catch { setError("We couldn’t save your signup. Please try again."); setSignup("idle"); }
  };

  return <div className="practice-world">
    <div className="practice-landscape" aria-hidden="true">
      <img src={landscape === "trail" ? trail.url : landscape === "sky" ? sky.url : lakePoster.url} alt="" />
      {(landscape === "lake" || landscape === "river") && <video key={landscape} ref={video} muted loop playsInline preload="auto" poster={lakePoster.url}>
        {landscape === "lake" ? <><source src={lakeMp4.url} type="video/mp4" /><source src={lakeWebm.url} type="video/webm" /></> : <source src={river.url} type="video/webm" />}
      </video>}
    </div>
    <header className="practice-top" style={{ "--torn-edge": `url(${tornEdge})` } as React.CSSProperties}>{step === 0 && <Link to="/" className="practice-home" aria-label="Back to the home page"><ArrowLeft size={20} /></Link>}<Link className="practice-brand" to="/" aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>
    <main className="practice-main">
      {current && step > 0 && !phraseReady ? <div className="practice-loading" role="status"><Loader2 className="animate-spin" size={28} /><span className="sr-only">Loading your next question</span></div>
      : current ? <div className="practice-page" key={step}>
        <h1 tabIndex={-1} ref={heading}>{current.title}</h1>
        <form className="practice-form" onSubmit={advance}>
          <label htmlFor="practice-answer" className="sr-only">{current.prompt}</label>
          <div className="practice-field"><textarea id="practice-answer" maxLength={4000} value={answers[current.key]} onChange={event => { setAnswers(prev => ({ ...prev, [current.key]: event.target.value })); setError(""); }} placeholder={current.placeholder} aria-describedby={error ? "practice-error" : undefined} aria-invalid={!!error} rows={4} />
          <DictationButton value={answers[current.key]} onChange={text => { setAnswers(prev => ({ ...prev, [current.key]: text })); setError(""); }} /></div>
          {error && <p className="practice-error" id="practice-error" role="alert">{error}</p>}
          <div className="practice-actions">{step > 0 ? <Button variant="quiet" className="practice-back" type="button" onClick={() => go(step - 1)}><ArrowLeft size={16} /> Back</Button> : <span />}<Button className="practice-next" type="submit">{editing ? "Save changes" : current.key === "present" && !answers.present.trim() ? "Skip" : "Continue"}<ArrowRight size={17} /></Button></div>
        </form>
      </div> : <div className="practice-page practice-final">
        {reflection === undefined ? <div className="practice-loading" role="status"><Loader2 className="animate-spin" size={28} /><span className="sr-only">Writing your reflection</span></div> : <>
          <h1 tabIndex={-1} ref={heading}>{reflection && summary?.ok ? `We’ll also feel ${reflection.feeling} when you ${verb}. And we want to help you get there.` : summary?.ok ? `We can’t wait to see you ${verb}. And we want to help you get there.` : "Every big change starts with a single step. We want to help you take it."}</h1>
          <p className="practice-guidance">You just completed step one of The Mystic Method. The next 4 steps will help you find your own intuitive path towards {summary?.ok ? gerund : "the outcome you want"}.</p>
        </>}
        <section className="practice-event" aria-labelledby="event-title">
          <p className="practice-date">Free · Live · Starts {PROGRAM_START_LABEL}</p>
          <h2 id="event-title">Join the next Mystic Method workshop.</h2>
          <ul className="practice-event-facts">
            <li>Instructions arrive in your inbox every day.</li>
            <li>Live call on Monday at {PROGRAM_CALL_TIME}. Can’t make it? You’ll get the replay.</li>
            <li>You’ll own the method for life, and can apply it to any problem you’re working on.</li>
            <li>Get a free guided relaxation meditation when you sign up.</li>
          </ul>
          {signup === "done" ? <div role="status"><h2>You’re in.</h2><p>Watch your inbox for day one.</p></div> : <form className="practice-signup" onSubmit={join}><label className="sr-only" htmlFor="practice-email">Email address</label><input id="practice-email" type="email" autoComplete="email" placeholder="Your email address" maxLength={255} required value={email} onChange={event => setEmail(event.target.value)} /><Button className="practice-next" type="submit" disabled={signup === "sending"}>{signup === "sending" ? "Saving…" : "Save my spot"}<ArrowRight size={17} /></Button></form>}
          {error && <p role="alert" className="practice-error">{error}</p>}
        </section>
      </div>}
    </main>
  </div>;
}