import { ArrowUpRight, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import { PmfMethodSheet, PmfSkillSheet } from '@/components/pmf-method-sheet';
import { PmfMembershipDialog, PmfModuleSelector, type PmfMembershipView } from '@/components/pmf-enrollment-dialogs';
import PmfSessionRequest from '@/components/pmf-session-request';
import { PMF_PROGRAM, pmfWeekRange } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export default function PmfMarketing() {
  const [joinOpen, setJoinOpen] = useState(false);
  const [membershipView, setMembershipView] = useState<PmfMembershipView | null>(null);
  const [modulesOpen, setModulesOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [methodStep, setMethodStep] = useState<number | null>(null);
  const [skillOpen, setSkillOpen] = useState<string | null>(null);
  const method = (step: number) => { setMethodStep(step); track('pmf_method_open', { step }); };
  const skill = (name: string) => { setSkillOpen(name); track('pmf_skill_open', { skill: name }); };
  const introRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const join = (placement: string) => { setJoinOpen(true); track('membership_join_open', { source: 'pmf', placement }); };
  const membership = (view: PmfMembershipView, placement: string) => { setMembershipView(view); track('pmf_membership_open', { view, placement }); };
  useEffect(() => {
    track('pmf_page_view', {}, true);
    const intro = introRef.current;
    const root = rootRef.current;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.target === intro) intro?.classList.toggle('pmf-intro-visible', entry.isIntersecting);
      if (entry.target.classList.contains('pmf-module-card')) entry.target.classList.toggle('pmf-card-visible', entry.isIntersecting);
      if (entry.isIntersecting) track('pmf_section_view', { section: entry.target.getAttribute('data-pmf-section') || 'intro' }, true);
    }), { threshold: .15 });
    root?.querySelectorAll('[data-pmf-section]').forEach(section => observer.observe(section));
    const cardObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle('pmf-card-visible', entry.isIntersecting);
    }), { threshold: .35 });
    root?.querySelectorAll('.pmf-module-card').forEach(card => cardObserver.observe(card));
    let frame = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sample = () => {
      if (intro) {
        const distance = Math.max(1, intro.offsetHeight - window.innerHeight);
        const fraction = Math.min(1, Math.max(0, -intro.getBoundingClientRect().top / distance));
        intro.style.setProperty('--pmf-intro-drift', `${reduced.matches ? 0 : fraction * -18}px`);
      }
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => { observer.disconnect(); cardObserver.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return <div className="pmf-marketing" ref={rootRef}>
    <div className="pmf-program-hold" ref={introRef} data-pmf-section="intro">
      <section className="pmf-editorial-section pmf-simple-program" aria-labelledby="pmf-program-title">
        <h2 id="pmf-program-title"><span className="pmf-title-purpose">Purpose,</span><br /><span className="pmf-title-motion">motion,</span> <em className="pmf-title-fire">fire.</em></h2>
        <p className="pmf-simple-lead">Discover the elements that help you naturally find product-market fit with your soul tribe.</p>
        <Button variant="ghost" className="pmf-method-pill pmf-method-intro-badge" onClick={() => method(0)}>Based on The Mystic Method.</Button>
        <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={() => join('intro')}>I’m in.<ArrowUpRight size={19} /></Button></div>
      </section>
    </div>
    <section className="pmf-editorial-section pmf-simple-curriculum" data-pmf-section="modules" aria-labelledby="pmf-fit-title">
      <div className="pmf-editorial-rule"><span>The Mystic Method</span><span>Purpose, Motion, Fire</span></div>
      <h2 id="pmf-fit-title" className="pmf-modules-title"><span className="pmf-title-purpose">Purpose,</span> <span className="pmf-title-motion">motion,</span> <em className="pmf-title-fire">fire.</em></h2>
      <p className="pmf-simple-lead">This is for those of you who know the best business strategy evolves naturally out of energetic alignment.</p>
      <ol className="pmf-module-stage">{PMF_PROGRAM.weeks.map(module => <li key={module.step} className="pmf-module-card" data-step={module.step} data-pmf-section={`module-${module.step}`}>
        <div className="pmf-week-head"><span className="pmf-module-num" aria-hidden="true">{module.step}</span><span className="pmf-module-dates">{pmfWeekRange(module.date, module.endDate)}</span><span className="pmf-week-price">${module.price}</span></div>
        <h3>{module.title}</h3>
        <Button variant="ghost" className="pmf-method-pill" onClick={() => method(module.step)}>Based on <strong>Step {module.step} of The Mystic Method</strong></Button>
        <p className="pmf-module-energy">{module.energy}</p>
        <div className="pmf-business-skills"><span className="pmf-index">Business skills</span><p className="pmf-skill-pills">{module.skills.map(name => <button key={name} type="button" className="pmf-skill-pill" onClick={() => skill(name)}>{name}</button>)}</p></div>
      </li>)}</ol>
      <div className="pmf-inline-join"><Button variant="outline" className="pmf-enroll-button pmf-select-button" onClick={() => { setModulesOpen(true); track('pmf_select_modules_tap', { placement: 'curriculum' }); }}>Select Modules<ArrowUpRight size={19} /></Button><Button className="pmf-enroll-button" onClick={() => membership('whole', 'curriculum')}>Get the whole program<ArrowUpRight size={19} /></Button></div>
    </section>
    <section className="pmf-editorial-section pmf-program-faq" data-pmf-section="questions" aria-labelledby="pmf-questions-title">
      <div className="pmf-editorial-rule"><span>The Mystic Method</span><span>Purpose, Movement, Fire</span></div>
      <h2 id="pmf-questions-title">Your questions,<br />answered.</h2>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>How is the program structured?<Plus size={18} /></summary><p>Each module includes a teaching section, written lessons, and {PMF_PROGRAM.workshopsPerModule} live workshops where Mystic helps you develop ideas for the aspects of your business connected to that week’s module. Attend the one or ones that work for you.</p><p>Attendance will be limited. Mystic will foster connection and camaraderie among the group, including through a private chat for members—and other surprises to be announced.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>Is this for me if my business is already successful?<Plus size={18} /></summary><p>Yes. This is for experienced business owners and creative leaders deciding what comes next—not a course in getting started. Refine the work you most want to do and connect it with the people who value it most.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>What is The Mystic Method?<Plus size={18} /></summary><p>The Mystic Method is a 5-step process for helping you clarify your purpose, identify meaningful opportunities for growth, and take intuitive action toward your most ambitious dreams.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>What is The Mystic Method based on?<Plus size={18} /></summary><p>The core skills behind uniquely successful businesses, identified over a 25-year design career working with companies of different types and sizes across a variety of industries. Mystic helped build an IoT company, led creative teams across continents and at some of the biggest companies in the world, and taught design thinking at Stanford University.</p></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>When are the classes?<Plus size={18} /></summary><p>Each week focuses on one core lesson, repeated in five live workshops at different times. Join every day to go deeper, attend the one or ones that work for you, or watch the replay. Some sessions will be at 10:00 AM Pacific Time; other times are being explored. Classes begin November 9, with the final module the week of December 7.</p><Button className="pmf-enroll-button pmf-time-button" onClick={() => { setTimeOpen(true); track('pmf_time_request_open'); }}>Request a time<ArrowUpRight size={18} /></Button></details>
      <details onToggle={event => track('pmf_faq_toggle', { question: event.currentTarget.querySelector('summary')?.textContent || '', open: event.currentTarget.open })}><summary>How do I enroll?<Plus size={18} /></summary><p>Enrollment takes place on Substack. Mystic membership is $1,000 per month and includes all five modules.</p><Button className="pmf-enroll-button" onClick={() => join('faq')}>Enroll now<ArrowUpRight size={19} /></Button></details>
    </section>
    <section className="pmf-membership-band" data-pmf-section="membership" aria-labelledby="pmf-membership-title"><div className="pmf-editorial-section pmf-compact-join">
      <h2 id="pmf-membership-title">Purpose, Motion, Fire</h2><p className="pmf-membership-subhead">is included with Mystic Method membership.</p>
      <Button className="pmf-enroll-button" onClick={() => membership('details', 'membership_band')}>Learn about membership<ArrowUpRight size={19} /></Button>
    </div></section>
    <section className="pmf-editorial-section pmf-compact-join" data-pmf-section="elite" aria-labelledby="pmf-elite-title">
      <div className="pmf-editorial-rule"><span>Elite mastermind</span></div>
      <h2 id="pmf-elite-title">Ready to have your biggest impact?</h2>
      <p>The elite mastermind has only five members. For those doing their life’s most meaningful work, ready to move confidently towards your biggest dreams without letting anything hold you back.</p>
      <Button asChild className="pmf-enroll-button"><a href={PMF_PROGRAM.elite.conversationUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('elite_conversation', { source: 'pmf' })}>Let’s have a conversation<ArrowUpRight size={19} /></a></Button>
    </section>
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
    <PmfMembershipDialog view={membershipView} onClose={() => setMembershipView(null)} />
    <PmfMethodSheet step={methodStep} onClose={() => setMethodStep(null)} />
    <PmfSkillSheet skill={skillOpen} onClose={() => setSkillOpen(null)} />
    <PmfModuleSelector open={modulesOpen} onOpenChange={setModulesOpen} onMembership={() => { setModulesOpen(false); membership('whole', 'module_selector'); }} />
    <Dialog open={timeOpen} onOpenChange={open => { setTimeOpen(open); if (!open) track('pmf_time_request_close'); }}><DialogContent className="pmf-dialog pmf-time-dialog" onOpenAutoFocus={event => event.preventDefault()}><div className="pmf-dialog-inner"><DialogTitle>What time works for you?</DialogTitle><DialogDescription>Request a session time in your time zone.</DialogDescription><PmfSessionRequest /></div></DialogContent></Dialog>
  </div>;
}
