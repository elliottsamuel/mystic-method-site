import { useId, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowDown, ArrowUpRight, Check, LoaderCircle, Plus, ShoppingBag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { programs } from '@/lib/membership';
import { PMF_BONUSES, PMF_BONUS_DEADLINE_LABEL, PMF_COURSE_FULL_PRICE, PMF_COURSE_PREORDER_PRICE, PMF_COURSE_THOUGHTS, PMF_PROGRAM, pmfBonusValue, pmfCartTotals, pmfWeekRange } from '@/lib/pmf-program';
import { submitPmfPreorder } from '@/lib/pmf-preorder.functions';
import { optOutIfOwner, track } from '@/lib/track';

const money = (value: number) => `$${value.toLocaleString('en-US')}`;

function BonusCard({ placement }: { placement: string }) {
  return <aside className="pmf-bonus" data-pmf-section={`bonus-${placement}`} aria-labelledby={`pmf-bonus-${placement}`}>
    <p className="pmf-bonus-flag">Limited time · Free bonuses</p>
    <h3 id={`pmf-bonus-${placement}`}>{money(pmfBonusValue())} in bonuses. Free.</h3>
    <p className="pmf-bonus-deadline">{PMF_BONUS_DEADLINE_LABEL}, and you’ll also get:</p>
    <ul>{PMF_BONUSES.map(bonus => <li key={bonus.title}><span>{bonus.title}</span><s>{money(bonus.value)}</s><strong>Free</strong></li>)}</ul>
  </aside>;
}

export default function PmfCourses({ onMethod, onSkill, onMembership }: { onMethod: (step: number) => void; onSkill: (skill: string) => void; onMembership: (placement: string) => void }) {
  const id = useId();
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
    <section className="pmf-agency" data-pmf-section="agency" aria-labelledby="pmf-agency-title">
      <p className="pmf-agency-kicker">San Francisco, California</p>
      <h2 id="pmf-agency-title">The Mystic Method is a creative agency with roots in tech, startups and advertising.</h2>
      <p className="pmf-agency-body">We create courses that help already successful people reach new heights.</p>
      <Button asChild className="pmf-enroll-button pmf-agency-cta"><a href="#pmf-courses" onClick={() => track('pmf_view_courses_tap')}>View our courses<ArrowDown size={18} /></a></Button>
    </section>
    <section id="pmf-courses" className="pmf-courses" data-pmf-section="courses" aria-labelledby="pmf-courses-title">
      <div className="pmf-courses-head"><span className="pmf-index">Courses · Live from November 9</span><h2 id="pmf-courses-title">Five courses. Pick the one that’s calling you.</h2><p>Pre-order any course for {money(PMF_COURSE_PREORDER_PRICE)}, half its {money(PMF_COURSE_FULL_PRICE)} price.</p></div>
      <ol className="pmf-course-list">{PMF_PROGRAM.weeks.map(course => {
        const inCart = cart.includes(course.step);
        return <li key={course.step} className="pmf-course-item">
          <article className="pmf-course" data-step={course.step} data-pmf-section={`course-${course.step}`} aria-labelledby={`${id}-course-${course.step}`}>
            <div className="pmf-course-top"><span className="pmf-course-num" aria-hidden="true">{course.step}</span><span className="pmf-course-dates">{pmfWeekRange(course.date, course.endDate)}</span></div>
            <p className="pmf-course-thought"><span className="pmf-course-thought-dots" aria-hidden="true"><i /><i /></span>“{PMF_COURSE_THOUGHTS[course.step]}”</p>
            <h3 id={`${id}-course-${course.step}`}>{course.title}</h3>
            <Button variant="ghost" className="pmf-method-pill" onClick={() => onMethod(course.step)}>Based on <strong>Step {course.step} of The Mystic Method</strong></Button>
            <div className="pmf-course-body">{course.energy.split(/\n\n/).map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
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
      <h2 id="pmf-cart-title">{totals.count ? `${totals.count} course${totals.count > 1 ? 's' : ''} selected` : 'Your cart is empty'}</h2>
      {totals.count ? <>
        <ul className="pmf-cart-lines">{selected.map(course => <li key={course.step}><span className="pmf-course-num" aria-hidden="true">{course.step}</span><span>{course.title}</span><span className="pmf-cart-line-price">{money(PMF_COURSE_PREORDER_PRICE)}</span><Button type="button" variant="ghost" size="icon" className="pmf-cart-remove" aria-label={`Remove ${course.title}`} onClick={() => toggle(course.step)}><X size={16} /></Button></li>)}</ul>
        <p className="pmf-cart-total"><span>Pre-order total</span><span><s>{money(totals.full)}</s> <strong>{money(totals.preorder)}</strong></span></p>
        <p className="pmf-cart-bonus">Includes {money(pmfBonusValue())} in free bonuses. {PMF_BONUS_DEADLINE_LABEL.toLowerCase().replace('enroll', 'Enroll')}.</p>
        {status === 'done' ? <p className="pmf-cart-done" role="status"><Check size={18} />Your pre-order is reserved. Mystic will email you to complete it.</p> : <form className="pmf-cart-form" onSubmit={submit} noValidate>
          <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
          <Input id={`${id}-email`} type="email" autoComplete="email" placeholder="Your email address" maxLength={255} value={email} onChange={event => setEmail(event.target.value)} aria-invalid={Boolean(error)} />
          <Button type="submit" className="pmf-enroll-button" disabled={status === 'saving'}>{status === 'saving' ? <LoaderCircle className="animate-spin" size={18} /> : <ShoppingBag size={18} />}Pre-order {money(totals.preorder)}</Button>
          {error && <p className="pmf-cart-error" role="alert">{error}</p>}
          <p className="pmf-cart-fine">No payment today. Mystic will email you to complete your pre-order.</p>
        </form>}
      </> : <p className="pmf-cart-empty">Add a course above, or get every one of them with membership.</p>}
    </section>
    <section className="pmf-member-pitch" data-pmf-section="membership" aria-labelledby="pmf-member-title">
      <span className="pmf-index">Or get everything</span>
      <h2 id="pmf-member-title">All of these courses are included in Mystic Method membership.</h2>
      <p className="pmf-member-price"><strong>{money(PMF_PROGRAM.membershipMonthlyPrice)}</strong>/month</p>
      <ul className="pmf-member-perks">
        <li>All five courses</li>
        <li>Live access: attend the live workshops of every course, starting November 9</li>
        <li>Future courses we’re building on the topics our community requests most</li>
        <li>{money(pmfBonusValue())} in free bonuses when you join before November 2, or while supplies last</li>
      </ul>
      <div className="pmf-member-schedule"><span className="pmf-index">Live workshop schedule</span><ol>{PMF_PROGRAM.weeks.map(course => <li key={course.step}><span>{pmfWeekRange(course.date, course.endDate)}</span><span>{course.title}</span></li>)}</ol></div>
      <div className="pmf-member-future"><span className="pmf-index">Coming next, as requested</span><ul>{programs.map(program => <li key={program.id}>{program.title}</li>)}</ul></div>
      <Button className="pmf-enroll-button" onClick={() => onMembership('member_pitch')}>Become a member<ArrowUpRight size={19} /></Button>
    </section>
    {totals.count > 0 && status !== 'done' && <a href="#pmf-cart" className="pmf-cart-float" onClick={() => track('pmf_cart_float_tap')}><ShoppingBag size={17} />{totals.count} · {money(totals.preorder)}<span>View cart</span></a>}
  </>;
}
