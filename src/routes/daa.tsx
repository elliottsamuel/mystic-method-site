import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Users, Database, CreditCard, Bell, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import PmfFreeSession from '@/components/pmf-free-session';
import DaaBallGame from '@/components/daa-ball-game';
import { DAA_PROGRAM, DAA_GLOSSARY, daaOpeningProgress } from '@/lib/daa-program';
import { MEMBERSHIP_SUBSCRIBE_URL, PMF_PROGRAM } from '@/lib/pmf-program';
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
    { name: 'description', content: 'Turn your gifts into an app that solves a meaningful problem. A 5-week AI app-design program with Mystic, using The Mystic Method. Starts November 16. No coding experience required.' },
    { property: 'og:title', content: 'D-A-A / I-5-W · Design an App in 5 Weeks' },
    { property: 'og:description', content: 'Your idea. Real users. A working app. Learn a 5-step design process with Mystic in a group of up to 50, or work one-on-one in Elite.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ], links: [
    { rel: 'preload', as: 'image', href: portraitStudio, media: '(max-aspect-ratio: 1/1)' },
    { rel: 'preload', as: 'image', href: studio, media: '(min-aspect-ratio: 1/1)' },
  ] }),
  component: DaaPage,
});

type Term = keyof typeof DAA_GLOSSARY;
function Glossary({ term }: { term: Term }) {
  const definition = DAA_GLOSSARY[term];
  return <Popover><PopoverTrigger asChild><Button variant="link" className="daa-glossary-link" aria-label={`Learn about ${term}`}>{term}</Button></PopoverTrigger><PopoverContent className="daa-glossary-popover" sideOffset={12}><strong>{definition.title}</strong><p>{definition.body}</p></PopoverContent></Popover>;
}

function LearningCopy({ text, underlineMvp = false }: { text: string; underlineMvp?: boolean }) {
  const parts = text.split(/((?:customer personas|UX design|user flow|journey map|user testing|validated|features|Vibe code|AI|MVP|ship|reviews)[.,]?)/g);
  return <>{parts.map((part, index) => {
    const term = part.replace(/[.,]$/, '');
    const punctuation = part.slice(term.length);
    return Object.prototype.hasOwnProperty.call(DAA_GLOSSARY, term) && (term !== 'MVP' || underlineMvp)
      ? <span className="daa-term-unit" key={index}><Glossary term={term as Term} />{punctuation}</span> : part;
  })}</>;
}

