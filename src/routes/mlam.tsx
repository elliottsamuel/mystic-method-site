import { createFileRoute, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowDown, ArrowUpRight, Palette, Type, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useNextCall } from '@/hooks/use-next-call';
import { MLAM_WEEKS, mlamOpening } from '@/lib/mlam';
import { submitMlamSignup } from '@/lib/mlam-signup.functions';
import { liveEmailSchema } from '@/lib/live';
import { optOutIfOwner, isTrackingOptedOut, visitSource } from '@/lib/track';
import { TESTIMONIALS } from '@/lib/testimonials';
import portrait from '@/assets/mystic-portrait.jpeg.asset.json';
import heart from '@/assets/mlam/heart-poster.jpg';
import glam from '@/assets/mlam/market-like-a-mystic.jpg';
import '@fontsource/caveat/400.css';
import '@/mlam.css';

export const Route = createFileRoute('/mlam')({ head: () => ({ meta: [
  { title: 'Market like a Mystic | A 5-week experiential program' },
  { name: 'description', content: 'Find your audience, unlock your creativity, and make marketing that reflects the heart of your work. A 5-week online experiential program with The Midlife Mystic. January 2027.' },
  { property: 'og:title', content: 'Market like a Mystic' },
  { property: 'og:description', content: 'Practical marketing skills meet mystical teachings. Five weeks of live workshops and guided hypnotherapy with The Midlife Mystic, starting January 2027.' },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
], links: [{ rel: 'preload', as: 'image', href: heart }, { rel: 'preload', as: 'image', href: glam }] }), component: MlamPage });

const FONTS = [{ name: 'Helvetica', value: 'Helvetica, Arial, sans-serif' }, { name: 'Georgia', value: 'Georgia, serif' }, { name: 'Courier', value: '"Courier New", monospace' }, { name: 'Impact', value: 'Impact, "Arial Narrow", sans-serif' }, { name: 'Caveat', value: 'Caveat, cursive' }];
const COLORS = [{ name: 'Yellow', token: 'var(--brand-yellow)' }, { name: 'Blush', token: 'var(--mlam-blush)' }, { name: 'Pink', token: 'var(--brand-pink)' }, { name: 'Turquoise', token: 'var(--mlam-turquoise)' }, { name: 'Violet', token: 'var(--mlam-violet)' }];

function MlamCall({ formId }: { formId: 'mlam-enroll' | 'mlam-after-testimonials' }) {
  const call = useNextCall();
  const send = useServerFn(submitMlamSignup);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'sent' | 'no-email'>('idle');
  const [error, setError] = useState('');
  const engaged = useRef(false);
  const engage = () => { if (engaged.current || isTrackingOptedOut()) return; engaged.current = true; window.__lovableEvents?.track?.('project.mlam_form_engaged', { form_id: formId }); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (state === 'saving') return;
    const parsed = liveEmailSchema.safeParse(email);
    if (!parsed.success) { setError('Please enter a valid email address.'); return; }
    optOutIfOwner(parsed.data); setState('saving'); setError('');
    try {
      const result = await send({ data: { email: parsed.data, formId, source: visitSource() ?? 'mlam' } });
      setState(result.sent ? 'sent' : 'no-email');
      if (!isTrackingOptedOut()) window.__lovableEvents?.track?.('project.mlam_call_signup', { form_id: formId, returning: result.returning });
    } catch { setState('idle'); setError('We couldn’t save your email. Please try again.'); }
  };
  return <section className="mlam-section mlam-call" aria-labelledby={`${formId}-title`} data-section={formId}><div className="mlam-call-inner">
    <p className="mlam-kicker">Begin with a free live call</p><h2 id={`${formId}-title`}>Join a call.<br /><span className="mlam-signature">Meet Mystic.</span></h2>
    <p>To enroll, join a live call with Mystic, where you’ll also learn The Mystic Method for free.</p>
    <p className="mlam-call-date">{call.shortLabel}</p>
    {state === 'sent' || state === 'no-email' ? <div className="mlam-feedback" role="status"><p><Check size={20} />You’re in the loop.</p><p>{state === 'sent' ? 'Check your inbox for your confirmation and guided meditation.' : 'Your signup is saved, but your confirmation email couldn’t be sent.'}</p><Link to="/callprep">View call information <ArrowUpRight size={15} /></Link>{state === 'no-email' && <Button variant="link" className="mlam-inline" onClick={() => { setState('idle'); }}>Try again</Button>}</div> : <form className="mlam-form" onSubmit={submit} noValidate onFocus={engage}>
      <label htmlFor={`${formId}-email`}>Your email address</label><div className="mlam-form-row"><input id={`${formId}-email`} type="email" autoComplete="email" required maxLength={255} placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} disabled={state === 'saving'} aria-invalid={Boolean(error)} /><Button className="mlam-cta" type="submit" disabled={state === 'saving'}>{state === 'saving' ? 'Saving…' : call.pending ? 'Notify me' : 'Join the free call'}<ArrowUpRight size={18} /></Button></div>
      {error && <p role="alert">{error}</p>}<p className="mlam-consent">Sign up for call announcements and updates from Mystic, plus a free guided meditation. Unsubscribe anytime.</p>
    </form>}
  </div></section>;
}

