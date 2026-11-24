import { useNextCall } from "@/hooks/use-next-call";
import { optOutIfOwner, track } from "@/lib/track";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import type React from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { relationshipChoices, relationshipReady, relationshipSubject } from "@/lib/practice-relationship";
import { feelingFragment, progressReflection } from "@/lib/practice-copy";
import { PracticeLoading } from "@/components/practice-loading";
import { MembershipCard } from "@/components/membership-card";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { completedAnswerKeys, needsSkipConfirmation, practiceFrames } from "@/lib/practice-journey";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { emptyPracticeAnswers, practiceAnswerSchema, practiceEmailSchema, practiceSteps, type PracticeAnswers } from "@/lib/practice";
import { reflectPractice, summarizeGoal } from "@/lib/practice-ai.functions";
import { sendPracticeWelcome } from "@/lib/practice-email.functions";
import { confirmationDestination } from "@/lib/practice-journey";
import { getPracticeArea, practiceStorageKey } from "@/lib/practice-areas";
import "@/practice.css";
import trail from "@/assets/mystic-aerial-mountain-trail.jpg.asset.json";
import sky from "@/assets/mystic-prairie-loop-landscape.jpg.asset.json";
import lakePoster from "@/assets/relax-overhead-pond-wide-poster.jpg.asset.json";
import lakeMp4 from "@/assets/relax-overhead-pond-wide-loop.mp4.asset.json";
import lakeWebm from "@/assets/relax-overhead-pond-wide-loop.webm.asset.json";
import logo from "@/assets/mystic-wordmark.png";
import tornEdge from "@/assets/practice-torn-edge.png";
import { DictationButton } from "@/components/dictation-button";