function DaaPage() {
  const [ready, setReady] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const studioImage = useRef<HTMLImageElement>(null);
  const opening = useRef<HTMLElement>(null);
  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      const image = studioImage.current;
      await Promise.allSettled([
        image?.decode() ?? Promise.resolve(),
        ...Array.from(document.querySelectorAll<HTMLImageElement>('.daa-silver-ball')).map(ball => ball.decode()),
        document.fonts.load('800 32px "Barlow Condensed"'),
        document.fonts.load('600 32px "Cormorant Infant"'),
        document.fonts.load('400 16px "DM Sans"'),
        document.fonts.load('400 24px "Nothing You Could Do"'),
      ]);
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (!cancelled) setReady(true);
    };
    void prepare();
    return () => { cancelled = true; };
  }, []);
  const stage = useRef<HTMLDivElement>(null);
  const program = useRef<HTMLElement>(null);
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
        <div className="daa-lockup" aria-hidden="true">{[['D', 'Design'], ['A', 'an'], ['A', 'app'], ['I', 'in'], ['5', '5'], ['W', 'weeks']].map(([letter, word], index) => <div className="daa-letter" key={index}><b>{letter}</b><small>{word}</small></div>)}</div>
        <div className="daa-opening-bottom"><p>Your idea. Out in the world.<br /><em>Oh, the possibilities.</em></p></div>
      </div>
    </section>
    <section className="daa-section"><div className="daa-inner daa-conversation"><DaaBallGame ready={ready} /><h2>Yes, you.<br /><em>Really.</em></h2><p>Not long ago, building an app meant finding a developer, a big budget and a lot of patience.</p><p>Today, you can open a vibe-coding platform, describe an idea and have a working first version in an afternoon. Not just a pretty screen. A real app.</p><div className="daa-feature-list"><span><Users size={17} />User accounts</span><span><Database size={17} />Connected data</span><span><CreditCard size={17} />Payments</span><span><Bell size={17} />Notifications</span><span><LayoutDashboard size={17} />Dashboards</span></div><p>AI tools can handle the architecture and help connect all of those pieces. You don’t have to write a single line of code—or know what one means.</p><p className="daa-aside">So… what’s the catch?</p><p>Getting something built is easier than ever. <strong>Knowing what’s worth building is still the most important part.</strong> A prototype can happen fast. A useful, reliable app takes thoughtful design, testing and refinement.</p></div></section>
    <section className="daa-punchline"><div className="daa-inner"><p className="daa-kicker">That’s where we come in.</p><h2>Don’t just build an app.<br /><em>Build something that matters.</em></h2><p>A great app solves a meaningful problem. For someone. And when it does, it can become a powerful extension of your work.</p><p className="daa-hand">A little vehicle for your gifts.</p><div className="daa-value"><div><h3>Your calling card.</h3><p>Give people a real taste of what you do. Let your work speak before you ever get on a call.</p></div><div><h3>Your doorway to more.</h3><p>Help the right people find you, experience your value and get curious about your other offerings.</p></div><div><h3>Your business, still working.</h3><p>Serve customers and create opportunities for revenue—even when you’re asleep. Thoughtfully built. Not magically guaranteed.</p></div></div><p>Practitioner, creator, business owner—or simply a person with something to give. Let’s make an app that feels like you.</p><Button className="daa-button" onClick={() => program.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>Let’s see the 5 weeks <ArrowDown size={18} /></Button></div></section>
    <section className="daa-section" ref={program}><div className="daa-inner"><div className="daa-program-heading"><div><p className="daa-kicker">5 steps. 5 weeks. Your app.</p><h2>From “what if?”<br /><em>to “here it is.”</em></h2></div><p>Based on The Mystic Method—a productivity framework that blends business best practices with a more intuitive way of working.</p></div>{DAA_PROGRAM.weeksOfLearning.map((week, index) => <article className="daa-week" key={week.number}><span className="daa-week-number" aria-label={`Week ${week.number}`}>0{week.number}</span><div><p className="daa-kicker">Week {week.number} · Step {week.number}</p><h3>{week.title}</h3><p className="daa-question">{week.question}</p><p><LearningCopy text={week.body} underlineMvp={week.number === 2} /></p><p className="daa-outcome"><span>You’ll come away with</span><LearningCopy text={week.outcome} underlineMvp={week.number === 2} /></p></div><img src={art[index]} width={1536} height={1024} loading="lazy" alt={['An enormous pencil opening a portal to an imagined destination', 'A surreal scene of paths and possibilities', 'An imaginative scene representing transformation', 'A surreal illustration of moving from strategy to action', 'An imaginative illustration of creative self-expression'][index]} /></article>)}</div></section>
    <section className="daa-workshops daa-section"><div className="daa-inner"><div className="daa-workshop-grid"><div><p className="daa-kicker">A real group. Real momentum.</p><h2>You won’t be<br /><em>doing this alone.</em></h2></div><div><p>This program is capped at <strong>{DAA_PROGRAM.groupPlaces} attendees</strong>. I’ll teach one step each week, with live workshops <strong>{DAA_PROGRAM.workshopDaysPerWeek} days a week</strong> at different times to accommodate different time zones.</p><p>Come to the sessions that work for you. We’ll explore the lesson, brainstorm ideas and work through implementation together.</p><ul><li><Check size={18} />A clear lesson and practical action each week</li><li><Check size={18} />Live opportunities to ask questions and get unstuck</li><li><Check size={18} />A community building right alongside you</li></ul></div></div><details className="daa-extra"><summary>What if I want my app in an app store?</summary><p>Your core app will work in a browser, just like a website. Optional advanced lessons with a senior engineering leader from GitHub and Amazon will cover the route to app-store publishing. Store approvals, platform requirements and any developer-account fees are separate from building your browser app.</p></details><details className="daa-extra"><summary>Do I need to know anything about code?</summary><p>No coding experience required. You’ll learn how to describe what you want, choose tools, test what they build and improve the experience. AI platforms may have their own subscription and usage costs. We’ll explore the options in week two.</p></details></div></section>
    <section className="daa-teacher daa-section"><div className="daa-inner daa-teacher-grid"><div><p className="daa-kicker">Who’s the teacher?</p><h2>Hi, I’m<br /><em>Mystic.</em></h2><div className="daa-credentials"><div><strong>25</strong><span>years in design</span></div><div><strong>50M+</strong><span>People using apps I designed</span></div></div></div><div><p>I spent my career creating work that reached global audiences—from art-directing advertising campaigns around the world to designing an app used by more than 35 million people.</p><p>Along the way, I developed a simple 5-step process for doing great creative work. <strong>I’ve taught it at Stanford University.</strong> And now I want to teach it to you.</p><p>Not so you can make just any app. So you can make an app that connects with your audience, helps grow your business and gives your work a new way to reach the world.</p></div></div></section>
    <section className="daa-enrollment daa-section"><div className="daa-inner daa-enrollment-grid"><div><p className="daa-kicker">Your next chapter has an app.</p><h2>Let’s make<br /><em>it happen.</em></h2><p>Design an App in 5 Weeks is included in <strong>Mystic Method Membership</strong>.</p><div className="daa-price">${PMF_PROGRAM.membershipMonthlyPrice.toLocaleString('en-US')} / month</div><p>Starting <time dateTime={DAA_PROGRAM.startDate}>November 16th</time>.</p><Button className="daa-button" onClick={() => setEnrollOpen(true)}>Become a member <ArrowUpRight size={18} /></Button></div><div className="daa-elite"><span className="daa-elite-number">5.</span><p className="daa-kicker">Elite · By conversation</p><h3>Your app.<br />My personal attention.</h3><p>For {DAA_PROGRAM.elitePlaces} members, I’ll work with you directly throughout the 5 weeks. You’ll have my cell number and can call or text me as you work on your app.</p><p>We’ll also meet for private calls. A real personal connection—someone you can reach, talk things through with and work alongside throughout the program.</p><Button variant="link" className="daa-text-button" asChild><a href={PMF_PROGRAM.elite.conversationUrl} target="_blank" rel="noopener noreferrer">Let’s have a conversation <ArrowUpRight size={17} /></a></Button></div></div></section>
    <section className="daa-call daa-section"><div className="daa-inner"><div className="daa-call-intro"><p className="daa-kicker">Start with the framework. For free.</p><h2>Good design<br /><em>starts here.</em></h2><p>Learn The Mystic Method with me on a free call. It’s the 5-step framework we’ll use throughout this program—and a new way to approach any meaningful creative challenge.</p></div><PmfFreeSession inline /></div></section>
    <footer className="daa-footer"><Link to="/">The Mystic Method</Link><Link to="/live" search={{ v: "quiet" }}>The free call <ArrowUpRight size={13} /></Link></footer>
    </div>
    <Dialog open={enrollOpen} onOpenChange={setEnrollOpen}><DialogContent className="daa-enroll-dialog" onOpenAutoFocus={event => event.preventDefault()}><DialogTitle>Mystic Method Membership</DialogTitle><DialogDescription>Design an App in 5 Weeks is included in your membership. To join, subscribe to my Substack newsletter and upgrade to the paid membership.</DialogDescription><p>The program starts November 16th. You’ll receive the details for getting started by email.</p><Button asChild className="daa-button"><a href={MEMBERSHIP_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer">Subscribe on Substack <ArrowUpRight size={18} /></a></Button></DialogContent></Dialog>
  </main>;
}