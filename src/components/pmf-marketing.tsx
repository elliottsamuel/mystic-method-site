import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ArrowRight, Plus, Check } from 'lucide-react';
import { useState } from 'react';
import energySketch from '@/assets/pmf/energy-pencil.jpg';
import { Button } from '@/components/ui/button';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import { PMF_PROGRAM, pmfWeekDate } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export default function PmfMarketing() {
  const [joinOpen, setJoinOpen] = useState(false);
  const join = () => { setJoinOpen(true); track('membership_join_open', { source: 'pmf' }); };
  return <div className="pmf-marketing">
    <section className="pmf-manifesto" aria-labelledby="pmf-mechanics-heading">
      <div className="pmf-editorial-rule"><span>The Mystic Method</span><span>A different school of thought</span></div>
      <h2 id="pmf-mechanics-heading">Most business advice focuses exclusively on <span className="pmf-mechanics-word">mechanics.</span></h2>
      <div className="pmf-energy-row">
        <span className="pmf-pencil-note" aria-hidden="true">Something is missing.</span>
        <p>But if you're reading these words, you understand that business is about <em>energy.</em></p>
      </div>
      <p className="pmf-problem">The problem is, no one's ever taught it to you that way before.</p>
      <figure className="pmf-energy-figure">
        <img src={energySketch} width={1536} height={1024} loading="lazy" alt="A pencil-drawn mechanical gear transforming into a radiant sun with an eye, surrounded by stars and diagram arcs." />
        <figcaption><span>Mechanics + a little magic</span><span>Fig. 03</span></figcaption>
      </figure>
    </section>
    <section className="pmf-until" aria-labelledby="pmf-until-heading">
      <span className="pmf-until-mark" aria-hidden="true">✳</span>
      <h2 id="pmf-until-heading">Until now.</h2>
      <span className="pmf-pencil-note" aria-hidden="true">A change of perspective.</span>
    </section>
    <section className="pmf-method-intro" aria-labelledby="pmf-method-heading">
      <div className="pmf-editorial-rule"><span>Introducing</span><span>Imagination. Intuition. Action.</span></div>
      <h2 id="pmf-method-heading">The Mystic<br />Method<span className="pmf-method-star" aria-hidden="true">✳</span></h2>
      <div className="pmf-method-body">
        <p>A design thinking methodology for finding your way toward what you want—through imagination, intuition, and purposeful action.</p>
        <p>Not just what you're building. The energy you bring to it. And a path forward that feels like you.</p>
      </div>
      <aside className="pmf-showroom">
        <span className="pmf-pencil-note">You found the secret passageway.</span>
        <p>If you haven't yet seen the front entrance to our showroom, <Link to="/">click here <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" /></Link></p>
      </aside>
    </section>
    <section className="pmf-editorial-section pmf-thinking" aria-labelledby="pmf-thinking-title">
      <div className="pmf-editorial-rule"><span>01 / A useful way of seeing</span><span>Design thinking</span></div>
      <h2 id="pmf-thinking-title">A better question<br />changes everything.</h2>
      <div className="pmf-editorial-columns"><p>Design thinking is a way of solving problems that starts with people, not assumptions. You get curious. Reframe the question. Make something. See what happens. Learn. Try again.</p><div><p>It’s not just for designers. It’s a powerful skill for anyone who wants to create something that matters—a business, a career, or a life.</p><p>Because success rarely comes from having the perfect answer on day one. It comes from noticing what matters, imagining what could be, and finding your way through uncertainty.</p></div></div>
      <p className="pmf-editorial-punch">Less “I have to know.”<br /><em>More “Let’s find out.”</em></p>
    </section>
    <section className="pmf-guide-band" aria-labelledby="pmf-guide-title"><div className="pmf-editorial-section">
      <div className="pmf-editorial-rule"><span>02 / Your guide</span><span>A little experience. A lot of curiosity.</span></div>
      <div className="pmf-guide-grid"><div><span className="pmf-pencil-note">Hello. I’m Elliott.</span><h2 id="pmf-guide-title">Creative leadership.<br />A different lens.</h2></div><div className="pmf-guide-copy"><p>I’ve taught design thinking at Stanford University and spent over 25 years in creative leadership.</p><p>The Mystic Method brings that experience into a five-step process that makes room for imagination, intuition, and action. A way to work with the mechanics without losing the person doing the work.</p><span className="pmf-guide-signature">Elliott / The Mystic</span></div></div>
    </div></section>
    <section className="pmf-editorial-section pmf-program-intro" aria-labelledby="pmf-program-title">
      <div className="pmf-editorial-rule"><span>03 / The program</span><span>5 weeks. 5 steps.</span></div>
      <h2 id="pmf-program-title">Purpose.<br /><span>Movement.</span><br /><em>Fire.</em></h2>
      <div className="pmf-editorial-columns"><p>Find what matters to you. Change the way you move. Reconnect with what makes you come alive.</p><div><p>When those things meet a real need in someone else’s life, product market fit becomes more than a business phrase. It becomes a connection between what you love bringing into the world and the people who value it.</p><p>Over five weeks, we’ll bring the energy and the mechanics together. One step of the Mystic Method each week. Not a formula for guaranteed success. A more human way to discover your fit.</p></div></div>
      <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={join}>Join through membership<ArrowUpRight size={19} /></Button><span>Included with Mystic Method membership.</span></div>
    </section>
    <section className="pmf-editorial-section pmf-curriculum" aria-labelledby="pmf-curriculum-title">
      <div className="pmf-editorial-rule"><span>04 / A new direction, week by week</span><span>Energy + mechanics</span></div>
      <h2 id="pmf-curriculum-title">Five steps.<br />Back to yourself.</h2>
      <p className="pmf-schedule-note">Proposed start: Monday, November 16, 2026. Five weekly chapters through December 14. Dates and live-call times will be confirmed before we begin.</p>
      <ol className="pmf-week-list">{PMF_PROGRAM.weeks.map(week => <li key={week.step} className="pmf-week">
        <div className="pmf-week-index"><span>0{week.step}</span><small>Week {week.step} / Step {week.step}<br /><time dateTime={week.date}>Week of {pmfWeekDate(week.date)}</time></small></div>
        <div className="pmf-week-body"><h3>{week.title}</h3><p>{week.energy}</p><details className="pmf-week-mechanics"><summary>The mechanics<Plus size={18} aria-hidden="true" /></summary><div><span className="pmf-index">Product market fit, in practice</span><ul>{week.mechanics.map(item => <li key={item}>{item}</li>)}</ul></div></details></div>
      </li>)}</ol>
      <p className="pmf-pencil-note pmf-curriculum-note">You’re not becoming someone else.<br />You’re finding your own way.</p>
    </section>
    <section className="pmf-membership-band" aria-labelledby="pmf-membership-title"><div className="pmf-editorial-section">
      <div className="pmf-editorial-rule"><span>05 / Come with us</span><span>Mystic Method membership</span></div>
      <h2 id="pmf-membership-title">A program.<br />And a place<br />to keep growing.</h2>
      <div className="pmf-editorial-columns"><div><p>Purpose, Movement, Fire is part of Mystic Method membership—not a separate course to buy.</p><p>Membership includes five programs, five weeks each. This is one of them. Join as a premium subscriber to Midlife Mystic on Substack to take part.</p></div><ul className="pmf-benefits">{['One live call each week, with live Q&A', 'Recordings when you can’t make it live', 'An in-depth written essay guide', 'Private chat with Mystic', 'Group coaching calls'].map(item => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul></div>
      <div className="pmf-founding-note"><span className="pmf-pencil-note">A little something extra.</span><p>For a limited time, founding members also receive a free 25-minute private coaching session with Mystic.</p></div>
      <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={join}>Become a member<ArrowUpRight size={19} /></Button><Link to="/membership">Explore all 5 programs<ArrowRight size={17} /></Link></div>
      <p className="pmf-membership-small">Already a premium member? You don’t need a second subscription. Access details will arrive by email when the schedule is confirmed.</p>
    </div></section>
    <section className="pmf-editorial-section pmf-program-faq" aria-label="Program questions">
      <details><summary>Do I need a business already?<Plus size={18} /></summary><p>You can bring an existing business, an emerging idea, or a question about what to create next. We’ll work with the real people and possibilities behind it.</p></details>
      <details><summary>What if I can’t join every call?<Plus size={18} /></summary><p>Recordings and the written guide are included. You can return to the material and bring your questions to the private chat.</p></details>
      <details><summary>Are the dates confirmed?<Plus size={18} /></summary><p>Not yet. We’re proposing a November 16 start, with five weekly chapters ending the week of December 14. The final schedule and call times will be shared before the program begins.</p></details>
    </section>
    <section className="pmf-final-invite"><span className="pmf-pencil-note">The fit might feel like you.</span><h2>Let’s find out.</h2><Button className="pmf-enroll-button" onClick={join}>Join the Mystic Method<ArrowUpRight size={19} /></Button><p>Five weeks. A different way forward.</p></section>
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
  </div>;
}