import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowDown, ArrowUpRight, Check, Info, LoaderCircle, Plus, ShoppingBag, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import wizardCar from '@/assets/pmf/craft/wizard-car-real.png';
import carWheel from '@/assets/pmf/craft/car-wheel.png';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PMF_BONUSES, PMF_BONUS_DEADLINE_LABEL, PMF_COURSE_FULL_PRICE, PMF_COURSE_PREORDER_PRICE, PMF_FUTURE_COURSES, PMF_PROGRAM, pmfBonusValue, pmfCartTotals, pmfWeekRange } from '@/lib/pmf-program';
import { submitPmfPreorder } from '@/lib/pmf-preorder.functions';
import { optOutIfOwner, track } from '@/lib/track';
import { pmfEditorialOpacity } from '@/lib/pmf-definition-timeline';

const money = (value: number) => `$${value.toLocaleString('en-US')}`;
/** End of November 2, Pacific time — the same moment for every visitor. */
const BONUS_DEADLINE = Date.UTC(2026, 10, 3, 8, 0, 0);

function useEditorialFade() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hold = ref.current;
    const stage = hold?.firstElementChild;
    if (!hold || !(stage instanceof HTMLElement)) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const sample = () => {
      const opacity = pmfEditorialOpacity(-hold.getBoundingClientRect().top, hold.offsetHeight - stage.offsetHeight);
      hold.style.setProperty('--pmf-editorial-opacity', String(reduced.matches ? 1 : opacity));
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => cancelAnimationFrame(frame);
  }, []);
  return ref;
}

function BonusCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = now === null ? 0 : BONUS_DEADLINE - now;
  if (left <= 0) return <p className="pmf-bonus-countdown">Ends Nov 2 · while supplies last</p>;
  const hours = Math.floor(left / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);
  return <p className="pmf-bonus-countdown">Ends in {hours}h {String(minutes).padStart(2, '0')}m {String(seconds).padStart(2, '0')}s</p>;
}

/** Lesson copy: `**bold**` marks emphasis, a `>>` prefix marks a callout paragraph. */
function LessonBody({ text }: { text: string }) {
  return <div className="pmf-course-body">{text.split(/\n\n/).map(paragraph => {
    const callout = paragraph.startsWith('>>');
    const parts = (callout ? paragraph.slice(2) : paragraph).split('**');
    return <p key={paragraph} className={callout ? 'pmf-course-callout' : undefined}>{parts.map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : part)}</p>;
  })}</div>;
}

function BonusCard({ placement }: { placement: string }) {
  const [info, setInfo] = useState<(typeof PMF_BONUSES)[number] | null>(null);
  return <aside className="pmf-bonus" data-pmf-section={`bonus-${placement}`} aria-labelledby={`pmf-bonus-${placement}`}>
    <p className="pmf-bonus-flag">Limited time · Free bonuses</p>
    <h3 id={`pmf-bonus-${placement}`}>{money(pmfBonusValue())} in bonuses for the next few enrollees.</h3>
    <BonusCountdown />
    <p className="pmf-bonus-deadline">{PMF_BONUS_DEADLINE_LABEL}.</p>
    <ul>{PMF_BONUSES.map(bonus => <li key={bonus.title}><span>{bonus.title}{'info' in bonus && <Button type="button" variant="ghost" size="icon" className="pmf-bonus-info" aria-label={`About: ${bonus.title}`} onClick={() => { setInfo(bonus); track('pmf_bonus_info', { bonus: bonus.title }); }}><Info size={16} /></Button>}</span><s>{money(bonus.value)}</s><strong>Free</strong></li>)}</ul>
    <Dialog open={Boolean(info)} onOpenChange={open => { if (!open) setInfo(null); }}><DialogContent overlayClassName="pmf-modal-backdrop" className="pmf-dialog pmf-bonus-dialog" onOpenAutoFocus={event => event.preventDefault()}>
      <DialogTitle>{info?.title}</DialogTitle>
      <DialogDescription>{info && 'info' in info ? info.info : ''}</DialogDescription>
    </DialogContent></Dialog>
  </aside>;
}

/** Felt wizard in a sports car that drives right to left as the lessons heading scrolls past. */
function WizardDrive() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const sample = () => {
      const box = el.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (window.innerHeight - box.top) / (window.innerHeight + box.height)));
      el.style.setProperty('--pmf-drive', t.toFixed(4));
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div ref={ref} className="pmf-wizard-drive" aria-hidden="true">
    <div className="pmf-wizard-road" />
    <div className="pmf-wizard-car">
      <img src={wizardCar} alt="" width={1536} height={640} />
      <img className="pmf-wizard-wheel pmf-wizard-wheel-front" src={carWheel} alt="" width={248} height={248} />
      <img className="pmf-wizard-wheel pmf-wizard-wheel-back" src={carWheel} alt="" width={248} height={248} />
    </div>
  </div>;
}