function MlamPage() {
  const stage = useRef<HTMLDivElement>(null), opening = useRef<HTMLElement>(null), page = useRef<HTMLElement>(null);
  const [font, setFont] = useState(FONTS[0]?.value ?? 'Arial'); const [size, setSize] = useState(80);
  const [textColor, setTextColor] = useState('var(--mlam-ink)'), [background, setBackground] = useState('var(--mlam-paper)');
  const [modal, setModal] = useState<'experience' | 'method' | null>(null);
  useEffect(() => {
    let frame = 0;
    const paint = () => { frame = 0; if (!opening.current || !stage.current) return; const travel = -opening.current.getBoundingClientRect().top / Math.max(1, stage.current.offsetHeight); const p = mlamOpening(-opening.current.getBoundingClientRect().top, stage.current.offsetHeight); Object.entries({ 'doc-exit': p.documentExit, heart: p.heart, 'heart-exit': p.heartExit, glam: p.glam, drift: Math.sin(Math.max(0, travel - 1.4) * 2) * 1.8 }).forEach(([k,v]) => stage.current?.style.setProperty(`--${k}`, String(v))); };
    const request = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint(); window.addEventListener('scroll', request, { passive: true }); window.addEventListener('resize', request);
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { entry.target.setAttribute('data-visible', String(entry.isIntersecting)); }); }, { threshold: .2 });
    page.current?.querySelectorAll('.mlam-reveal').forEach(el => observer.observe(el));
    [heart,glam].forEach(src => { const img = new Image(); img.src=src; void img.decode().catch(() => undefined); });
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll',request); window.removeEventListener('resize',request); };
  }, []);
  return <main className="mlam-page" ref={page}>
    <h1 className="sr-only">Market like a Mystic</h1>
    <section className="mlam-opening" ref={opening} aria-label="From the document to the heart"><div className="mlam-stage" ref={stage}>
      <div className="mlam-document" style={{ '--doc-font':font, '--doc-size':size, '--doc-color':textColor, '--doc-bg':background } as CSSProperties}>
        <div className="mlam-app-menu"><Type size={16} /><span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><Link to="/">The Mystic Method</Link></div>
        <div className="mlam-toolbar" role="toolbar" aria-label="Document formatting"><select aria-label="Font" value={font} onChange={e => setFont(e.target.value)}>{FONTS.map(f => <option key={f.name} value={f.value}>{f.name}</option>)}</select><label className="mlam-size-control"><span className="sr-only">Font size</span><input aria-label="Font size" type="range" min={40} max={115} value={size} onChange={e => setSize(Number(e.target.value))} /><output>{size} pt</output></label><Popover><PopoverTrigger asChild><Button variant="ghost" className="mlam-color-trigger" aria-label="Text and page colors"><Palette size={16} /></Button></PopoverTrigger><PopoverContent className="mlam-colors">{[['Text color',textColor,setTextColor],['Page color',background,setBackground]].map(([label,value,setter]) => <fieldset key={String(label)}><legend>{String(label)}</legend><div className="mlam-swatches">{COLORS.map(c => <Button key={c.name} className="mlam-swatch" aria-label={`${label}: ${c.name}`} aria-pressed={value===c.token} style={{'--swatch':c.token} as CSSProperties} onClick={() => { if (typeof setter==='function') setter(c.token); }} />)}</div></fieldset>)}</PopoverContent></Popover></div>
        <div className="mlam-ruler" aria-hidden="true">{Array.from({length:10},(_,i)=><span key={i}>{i+1}</span>)}</div>
        <p className="mlam-document-copy">You can’t produce marketing that magnetizes an entire market…</p>
        <div className="mlam-doc-footer"><span>Page 1 of 1 · 12 words</span><span>Scroll <ArrowDown size={11} className="inline" /></span><span>100%</span></div>
      </div>
      <div className="mlam-heart"><img src={heart} width={1024} height={1536} alt="If you’re not in your heart. A flowing Summer of Love psychedelic poster with flowers and hearts." /></div>
      <div className="mlam-glam"><img src={glam} width={1536} height={1024} alt="Market like a Mystic—chrome lettering and glowing pink and yellow neon." /><span className="mlam-glam-caption">A 5-week online experiential program · January 2027</span></div>
    </div></section>
    <section className="mlam-section mlam-program"><p className="mlam-kicker">Practical skills. Mystical teachings.</p><p className="mlam-intro">Market like a Mystic is a 5-week online <Button variant="link" className="mlam-inline" onClick={() => setModal('experience')}>experiential</Button> program, taken concurrently with others around the world and taught by <span className="mlam-signature">The Midlife Mystic</span>, that will help you:</p>
      <ol className="mlam-outcomes">{['Clarify your ideal audience','Visualize novel ways to connect with them','Feel the deeper transformation your work offers, and learn how to reflect this in your marketing'].map((text,i)=><li className="mlam-reveal" key={text}><span>0{i+1}</span><p>{text}</p></li>)}</ol>
    </section>
    <section className="mlam-section mlam-agenda"><div className="mlam-agenda-head"><h2>Here’s the<br />5-week agenda.</h2><p className="mlam-loose">The first cohort starts January 2027.</p></div><p className="mlam-method-line">This program is based on <Button variant="link" className="mlam-inline" onClick={() => setModal('method')}>The Mystic Method</Button>.</p><p><Link className="mlam-live-link" to="/live" search={{v:'quiet'}}>Join a live call with Mystic to learn The Mystic Method for free, and sign up. <ArrowUpRight size={17} className="inline" /></Link></p>
      {MLAM_WEEKS.map(week => <article className="mlam-week mlam-reveal" key={week.number}><span className="mlam-week-number" aria-hidden="true">0{week.number}</span><div><p className="mlam-kicker">Week {week.number} · Step {week.number}</p><h3>{week.title}</h3><p>{week.body}</p>{week.hypnosis && <div className="mlam-hypnosis"><small>Week {week.number} hypnotherapy</small><span>{week.hypnosis}</span></div>}</div></article>)}
    </section>
    <section className="mlam-section mlam-teacher"><div><p className="mlam-kicker">Who is the instructor?</p><h2>Hi, I’m<br /><span className="mlam-signature">Mystic.</span></h2><img src={portrait.url} alt="Mystic smiling outdoors" width={443} height={614} loading="lazy" /><div className="mlam-credentials"><div><strong>25</strong>years in design</div><div><strong>50M+</strong>People using apps I designed</div></div></div><div><p>I spent my career creating work that reached global audiences—from art-directing global advertising campaigns for the world’s biggest brands to designing an app used by over 35 million people.</p><p>Along the way, I developed a simple 5-step process for producing outstanding creative work. <strong>I’ve taught it at Stanford University.</strong> And now I’m excited to teach it to you.</p><p className="mlam-loose">The Midlife Mystic</p></div></section>
    <MlamCall formId="mlam-enroll" />
    <section className="mlam-section mlam-testimonials"><h2>What have others said?</h2><p className="mlam-testimonials-intro">Here are some testimonials from participants of Mystic’s past programs.</p><ul className="mlam-quotes">{TESTIMONIALS.map(item=><li key={item.name}><blockquote>{item.quote}</blockquote><div className="mlam-quote-person"><img src={item.photo.url} alt={item.alt} width={64} height={64} loading="lazy" /><p>{item.name}<small>{item.role}</small></p></div></li>)}</ul></section>
    <MlamCall formId="mlam-after-testimonials" />
    <footer className="mlam-footer"><Link to="/">The Mystic Method</Link><span>Market like a Mystic · January 2027</span></footer>
    <Dialog open={modal!==null} onOpenChange={value => { if (!value) setModal(null); }}><DialogContent className="mlam-dialog" onOpenAutoFocus={e=>e.preventDefault()}><DialogTitle>{modal==='experience'?'An experiential program':'The Mystic Method'}</DialogTitle><DialogDescription>{modal==='experience'?<>Live classes with <em>interactive sessions and Q&A</em>, where Mystic will help you workshop challenges live. Plus a weekly guided <em>hypnotherapy session</em> to make for a deeply transformative experience.</>:<>The Mystic Method is a simple <em>5-step framework</em> for achieving meaningful goals—based on business best practices and mysticism.</>}</DialogDescription></DialogContent></Dialog>
  </main>;
}