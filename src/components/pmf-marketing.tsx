import { ArrowUpRight, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import { PmfMethodSheet, PmfSkillSheet } from '@/components/pmf-method-sheet';
import PmfSessionRequest from '@/components/pmf-session-request';
import PmfCourses from '@/components/pmf-courses';
import PmfFreeSession from '@/components/pmf-free-session';
import { PMF_PROGRAM } from '@/lib/pmf-program';
import { track } from '@/lib/track';
import { TESTIMONIALS } from '@/lib/testimonials';

export default function PmfMarketing() {
  const [joinOpen, setJoinOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [methodStep, setMethodStep] = useState<number | null>(null);
  const [requestPhase, setRequestPhase] = useState<'initial' | 'email' | 'complete'>('initial');
  const [skillOpen, setSkillOpen] = useState<string | null>(null);
  const method = (step: number) => { setMethodStep(step); track('pmf_method_open', { step }); };
  const skill = (name: string) => { setSkillOpen(name); track('pmf_skill_open', { skill: name }); };
  const introRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const join = (placement: string) => { setJoinOpen(true); track('membership_join_open', { source: 'pmf', placement }); };
  useEffect(() => {
    track('pmf_page_view', {}, true);
    const intro = introRef.current;
    const root = rootRef.current;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.target === intro) intro?.classList.toggle('pmf-intro-visible', entry.isIntersecting);
      if (entry.isIntersecting) track('pmf_section_view', { section: entry.target.getAttribute('data-pmf-section') || 'intro' }, true);
    }), { threshold: .15 });
    root?.querySelectorAll('[data-pmf-section]').forEach(section => observer.observe(section));
    const cards = Array.from(root?.querySelectorAll<HTMLElement>('.pmf-module-hold') ?? []);
    let frame = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sample = () => {
      if (intro) {
        const distance = Math.max(1, intro.offsetHeight - window.innerHeight);
        const fraction = Math.min(1, Math.max(0, -intro.getBoundingClientRect().top / distance));
        intro.style.setProperty('--pmf-intro-drift', `${reduced.matches ? 0 : fraction * -18}px`);
      }
      cards.forEach(hold => {
        const fraction = Math.min(1, Math.max(0, -hold.getBoundingClientRect().top / Math.max(1, hold.offsetHeight - window.innerHeight)));
        const eased = fraction * fraction * (3 - 2 * fraction);
        hold.style.setProperty('--pmf-card-drift', `${reduced.matches ? 0 : eased * -22}px`);
        hold.style.setProperty('--pmf-card-scale', String(reduced.matches ? 1 : .99 + eased * .02));
      });
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return <div className="pmf-marketing" ref={rootRef}>
    <PmfCourses onMethod={method} onSkill={skill} onMembership={placement => join(placement)} />
    <section className="pmf-editorial-section pmf-program-faq" data-pmf-section="questions" aria-labelledby="pmf-questions-title">
      <div className="pmf-editorial-rule"><span>The Mystic Method</span><span>Purpose, Movement, Fire</span></div>
      <h2 id="pmf-questions-title">Your questions,<br />answered.</h2>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>How is the program structured?<Plus size={18} /></summary><p>Each module lasts one week. We’ll move through it together as a group, with teaching, written lessons, and live interactive sessions that help you unlock a new perspective and see a new path forward.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>When are the classes?<Plus size={18} /></summary><p>Classes begin November 9, with the final module the week of December 7. I’ll hold {PMF_PROGRAM.workshopsPerModule} live interactive sessions each week, teaching that module’s material in different ways for different learning styles, and at different times to accommodate different time zones. Attend one or multiple sessions, or watch the replays. Some sessions will be at 10:00 AM Pacific Time; the final schedule is being shaped around the group.</p><Button className="pmf-enroll-button pmf-time-button" onClick={() => { setRequestPhase('initial'); setTimeOpen(true); track('pmf_time_request_open'); }}>Request a time<ArrowUpRight size={18} /></Button></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>How many participants are there?<Plus size={18} /></summary><p>Attendance will be limited. My goal is to make sure everyone gets the full benefit of every lesson, with room for individual attention, connection, and camaraderie. A private group chat will keep us connected between sessions—with other surprises to be announced.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>Is this for me if my business is already successful?<Plus size={18} /></summary><p>Yes. This is for people with an already impressive career who are ready to write their next chapter. You’ll explore what success could look like now, find fresh paths forward, and build the emotional tools and creative confidence to walk them.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>What is The Mystic Method?<Plus size={18} /></summary><p>The Mystic Method is a 5-step process for helping you clarify your purpose, identify meaningful opportunities for growth, and take intuitive action toward your most ambitious dreams.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>How do I enroll?<Plus size={18} /></summary><p>Each course is $1,000, and you can pre-order any of them now for $500. Add courses to your cart and Mystic will email you to complete your pre-order. Or get every course, with live access, through Mystic Method membership for $1,000 per month on Substack.</p><Button className="pmf-enroll-button" onClick={() => join('faq')}>Enroll<ArrowUpRight size={19} /></Button></details>
    </section>
    <section className="pmf-editorial-section pmf-testimonials-section" data-pmf-section="testimonials" aria-labelledby="pmf-testimonials-title">
      <div className="pmf-editorial-rule"><span>The Mystic Method</span><span>In their words</span></div>
      <h2 id="pmf-testimonials-title">What others say about working with Mystic.</h2>
      <ul className="pmf-testimonials">{TESTIMONIALS.map(item => <li key={item.name}><img src={item.photo.url} alt={item.alt} width={80} height={80} loading="lazy" /><div><blockquote>{item.quote}</blockquote><p>{item.name}<span className="pmf-testimonial-role">{item.role}</span></p></div></li>)}</ul>
    </section>
    <PmfFreeSession />
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
    <PmfMethodSheet step={methodStep} onClose={() => setMethodStep(null)} />
    <PmfSkillSheet skill={skillOpen} onClose={() => setSkillOpen(null)} />
    <Dialog open={timeOpen} onOpenChange={open => { setTimeOpen(open); if (!open) track('pmf_time_request_close'); }}><DialogContent overlayClassName="pmf-modal-backdrop" className="pmf-dialog pmf-time-dialog" onOpenAutoFocus={event => event.preventDefault()}><div className="pmf-dialog-inner"><DialogTitle>{requestPhase === 'initial' ? 'What time works for you?' : requestPhase === 'email' ? 'Your requested workshop time has been sent to Mystic' : 'We’ll be in touch as soon as the final program schedule is confirmed.'}</DialogTitle><DialogDescription className={requestPhase === 'complete' ? 'sr-only' : undefined}>{requestPhase === 'initial' ? 'Request a session time in your time zone.' : requestPhase === 'email' ? 'Add your email to stay in the loop.' : 'Your session time request has been saved.'}</DialogDescription><PmfSessionRequest onPhaseChange={setRequestPhase} /></div></DialogContent></Dialog>
  </div>;
}