export const Route = createFileRoute("/practice")({
  validateSearch: (search: Record<string, unknown>) => ({ area: getPracticeArea(search["area"])?.id }),
  head: () => ({ meta: [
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
  const call = useNextCall();
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);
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
  const [relationship, setRelationship] = useState("");
  const [otherRelationship, setOtherRelationship] = useState("");
  const [relationshipChosen, setRelationshipChosen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [skipPending, setSkipPending] = useState<"answer" | "relationship" | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [infoOpen, setInfoOpen] = useState(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const video = useRef<HTMLVideoElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [summary, setSummary] = useState<{ for: string; ok: boolean; safe?: boolean; verb?: string; gerund?: string; hypothetical?: string }>();
  const [safety, setSafety] = useState(false);
  const [checking, setChecking] = useState(false);
  const [reflection, setReflection] = useState<{ feeling: string; meaningfulProgress?: boolean; progress?: string } | null>();
  const phraseReady = !answers.goal.trim() || (!!summary && summary.for === answers.goal.trim());
  const verb = phraseReady && summary?.ok ? summary.verb : "reach your goal";
  const gerund = phraseReady && summary?.ok ? summary.gerund : "your goal";
  const person = areaId === "relationship" ? relationshipSubject(relationship, otherRelationship) : "";
  const feeling = feelingFragment(reflection?.feeling);
  const progress = progressReflection(answers.present, skipped.includes("present"), reflection);
  const ctaGoal = person ? `Grow closer to ${person}` : phraseReady && summary?.ok && summary.verb ? summary.verb.charAt(0).toUpperCase() + summary.verb.slice(1) : "Reach your goal";
  const frameKey = practiceFrames[step];
  const baseStep = practiceSteps.find(item => item.key === frameKey);
  const current = !baseStep ? undefined
    : step === 0 ? (area ? { ...baseStep, title: areaId === "relationship" && relationshipSubject(relationship, otherRelationship) ? `If the sky were the limit, what is a change you’d be excited to see in your relationship with ${relationshipSubject(relationship, otherRelationship)} over the next month?` : area.title, placeholder: area.placeholder } : baseStep)
    : step === 1 ? { ...baseStep, title: person ? `If the change you want in your relationship with ${person} were a reality today, how would you feel?` : summary?.ok && summary.hypothetical ? `If you ${summary.hypothetical} today, how would you feel?` : "If your goal were a reality today, how would you feel?" }
    : { ...baseStep, title: person ? `What progress have you already made toward your goal for your relationship with ${person}, and where are you right now?` : summary?.ok ? `What progress have you already made towards ${gerund}, and where are you right now?` : "What progress have you already made towards your goal, and where are you right now?", placeholder: "So far, I’ve…" };
  const landscape: string = current?.landscape ?? "lake";
  const showRelationship = areaId === "relationship" && !relationshipChosen;
  const textReady = ready === storageKey && (step === 0 || phraseReady) && (step < 2 || reflection !== undefined);
  useEffect(() => () => clearTimeout(transitionTimer.current), []);

  useEffect(() => {
    setReady(undefined);
    setAnswers(emptyPracticeAnswers);
    setStep(0);
    setEditing(false);
    setError("");
    setSummary(undefined);
    setReflection(undefined);
    setSafety(false);
    setChecking(false);
    setSkipped([]); setSkipPending(null);
    setRelationship(""); setOtherRelationship(""); setRelationshipChosen(false);
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (relationshipReady(parsed.relationship, parsed.otherRelationship || "")) {
          setRelationship(parsed.relationship); setOtherRelationship(parsed.otherRelationship || ""); setRelationshipChosen(parsed.relationshipChosen === true);
        }
        const restored = { ...emptyPracticeAnswers };
        for (const item of practiceSteps) {
          if (typeof parsed.answers?.[item.key] === "string") restored[item.key] = parsed.answers[item.key].slice(0, 4000);
        }
        setAnswers(restored);
        const restoredSkipped: string[] = Array.isArray(parsed.skipped) ? parsed.skipped.filter((key: unknown) => typeof key === "string") : [];
        setSkipped(restoredSkipped);
        const restoredStep = parsed.journeyVersion === 2 ? parsed.step : parsed.step >= 2 ? parsed.step + 1 : parsed.step;
        if (Number.isInteger(restoredStep) && restoredStep >= 0 && restoredStep <= practiceFrames.length && completedAnswerKeys(restoredStep).every(key => restoredSkipped.includes(key) || practiceAnswerSchema.safeParse(restored[key]).success)) setStep(restoredStep);
        if (restoredSkipped.includes("relationship")) setRelationshipChosen(true);
      }
    } catch { /* Storage may be unavailable; the journey still works. */ }
    setReady(storageKey);
  }, [storageKey]);

  useEffect(() => {
    if (ready !== storageKey) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify({ answers, step, journeyVersion: 2, relationship, otherRelationship, relationshipChosen, skipped })); } catch { /* Keep answers in memory if storage is unavailable. */ }
  }, [answers, step, ready, storageKey, relationship, otherRelationship, relationshipChosen, skipped]);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (reduced.matches || document.hidden || (landscape !== "lake" && landscape !== "river")) media.pause();
      else void media.play().catch(() => {});
    };
    media.playbackRate = .75;
    update();
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => { media.pause(); document.removeEventListener("visibilitychange", update); reduced.removeEventListener("change", update); };
  }, [landscape]);

  useEffect(() => {
    if (ready !== storageKey || step < 2 || reflection !== undefined) return;
    let live = true;
    void reflectPractice({ data: answers }).then(r => { if (live) setReflection(r); }).catch(() => { if (live) setReflection(null); });
    return () => { live = false; };
  }, [ready, storageKey, step, reflection, answers.feeling, answers.present]);

  useEffect(() => {
    const goal = answers.goal.trim();
    if (ready !== storageKey || step === 0 || !goal || summary?.for === goal) return;
    let live = true;
    void summarizeGoal({ data: { goal } }).then(r => { if (!live) return; if (r.safe === false) { setSafety(true); track("practice_safety_redirect"); } setSummary(r.ok ? { for: goal, ok: true, safe: r.safe, verb: r.verb, gerund: r.gerund, hypothetical: r.hypothetical } : { for: goal, ok: false, safe: r.safe }); }).catch(() => { if (live) setSummary({ for: goal, ok: false }); });
    return () => { live = false; };
  }, [ready, storageKey, step]);

  const go = (next: number, prepare?: () => void) => {
    if (leaving) return;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setError(""); setLeaving(true);
    transitionTimer.current = setTimeout(() => {
      prepare?.();
      setStep(next);
      track("practice_step", { step: next }, true);
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220);
  };
  // Reset only while the old copy is invisible, before the destination paints.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setLeaving(false);
  }, [step]);
  useEffect(() => {
    if (textReady && !leaving) heading.current?.focus({ preventScroll: true });
  }, [step, textReady, leaving]);
  const finishAnswer = async (skip = false) => {
    if (!current) return;
    const result = skip ? { success: true as const, data: "" } : practiceAnswerSchema.safeParse(answers[current.key]);
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Please add your answer."); return; }
    if (!skip && !editing && current.key === "goal" && result.data) {
      setChecking(true);
      try {
        const r = await summarizeGoal({ data: { goal: result.data } });
        setSummary(r.ok ? { for: result.data, ok: true, safe: r.safe, verb: r.verb, gerund: r.gerund, hypothetical: r.hypothetical } : { for: result.data, ok: false, safe: r.safe });
        if (r.safe === false) { setChecking(false); setSafety(true); track("practice_safety_redirect"); return; }
      } catch { setSummary({ for: result.data, ok: false }); }
      setChecking(false);
    }
    setSkipped(prev => skip ? [...new Set([...prev, current.key])] : prev.filter(key => key !== current.key));
    setAnswers(prev => ({ ...prev, [current.key]: result.data }));
    const prepare = () => { if (current.key === "feeling" || current.key === "present") setReflection(undefined); };
    if (editing) { setEditing(false); go(practiceFrames.length, prepare); }
    else go(step + 1, prepare);
  };
  const advance = (event: FormEvent) => {
    event.preventDefault();
    if (!current || leaving) return;
    if (needsSkipConfirmation(answers[current.key])) { setSkipPending("answer"); return; }
    finishAnswer();
  };
  const finishRelationship = () => {
    setLeaving(true);
    transitionTimer.current = setTimeout(() => { setRelationshipChosen(true); setLeaving(false); requestAnimationFrame(() => heading.current?.focus({ preventScroll: true })); }, 220);
  };
  const join = async (event: FormEvent) => {
    event.preventDefault();
    const result = practiceEmailSchema.safeParse(email);
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Please check your email."); return; }
    setError(""); setSignup("sending");
    try {
      const { error: signupError } = await supabase.from("waitlist_signups").insert({ email: result.data.toLowerCase(), interest: "general" });
      if (signupError && signupError.code !== "23505") throw signupError;
      optOutIfOwner(result.data);
      track("signup_completed");
      void sendPracticeWelcome({ data: { email: result.data, toward: person ? `the relationship you want with ${person}` : summary?.ok ? confirmationDestination(gerund ?? "") : "", goal: answers.goal, feeling: answers.feeling, present: answers.present } }).catch(() => {});
      try { sessionStorage.setItem("practice-confirmed", JSON.stringify({ verb: summary?.ok ? verb : "", gerund: summary?.ok ? gerund : "", person })); } catch { /* optional */ }
      setLeaving(true);
      transitionTimer.current = setTimeout(() => { void navigate({ to: "/practice/confirmed" }); }, 220);
    } catch { setError("We couldn’t save your signup. Please try again."); setSignup("idle"); }
  };
  const signupForm = (where: string) => <>
    <form className="practice-signup" onSubmit={join}><label className="sr-only" htmlFor={`practice-email-${where}`}>Email address</label><input id={`practice-email-${where}`} type="email" autoComplete="email" placeholder="Your email address" maxLength={255} required value={email} onChange={event => setEmail(event.target.value)} /><Button className="practice-next" type="submit" disabled={signup === "sending"}>{signup === "sending" ? "Saving…" : `${ctaGoal} with The Mystic Method`}<ArrowRight size={17} /></Button></form>
    {error && <p role="alert" className="practice-error">{error}</p>}
  </>;

  return <div className={`practice-world${leaving ? " practice-is-leaving" : ""}`}>
    <div className="practice-landscape practice-landscape-persistent" aria-hidden="true">
      <img className={`practice-scene-layer${landscape === "trail" ? " is-active" : ""}`} src={trail.url} alt="" />
      <img className={`practice-scene-layer${landscape === "sky" ? " is-active" : ""}`} src={sky.url} alt="" />
      <div className={`practice-scene-layer${landscape === "lake" || landscape === "river" ? " is-active" : ""}`}>
        <img src={lakePoster.url} alt="" />
        <video ref={video} muted loop playsInline preload="auto" poster={lakePoster.url}>
          <source src={lakeMp4.url} type="video/mp4" /><source src={lakeWebm.url} type="video/webm" />
        </video>
      </div>
    </div>
    <header className="practice-top" style={{ "--torn-edge": `url(${tornEdge})` } as React.CSSProperties}>{step === 0 && <Link to="/app" hash="try-mystic-method" resetScroll={false} className="practice-home" aria-label="Back to Try The Mystic Method"><ArrowLeft size={20} /></Link>}<Link className="practice-brand" to="/app" hash="try-mystic-method" resetScroll={false} aria-label="The Mystic Method home"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link></header>
    <main className="practice-main">
      {!textReady ? <div className="practice-page" key="loading"><PracticeLoading label="Preparing your next page" /></div> : safety ? <div className="practice-page" key="safety">
        <h1 tabIndex={-1} ref={heading}>Some things are too heavy to carry alone.</h1>
        <p className="practice-guidance">The Mystic Method is a practice for personal growth, and it isn’t the right place for goals that could hurt you or someone else. If you’re going through something painful or dangerous, please reach out to people who can truly help:</p>
        <ul className="practice-safety-resources">
          <li><strong>Call or text 988</strong> — the Suicide &amp; Crisis Lifeline (US), free and confidential, 24/7.</li>
          <li><strong>Text HOME to 741741</strong> — the Crisis Text Line.</li>
          <li><strong>Call 911</strong> (or your local emergency number) if anyone is in immediate danger.</li>
        </ul>
        <div className="practice-actions"><Button variant="quiet" className="practice-back" type="button" onClick={() => { setSafety(false); setAnswers(prev => ({ ...prev, goal: "" })); }}><ArrowLeft size={16} />Write a different goal</Button></div>
      </div> : showRelationship ? <div className="practice-page" key="relationship">
        <h1 tabIndex={-1} ref={heading}>Who is the relationship with?</h1>
        <div className="practice-relationship-choices" role="group" aria-label="Relationship with">
          {relationshipChoices.map(choice => <Button key={choice} variant="quiet" className="practice-relationship-pill" aria-pressed={relationship === choice} onClick={() => { setRelationship(choice); }}><span className="practice-relationship-check" aria-hidden="true"><Check size={14} /></span>{choice}</Button>)}
        </div>
        {relationship === "Other" && <div className="practice-other-relationship">
          <label htmlFor="practice-other">Who would you like to focus on?</label>
          <div className="practice-other-field"><input id="practice-other" maxLength={80} value={otherRelationship} placeholder="Your relationship…" onChange={e => { setOtherRelationship(e.target.value); }} /></div>
        </div>}
        <div className="practice-actions"><span /><Button className="practice-next" disabled={leaving} onClick={() => { if (!relationshipReady(relationship, otherRelationship)) setSkipPending("relationship"); else finishRelationship(); }}>Continue<ArrowRight size={17} /></Button></div>
        <MembershipCard from="relationship" />
      </div> : frameKey === "embody" ? <div className="practice-page" key="embody">
        <h1 tabIndex={-1} ref={heading}>What you want to feel is available to you right now.</h1>
        <p className="practice-guidance">{person ? `You don’t have to wait for the change you want in your relationship with ${person}` : phraseReady && summary?.ok ? `You don’t have to wait until you ${verb}` : "You don’t have to wait until you reach your goal"} to begin feeling {feeling}. At the end of this experience, you’ll receive a guided meditation to help you feel this way today—and take a first step toward your goal.</p>
        <div className="practice-actions"><Button variant="quiet" className="practice-back" onClick={() => go(1)}><ArrowLeft size={16} />Back</Button><Button className="practice-next" onClick={() => go(3)}>Continue<ArrowRight size={17} /></Button></div>
      </div> : current ? <div className="practice-page" key={step}>
        <h1 tabIndex={-1} ref={heading}>{current.title}</h1>
        <form className="practice-form" onSubmit={advance}>
          <label htmlFor="practice-answer" className="sr-only">{current.prompt}</label>
          <div className="practice-field"><textarea id="practice-answer" maxLength={4000} value={answers[current.key]} onChange={event => { setAnswers(prev => ({ ...prev, [current.key]: event.target.value })); setError(""); }} placeholder={current.placeholder} aria-describedby={error ? "practice-error" : undefined} aria-invalid={!!error} rows={4} />
          <DictationButton value={answers[current.key]} onChange={text => { setAnswers(prev => ({ ...prev, [current.key]: text })); setError(""); }} /></div>
          {error && <p className="practice-error" id="practice-error" role="alert">{error}</p>}
          <div className="practice-actions">{step > 0 ? <Button variant="quiet" className="practice-back" type="button" onClick={() => go(step - 1)}><ArrowLeft size={16} /> Back</Button> : areaId === "relationship" ? <Button variant="quiet" className="practice-back" type="button" onClick={() => setRelationshipChosen(false)}><ArrowLeft size={16} />Back</Button> : <span />}<span className="practice-actions-end">{(frameKey === "goal" || frameKey === "present") && !editing && <button type="button" className="practice-skip" disabled={leaving} onClick={() => { track("practice_skip", { frame: frameKey }); setSkipPending("answer"); }}>Skip</button>}<Button className="practice-next" type="submit" disabled={leaving || checking}>{checking ? "One moment…" : editing ? "Save changes" : "Continue"}<ArrowRight size={17} /></Button></span></div>
        </form>
        <MembershipCard from={String(frameKey)} />
      </div> : <div className="practice-page practice-final">
        {reflection === undefined ? <PracticeLoading label="Writing your reflection" /> : <>
          <h1 tabIndex={-1} ref={heading}>{person ? `The Mystic Method can help you build the relationship you want with ${person}. Let’s find your path there.` : summary?.ok ? `The Mystic Method can help you ${verb}. Let’s find your path there.` : "The Mystic Method can help you move towards your goal. Let’s find your path there."}</h1>
          {progress && <p className="practice-guidance">{progress}</p>}
          <p className="practice-guidance"><strong>You just did step one of The Mystic Method.</strong> Steps 2—5 will help you find your own intuitive path towards {person ? `the change you want in your relationship with ${person}` : summary?.ok ? gerund : "the outcome you want"}, so that you feel {feeling}.</p>
        </>}
        <section className="practice-event" aria-labelledby="event-title">
          <div className="practice-call-card">
            <h2 id="event-title">Learn The Mystic Method on a free call.</h2>
            <p><span>Next call</span>{call.shortLabel}</p>
          </div>
          {signupForm("main")}
          <button type="button" className="practice-more-info" onClick={() => { setInfoOpen(true); track("practice_more_info"); }}>More info</button>
        </section>
        <Sheet open={infoOpen} onOpenChange={setInfoOpen}>
          <SheetContent side="bottom" className="practice-info-sheet">
            <SheetTitle>About the free call</SheetTitle>
            <SheetDescription className="sr-only">Details about the free Mystic Method call.</SheetDescription>
            <ul className="practice-event-facts">
              <li>Explore The Mystic Method, a simple 5-step process for moving toward your goals with greater ease.</li>
              <li>{call.pending ? call.shortLabel : `Our next call is ${call.shortLabel}. Can’t make it? Members can access the replay.`}</li>
              <li>You’ll own the method for life, and can apply it to any challenge you’re navigating.</li>
              <li>Get a free 5-minute guided meditation when you sign up, to help you feel {feeling} today.</li>
            </ul>
            {signupForm("sheet")}
          </SheetContent>
        </Sheet>
        <MembershipCard from="final" detailsLink />
      </div>}
    </main>
    <AlertDialog open={skipPending !== null} onOpenChange={open => { if (!open) setSkipPending(null); }}>
      <AlertDialogContent className="practice-skip-dialog max-w-[calc(100vw-2rem)] sm:max-w-md">
        <AlertDialogTitle>Are you sure you want to skip this?</AlertDialogTitle>
        <AlertDialogDescription>You’ll be more likely to achieve your goal if you take a moment to write even a short response.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Write a response</AlertDialogCancel>
          <AlertDialogAction onClick={() => { const pending = skipPending; setSkipPending(null); if (pending === "answer") finishAnswer(true); else if (pending === "relationship") { setSkipped(prev => [...new Set([...prev, "relationship"])]); finishRelationship(); } }}>Skip this question</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}