export default function PmfCourses({ onMethod, onSkill, onMembership }: { onMethod: (step: number) => void; onSkill: (skill: string) => void; onMembership: (placement: string) => void }) {
  const id = useId();
  const agencyRef = useEditorialFade();
  const offeringsRef = useEditorialFade();
  const [cart, setCart] = useState<number[]>([]);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'done'>('idle');
  const [error, setError] = useState('');
  const preorder = useServerFn(submitPmfPreorder);
  const totals = pmfCartTotals(cart);
  const toggle = (step: number) => {
    setStatus(current => current === 'done' ? 'idle' : current);
    setCart(current => {
      const added = !current.includes(step);
      track(added ? 'pmf_cart_add' : 'pmf_cart_remove', { step });
      return added ? [...current, step] : current.filter(item => item !== step);
    });
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'saving' || !cart.length) return;
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) { setError('Please enter a valid email address.'); return; }
    setStatus('saving'); setError(''); optOutIfOwner(address);
    try {
      const result = await preorder({ data: { email: address, courses: cart } });
      if (!result.saved) throw new Error('not saved');
      track('pmf_preorder_saved', { count: totals.count, total: totals.preorder });
      setStatus('done');
    } catch { setError('We couldn’t save your pre-order. Please try again.'); setStatus('idle'); }
  };
  const selected = PMF_PROGRAM.weeks.filter(week => cart.includes(week.step));
  return <>
    <section ref={agencyRef} className="pmf-agency" data-pmf-section="agency" aria-labelledby="pmf-agency-title">
      <div className="pmf-agency-inner">
        <p className="pmf-agency-kicker">San Francisco, California</p>
        <h2 id="pmf-agency-title"><span className="pmf-editorial-fade">The Mystic Method is for those driven to have a positive impact </span><span className="pmf-agency-color">without the grind of traditional business building.</span></h2>
        <p className="pmf-agency-body">Our goal is to teach you how to do the best work you’ve ever done.</p>
        <Button asChild className="pmf-enroll-button pmf-agency-cta"><a href="#pmf-courses" onClick={() => track('pmf_view_courses_tap')}>Explore offerings<ArrowDown size={18} /></a></Button>
      </div>
    </section>
    <section id="pmf-courses" className="pmf-courses" data-pmf-section="courses" aria-labelledby="pmf-courses-title">
      <div ref={offeringsRef} className="pmf-offerings-hold"><div className="pmf-offerings-stage">
        <div className="pmf-courses-head"><span className="pmf-index pmf-editorial-fade">Lessons · Based on The Mystic Method</span><h2 id="pmf-courses-title"><span className="pmf-editorial-fade">Our lessons blend business &amp; design best practices </span><span>with mystical teachings.</span></h2></div>
        <WizardDrive />
      </div></div>
      <ol className="pmf-course-list">{PMF_PROGRAM.weeks.map(course => {
        const inCart = cart.includes(course.step);
        return <li key={course.step} className="pmf-course-item">
          <article className="pmf-course" data-step={course.step} data-pmf-section={`course-${course.step}`} aria-labelledby={`${id}-course-${course.step}`}>
            <div className="pmf-course-top"><span className="pmf-course-lesson">Lesson <span className="pmf-course-num">{course.step}</span></span><span className="pmf-course-dates">{pmfWeekRange(course.date, course.endDate)}</span></div>
            <h3 id={`${id}-course-${course.step}`}>{course.title}</h3>
            <Button variant="ghost" className="pmf-method-pill" onClick={() => onMethod(course.step)}>Based on <strong>Step {course.step} of The Mystic Method</strong></Button>
            <LessonBody text={course.energy} />
            <p className="pmf-skill-pills">{course.skills.map(name => <Button variant="ghost" key={name} className="pmf-skill-pill" onClick={() => onSkill(name)}>{name}</Button>)}</p>
            <div className="pmf-course-buy">
              <p className="pmf-course-price"><s aria-label={`Regular price ${money(PMF_COURSE_FULL_PRICE)}`}>{money(PMF_COURSE_FULL_PRICE)}</s><span><strong>{money(PMF_COURSE_PREORDER_PRICE)}</strong> pre-order</span></p>
              <Button type="button" variant={inCart ? 'outline' : 'default'} className="pmf-enroll-button pmf-cart-button" aria-pressed={inCart} onClick={() => toggle(course.step)}>{inCart ? <><Check size={18} />In your cart</> : <><Plus size={18} />Add to cart</>}</Button>
            </div>
          </article>
          {course.step === 2 && <BonusCard placement="courses" />}
        </li>;
      })}</ol>
    </section>
    <section id="pmf-cart" className="pmf-cart" data-pmf-section="cart" aria-labelledby="pmf-cart-title">
      <span className="pmf-index">Your cart</span>
      <h2 id="pmf-cart-title">{totals.count ? `${totals.count} lesson${totals.count > 1 ? 's' : ''} selected` : 'Your cart is empty'}</h2>
      {totals.count ? <>
        <ul className="pmf-cart-lines">{selected.map(course => <li key={course.step}><span className="pmf-course-num" aria-hidden="true">{course.step}</span><span>{course.title}</span><span className="pmf-cart-line-price">{money(PMF_COURSE_PREORDER_PRICE)}</span><Button type="button" variant="ghost" size="icon" className="pmf-cart-remove" aria-label={`Remove ${course.title}`} onClick={() => toggle(course.step)}><X size={16} /></Button></li>)}</ul>
        <p className="pmf-cart-total"><span>Pre-order total</span><span><s>{money(totals.full)}</s> <strong>{money(totals.preorder)}</strong></span></p>
        <p className="pmf-cart-bonus">Includes {money(pmfBonusValue())} in free bonuses. {PMF_BONUS_DEADLINE_LABEL}.</p>
        {status === 'done' ? <p className="pmf-cart-done" role="status"><Check size={18} />Your pre-order is reserved. Mystic will email you to complete it.</p> : <form className="pmf-cart-form" onSubmit={submit} noValidate>
          <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
          <Input id={`${id}-email`} type="email" autoComplete="email" placeholder="Your email address" maxLength={255} value={email} onChange={event => setEmail(event.target.value)} aria-invalid={Boolean(error)} />
          <Button type="submit" className="pmf-enroll-button" disabled={status === 'saving'}>{status === 'saving' ? <LoaderCircle className="animate-spin" size={18} /> : <ShoppingBag size={18} />}Pre-order {money(totals.preorder)}</Button>
          {error && <p className="pmf-cart-error" role="alert">{error}</p>}
          <p className="pmf-cart-fine">No payment today. Mystic will email you to complete your pre-order.</p>
        </form>}
      </> : <p className="pmf-cart-empty">Add a lesson above, or get them all with membership.</p>}
    </section>
    <section className="pmf-member-pitch" data-pmf-section="membership" aria-labelledby="pmf-member-title">
      <span className="pmf-index">Or become a member</span>
      <h2 id="pmf-member-title">All lessons are included with membership.</h2>
      <p className="pmf-member-subhead">And you can attend live.</p>
      <p className="pmf-member-price"><strong>{money(PMF_PROGRAM.membershipMonthlyPrice)}</strong>/month</p>
      <ul className="pmf-member-perks">
        <li><strong>All 5 lessons</strong>—you’ll join the live sessions for every lesson before they’re compiled into the final course material, and you’ll have access to that material when it’s ready</li>
        <li><strong>Be in the room as they’re made</strong>—ask questions and have your own challenges workshopped live</li>
        <li><strong>Future lessons</strong> we’re building on the topics our community requests most</li>
        <li><strong>{money(pmfBonusValue())} in free bonuses</strong> for the next few enrollees. {PMF_BONUS_DEADLINE_LABEL}</li>
        <li><strong>Live workshops with Mystic every week</strong>, where we work through your ideas, business challenges, goals or life, together</li>
      </ul>
      <div className="pmf-member-schedule"><span className="pmf-index">Live workshop schedule</span><ol>{PMF_PROGRAM.weeks.map(course => <li key={course.step}><span>{pmfWeekRange(course.date, course.endDate)}</span><span>{course.title}</span></li>)}</ol></div>
      <div className="pmf-member-future"><span className="pmf-index">Coming next, as requested</span><ul>{PMF_FUTURE_COURSES.map(title => <li key={title}>{title}</li>)}</ul></div>
      <Button className="pmf-enroll-button" onClick={() => onMembership('member_pitch')}>Become a member<ArrowUpRight size={19} /></Button>
    </section>
    {totals.count > 0 && status !== 'done' && <a href="#pmf-cart" className="pmf-cart-float" onClick={() => track('pmf_cart_float_tap')}><ShoppingBag size={17} />{totals.count} · {money(totals.preorder)}<span>View cart</span></a>}
  </>;
}
