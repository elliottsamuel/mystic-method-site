import { useServerFn } from '@tanstack/react-start';
import { submitWorkshopTimeRequest } from '@/lib/daa-time-request.functions';
import { submitDaaEnrollmentRequest } from '@/lib/daa-enrollment.functions';
import { createFileRoute, Link } from '@tanstack/react-router';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Users, Database, CreditCard, Bell, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import PmfFreeSession from '@/components/pmf-free-session';
import { DAA_PROGRAM, DAA_GLOSSARY, daaOpeningProgress } from '@/lib/daa-program';
import { PMF_PROGRAM } from '@/lib/pmf-program';
import mysticPortrait from '@/assets/mystic-portrait.jpeg.asset.json';
import daaOg from '@/assets/daa/daa-og.jpg.asset.json';
import studio from '@/assets/daa-studio.jpg';
import portraitStudio from '@/assets/daa-studio-portrait.jpg';
import destination from '@/assets/pmf/step-destination.jpg';
import path from '@/assets/pmf/step-course.jpg';
import transformation from '@/assets/pmf/step-transformation.jpg';
import strategy from '@/assets/pmf/step-strategy.jpg';
import yourself from '@/assets/pmf/step-yourself.jpg';
import '@/daa.css';

export const Route = createFileRoute('/daa')({
  head: () => ({ meta: [
    { title: 'Design an App in 5 Weeks | The Mystic Method' },
    { name: 'description', content: 'Turn your gifts into an app that solves a meaningful problem. A 5-week AI app-design program with Mystic, using The Mystic Method. Starts January 11, 2027. No coding experience required.' },
    { property: 'og:title', content: 'D-A-A / I-5-W · Design an App in 5 Weeks' },
    { property: 'og:description', content: 'Your idea. Real users. A working app. Learn a 5-step design process with Mystic in a limited-attendance group, or work one-on-one in Elite.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: `https://mysticmethod.com${daaOg.url}` },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: `https://mysticmethod.com${daaOg.url}` },
  ], links: [
    { rel: 'preload', as: 'image', href: portraitStudio, media: '(max-aspect-ratio: 1/1)' },
    { rel: 'preload', as: 'image', href: studio, media: '(min-aspect-ratio: 1/1)' },
  ] }),
  component: DaaPage,
});

type Term = keyof typeof DAA_GLOSSARY;
function Glossary({ term, label = term }: { term: Term; label?: string }) {
  const definition = DAA_GLOSSARY[term];
  return <Popover><PopoverTrigger asChild><Button variant="link" className="daa-glossary-link" aria-label={`Learn about ${term}`}>{label}</Button></PopoverTrigger><PopoverContent className="daa-glossary-popover" sideOffset={12}><strong>{definition.title}</strong><p>{definition.body}</p></PopoverContent></Popover>;
}

function LearningCopy({ text, underlineMvp = false, underlineReviews = true, underlineApp = false }: { text: string; underlineMvp?: boolean; underlineReviews?: boolean; underlineApp?: boolean }) {
  const parts = text.split(/(\b(?:marketing plan|business goals|customer persona|UX design|user flow|journey map|user testing|validated|features|vibe code|Figma|AI|MVP|ship|reviews|app|iteration)\b[.,]?)/gi);
  return <>{parts.map((part, index) => {
    const label = part.replace(/[.,]$/, '');
    const term = Object.keys(DAA_GLOSSARY).find(key => key.toLowerCase() === label.toLowerCase());
    const punctuation = part.slice(label.length);
    return term && (term !== 'marketing plan' || underlineReviews) && (term !== 'app' || underlineApp) && (term !== 'MVP' || underlineMvp) && (term !== 'reviews' || underlineReviews)
      ? <span className="daa-term-unit" key={index}><Glossary term={term as Term} label={label} />{punctuation}</span> : part;
  })}</>;
}

const DOODLES = [
  <><path d="M10 22c14-3 34-2 48 1 1 9 0 19-1 27-15 2-33 2-46-1-2-9-2-18-1-27z" /><path d="M18 33c7 0 14-1 20 0M18 41c10 0 18 0 26 1" /><path d="M64 10l2 6 6 1-5 4 2 6-5-3-5 3 1-6-4-4 6-1z" /></>,
  <><path d="M22 58V20c0-8 6-13 13-13s13 5 13 13v38" /><path d="M28 58V24c0-5 3-8 7-8s7 3 7 8v34" /><path d="M14 60c12-2 30-2 44 0" /><circle cx="39" cy="40" r="1.5" /><path d="M60 18l1 5M58 21h5M8 30l1 4M6.5 32h4" /></>,
  <><path d="M54 8a10 10 0 1 0 8 15 8 8 0 0 1-8-15z" /><path d="M10 58V36l16-12 16 12v22" /><path d="M6 39 26 22l20 17" /><path d="M21 58V46h10v12" /><circle cx="56" cy="50" r="7" /><path d="M56 46v8M54 48h3a1.5 1.5 0 0 1 0 3h-2" /></>,
];
function ValueDoodle({ kind }: { kind: number }) {
  return <svg className="daa-doodle" viewBox="0 0 72 66" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{DOODLES[kind]}</svg>;
}

const TIME_ZONES = [
  { value: 'Pacific/Honolulu', label: 'Hawaii (HST)' }, { value: 'America/Anchorage', label: 'Alaska (AKT)' },
  { value: 'America/Los_Angeles', label: 'Pacific (PT)' }, { value: 'America/Denver', label: 'Mountain (MT)' },
  { value: 'America/Chicago', label: 'Central (CT)' }, { value: 'America/New_York', label: 'Eastern (ET)' },
  { value: 'America/Sao_Paulo', label: 'Brasília (BRT)' }, { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Central Europe (CET)' }, { value: 'Africa/Johannesburg', label: 'South Africa (SAST)' },
  { value: 'Asia/Dubai', label: 'Gulf (GST)' }, { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' }, { value: 'Asia/Tokyo', label: 'Japan (JST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AET)' }, { value: 'Pacific/Auckland', label: 'New Zealand (NZT)' },
];
function guessZone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } }

function WorkshopTimeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const send = useServerFn(submitWorkshopTimeRequest);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState('sending');
    try {
      const result = await send({ data: { preferredTime: `${form.get('hour')} ${form.get('period')} (${form.get('zone')})`, email: String(form.get('email') ?? '') } });
      setState(result.saved ? 'sent' : 'error');
    } catch { setState('error'); }
  };
  return <Dialog open={open} onOpenChange={value => { onOpenChange(value); if (!value) setState('idle'); }}><DialogContent className="daa-enroll-dialog" onOpenAutoFocus={event => event.preventDefault()}>
    <DialogTitle>Request a workshop time</DialogTitle>
    {state === 'sent' ? <DialogDescription>Thank you. I’ll be in touch as soon as the final workshop times are announced.</DialogDescription> : <>
      <DialogDescription>Tell me when a live workshop would work best for you.</DialogDescription>
      <form className="daa-time-form" onSubmit={submit}>
        <fieldset className="daa-time-row"><legend>Time that works for you</legend><select name="hour" aria-label="Hour" required defaultValue="7">{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select><select name="period" aria-label="AM or PM" required defaultValue="PM"><option>AM</option><option>PM</option></select></fieldset>
        <label>Time zone<select name="zone" required defaultValue={TIME_ZONES.find(zone => zone.value === guessZone())?.value ?? 'America/Los_Angeles'}>{TIME_ZONES.map(zone => <option key={zone.value} value={zone.value}>{zone.label}</option>)}</select></label>
        <label>Email<input name="email" type="email" required maxLength={255} placeholder="you@example.com" /></label>
        {state === 'error' && <p role="alert">Something went wrong. Please try again.</p>}
        <Button type="submit" className="daa-button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send request'}</Button>
      </form></>}
  </DialogContent></Dialog>;
}

function DaaEnrollmentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const send = useServerFn(submitDaaEnrollmentRequest);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email') ?? '');
    setState('sending');
    try {
      const result = await send({ data: { email } });
      setState(result.saved ? 'sent' : 'error');
    } catch { setState('error'); }
  };
  return <Dialog open={open} onOpenChange={value => { onOpenChange(value); if (!value) setState('idle'); }}><DialogContent className="daa-enroll-dialog" onOpenAutoFocus={event => event.preventDefault()}>
    <DialogTitle>Design an App in 5 Weeks</DialogTitle>
    {state === 'sent' ? <DialogDescription>You’re in. Check your inbox for the enrollment details and your free guided meditation.</DialogDescription> : <>
      <DialogDescription>Enter your email and I’ll send you everything you need to enroll, plus a free guided meditation for relieving anxiety and boosting confidence.</DialogDescription>
      <form className="daa-time-form" onSubmit={submit}>
        <label>Email<input name="email" type="email" required maxLength={255} placeholder="you@example.com" /></label>
        {state === 'error' && <p role="alert">Something went wrong. Please try again.</p>}
        <Button type="submit" className="daa-button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send me the details'}</Button>
      </form></>}
  </DialogContent></Dialog>;
}

function DaaPage() {
  const [ready, setReady] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [portraitOpen, setPortraitOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const studioImage = useRef<HTMLImageElement>(null);
  const opening = useRef<HTMLElement>(null);
  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      const image = studioImage.current;
      await Promise.allSettled([
        image?.decode() ?? Promise.resolve(),
        document.fonts.load('800 32px "Barlow Condensed"'),
        document.fonts.load('600 32px "Cormorant Infant"'),
        document.fonts.load('400 16px "DM Sans"'),
        document.fonts.load('400 24px "Nothing You Could Do"'),
      ]);
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (!cancelled) setReady(true);
      [destination, path, transformation, strategy, yourself, mysticPortrait.url].forEach(src => { const image = new Image(); image.src = src; void image.decode().catch(() => undefined); });
    };
    void prepare();
    return () => { cancelled = true; };
  }, []);
  const stage = useRef<HTMLDivElement>(null);
  const program = useRef<HTMLElement>(null);
  const fiveRef = useRef<HTMLDivElement>(null);
  const firstParagraph = useRef<HTMLParagraphElement>(null);
  const fallStart = useRef<number | null>(null);
  useLayoutEffect(() => {
    let frame = 0;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const paint = () => {
      frame = 0;
      const section = opening.current;
      const scene = stage.current;
      if (!section || !scene) return;
      const amount = preference.matches ? 1 : daaOpeningProgress(-section.getBoundingClientRect().top, (section.offsetHeight - scene.offsetHeight) * .8);
      scene.style.setProperty('--daa-reveal', String(amount));
      const exit = preference.matches ? 0 : Math.max(0, Math.min(1, (-section.getBoundingClientRect().top - (section.offsetHeight - scene.offsetHeight)) / scene.offsetHeight));
      scene.style.setProperty('--daa-exit', String(exit));
      const raw = (-section.getBoundingClientRect().top - (section.offsetHeight - scene.offsetHeight)) / scene.offsetHeight;
      const five = fiveRef.current, paragraph = firstParagraph.current;
      if (five && paragraph) {
        if (preference.matches || raw < 1) { fallStart.current = null; five.style.setProperty('--daa-fall', '0'); five.style.visibility = ''; }
        else {
          if (fallStart.current === null && five.getBoundingClientRect().bottom > paragraph.getBoundingClientRect().top) fallStart.current = performance.now();
          // Once triggered, the 5 falls on its own clock, independent of scrolling.
          const t = fallStart.current === null ? 0 : (performance.now() - fallStart.current) / 1100;
          five.style.setProperty('--daa-fall', String(Math.min(t, 1)));
          five.style.visibility = t >= 1 ? 'hidden' : '';
          if (fallStart.current !== null && t < 1) request();
        }
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    preference.addEventListener('change', request);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', request); window.removeEventListener('resize', request); preference.removeEventListener('change', request); };
  }, [ready]);
  const art = [destination, path, transformation, strategy, yourself];
  return <main className="daa-page" data-ready={ready} aria-busy={!ready}>
    {!ready && <div className="daa-loader" role="status" aria-label="Loading Design an App in 5 Weeks"><span>D—A—A</span><div className="daa-loader-track"><i /></div></div>}
    <div className="daa-content">
    <section className="daa-opening" ref={opening} aria-label="Design an App in 5 Weeks">
      <div className="daa-stage" ref={stage}>
        <picture><source media="(max-aspect-ratio: 1/1)" srcSet={portraitStudio} /><img ref={studioImage} src={studio} width={1536} height={1024} className="daa-studio" alt="A playful design studio with colorful paper, clay and drafting tools on a blue tabletop" fetchPriority="high" /></picture>
        <header className="daa-top"><Link className="daa-brand" to="/">The Mystic Method</Link><Button variant="ghost" className="daa-nav-button" onClick={() => program.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>The 5 weeks <ArrowUpRight size={16} /></Button></header>
        <h1 className="sr-only">Design an App in 5 Weeks</h1>
        <div className="daa-lockup" aria-hidden="true">{[['D', 'Design'], ['A', 'an'], ['A', 'app'], ['I', 'in'], ['5', '5'], ['W', 'weeks']].map(([letter, word], index) => <div className="daa-letter" key={index} ref={index === 4 ? fiveRef : undefined}><b>{letter}</b><small>{word}</small></div>)}</div>
      </div>
    </section>
    <section className="daa-section"><div className="daa-inner daa-conversation"><p className="daa-kicker">An app? Me?</p><h2>Yes, you.<br /><em>Really.</em></h2><p ref={firstParagraph}>Not long ago, building an app meant finding a developer, a big budget and a lot of patience.</p><p>Today you can open an AI tool, describe an idea and have a working first version in an afternoon. Not just a pretty screen. A real app.</p><div className="daa-feature-list"><span><Users size={17} />User accounts</span><span><Database size={17} />Connected data</span><span><CreditCard size={17} />Payments</span><span><Bell size={17} />Notifications</span><span><LayoutDashboard size={17} />Dashboards</span></div><p>AI can handle the architecture and help connect all the pieces. You don’t have to write a single line of code—or even know what one means.</p><p className="daa-aside">So… what’s the catch?</p><p>Getting something built is easier than ever. <strong>Knowing what’s worth building is still the hard part.</strong> A prototype can happen fast. A useful, reliable app takes thoughtful design, testing and refinement.</p></div></section>
    <section className="daa-punchline"><div className="daa-inner"><p className="daa-kicker">That’s where we come in.</p><h2>Don’t just build an app.<br /><em>Build something that matters.</em></h2><p>A great app solves a meaningful problem. For a real person. And when it does, it becomes a powerful extension of your work.</p><p className="daa-hand">A vehicle for your gifts.</p><div className="daa-value"><div><ValueDoodle kind={0} /><h3>Your calling card.</h3><p>Give people a taste of what you do. Let your work speak before you ever get on a call.</p></div><div><ValueDoodle kind={1} /><h3>Your doorway to more.</h3><p>Help the right people find you, experience your value and get curious about your other offerings.</p></div><div><ValueDoodle kind={2} /><h3>Your business working for you.</h3><p>Serve customers and create opportunities for revenue—even when you’re asleep.</p></div></div><Button className="daa-button" onClick={() => program.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>Let’s see the 5 weeks <ArrowDown size={18} /></Button></div></section>
    <section className="daa-section" ref={program}><div className="daa-inner"><div className="daa-program-heading"><div><p className="daa-kicker">5 steps. 5 weeks. Your app.</p><h2>From “what if?”<br /><em>to “here it is.”</em></h2></div><p>Based on <a href="https://mysticmethod.com" target="_blank" rel="noopener noreferrer" className="daa-method-link">The Mystic Method</a>—a <Glossary term="design thinking" /> methodology that blends business best practices with mystical teachings.</p></div>{DAA_PROGRAM.weeksOfLearning.map((week, index) => <article className="daa-week" key={week.number}><span className="daa-week-number" aria-label={`Week ${week.number}`}>0{week.number}</span><div><div className="daa-week-head"><p className="daa-kicker">Week {week.number} · Step {week.number}</p><time className="daa-week-dates" dateTime={week.startDate}>{week.dates}</time></div><h3>{week.title}</h3><p className="daa-question">{week.question}</p><p><LearningCopy text={week.body} underlineMvp={week.number === 2} /></p><p className="daa-outcome"><span>You’ll come away with</span><LearningCopy text={week.outcome} underlineReviews={week.number !== 5} underlineApp={week.number === 4} /></p></div><img src={art[index]} width={1536} height={1024} decoding="async" alt={['An enormous pencil opening a portal to an imagined destination', 'A surreal scene of paths and possibilities', 'An imaginative scene representing transformation', 'A surreal illustration of moving from strategy to action', 'An imaginative illustration of creative self-expression'][index]} /></article>)}</div></section>
    <section className="daa-workshops daa-section"><div className="daa-inner"><div className="daa-workshop-grid"><div><p className="daa-kicker">A real group. Real momentum.</p><h2>You won’t be<br /><em>doing this alone.</em></h2></div><div><p>This is a group program, but attendance will <strong>be limited</strong>. I’ll teach one step each week, with live workshops <strong>{DAA_PROGRAM.workshopDaysPerWeek} days a week</strong> <Button variant="link" className="daa-time-link" onClick={() => setTimeOpen(true)}>at different times</Button> to accommodate different time zones.</p><p>Come to the session that works best for you or attend as many as you’d like. We’ll explore the week’s lesson, brainstorm ideas and work through implementation together.</p><ul><li><Check size={18} />A clear lesson and practical actions each week, with step-by-step instructions suitable for every skill level, from complete newbie to seasoned pro.</li><li><Check size={18} />Live opportunities to ask about whatever you don’t understand and get unstuck—with no such thing as a stupid question.</li><li><Check size={18} />A community building right alongside you</li></ul></div></div><details className="daa-extra"><summary>What if I want my app in an app store?</summary><p>Your core app will work in a browser, just like a website. Optional advanced lessons will cover the route to App Store publishing. Store approvals, platform requirements and any developer-account fees are separate from building your browser app.</p></details><details className="daa-extra"><summary>Do I need to know anything about code?</summary><p>No coding experience required. You’ll learn how to describe what you want, choose tools, test what they build and improve the experience. AI platforms may have their own subscription and usage costs. We’ll explore the options in week two.</p></details><details className="daa-extra"><summary>Can I build an e-commerce app?</summary><p>Yes. AI tools can help you build an e-commerce app, from a product catalog to checkout. Your imagination opens up the possibilities; a solid plan turns them into something achievable. This program will help you put that plan in place, choose the right tools and work through the functionality your app needs. Some features may require additional services, subscriptions or specialist support, depending on the platform and complexity.</p></details><details className="daa-extra"><summary>What if I already have an app?</summary><p>Great—you’ve got a head start. I’ll help you use the insights from your existing app to decide what to do next and how to improve it. We can explore evolving what you have, working with your existing code base or starting fresh.</p></details></div></section>
    <section className="daa-teacher daa-section"><div className="daa-inner daa-teacher-grid"><div><p className="daa-kicker">Who’s the teacher?</p><div className="daa-teacher-intro"><h2>Hi, I’m<br /><em>Mystic.</em></h2><Button variant="ghost" className="daa-portrait-button" aria-label="Enlarge Mystic’s portrait" onClick={() => setPortraitOpen(true)}><img className="daa-teacher-portrait" src={mysticPortrait.url} alt="Mystic smiling outdoors" width={443} height={614} loading="lazy" /></Button></div><div className="daa-credentials"><div><strong>25</strong><span>years in design</span></div><div><strong>50M+</strong><span>People using apps I designed</span></div></div></div><div><p>I spent my career creating work that reached global audiences—from art-directing global advertising campaigns for the world’s biggest brands to designing an app used by over 35 million people.</p><p>Along the way, I developed a simple 5-step process for producing outstanding creative work. <strong>I’ve taught it at Stanford University.</strong> And now I’m excited to teach it to you.</p><p>Not so you can make just any app. So you can make an app that connects with your audience, helps you grow your business, and gives your work a new way to reach the world.</p></div></div></section>
    <section className="daa-enrollment daa-section"><div className="daa-inner daa-enrollment-grid"><div><p className="daa-kicker">Your next chapter has an app.</p><h2>Let’s make<br /><em>it ‘appen.</em></h2><p>Design an App in 5 Weeks is included in <strong>Mystic Method Membership</strong>.</p><p>Class starts <time dateTime={DAA_PROGRAM.startDate}>Monday, January 11th, 2027</time>.</p><Button className="daa-button" onClick={() => setEnrollOpen(true)}>Get enrollment details <ArrowUpRight size={18} /></Button><p className="daa-enrollment-note">And a free guided meditation.</p></div><div className="daa-elite"><span className="daa-elite-number">5.</span><p className="daa-kicker">Elite · By conversation</p><h3>A More Intimate Affair</h3><p>For <strong>5 attendees</strong>, I’ll also work with you one-on-one during the 5 weeks of the group program to bring your most ambitious vision to fruition.</p><Button variant="link" className="daa-text-button" asChild><a href={PMF_PROGRAM.elite.conversationUrl} target="_blank" rel="noopener noreferrer">Explore this option <ArrowUpRight size={17} /></a></Button></div></div></section>
    <section className="daa-call daa-section"><div className="daa-inner"><div className="daa-call-intro"><p className="daa-kicker">Start with the framework. For free.</p><h2>Good design<br /><em>starts here.</em></h2><p>Learn The Mystic Method with me on a free call. It’s the 5-step framework we’ll use throughout this program—and a new way to approach any meaningful creative challenge.</p></div><PmfFreeSession inline /></div></section>
    <footer className="daa-footer"><Link to="/">The Mystic Method</Link><Link to="/live" search={{ v: "quiet" }}>The free call <ArrowUpRight size={13} /></Link></footer>
    </div>
    <Dialog open={portraitOpen} onOpenChange={setPortraitOpen}><DialogContent className="daa-portrait-dialog" overlayClassName="daa-portrait-overlay" onOpenAutoFocus={event => event.preventDefault()}><DialogTitle className="sr-only">Mystic’s portrait</DialogTitle><DialogDescription className="sr-only">Mystic smiling outdoors</DialogDescription><img src={mysticPortrait.url} alt="Mystic smiling outdoors" width={443} height={614} /></DialogContent></Dialog>
    <WorkshopTimeDialog open={timeOpen} onOpenChange={setTimeOpen} />
    <DaaEnrollmentDialog open={enrollOpen} onOpenChange={setEnrollOpen} />
  </main>;
}