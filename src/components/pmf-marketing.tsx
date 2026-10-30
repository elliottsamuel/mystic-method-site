import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import PmfSessionRequest from '@/components/pmf-session-request';
import { PMF_PROGRAM, pmfWeekRange } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export default function PmfMarketing() {
  const [joinOpen, setJoinOpen] = useState(false);
  const join = () => { setJoinOpen(true); track('membership_join_open', { source: 'pmf' }); };
  return <div className="pmf-marketing">
    <section className="pmf-editorial-section pmf-simple-program" aria-labelledby="pmf-program-title">
      <h2 id="pmf-program-title">Purpose,<br /><span>motion,</span> <em>fire.</em></h2>
      <p className="pmf-simple-lead">Explores the elements that help you naturally find product-market fit in your business. <span className="pmf-based-on">Based on <Link to="/">The Mystic Method</Link>.</span></p>
      <p className="pmf-simple-copy">Connect with not just any audience, but the people who most value your deepest gifts. And step into the next level of your success.</p>
      <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={join}>I’m in.<ArrowUpRight size={19} /></Button></div>
    </section>
    <section className="pmf-editorial-section pmf-simple-curriculum" aria-labelledby="pmf-fit-title">
      <div className="pmf-editorial-rule"><span>The 5-step Mystic Method</span><span>Your next level</span></div>
      <h2 id="pmf-fit-title">5 modules.</h2>
      <p className="pmf-simple-lead">At the intersection of business fundamentals and energy.</p>
      <ol className="pmf-inviting-weeks">{PMF_PROGRAM.weeks.map(week => <li key={week.step}>
        <div className="pmf-week-head"><span className="pmf-module-num" aria-hidden="true">{week.step}</span><span className="pmf-module-dates">Live {pmfWeekRange(week.date, week.endDate)}</span><span className="pmf-week-price">${week.price}</span></div>
        <h3>{week.title}</h3>
        <p>{week.energy}</p>
        {week.skills && week.skills.length > 0 && <div className="pmf-business-skills"><span className="pmf-index">Business skills</span><p className="pmf-skill-pills">{week.skills.map(skill => (
          <span key={skill} className="pmf-skill-pill">{skill}</span>
        ))}</p></div>}
      </li>)}</ol>
      <p className="pmf-replay-note">$2,000 when you purchase the whole program, over two monthly payments.</p>
      <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={join}>Join the program<ArrowUpRight size={19} /></Button><span>$2,500 taken separately. Included with membership.</span></div>
    </section>
    <section className="pmf-editorial-section pmf-program-faq" aria-labelledby="pmf-questions-title">
      <div className="pmf-editorial-rule"><span>A few more things</span><span>If you’re curious</span></div>
      <h2 id="pmf-questions-title">Your questions,<br />answered.</h2>
      <details><summary>What will I come away with?<Plus size={18} /></summary><p>A 5-step process for the next level of your business: clarify who you serve, develop your offer, and make decisions that strengthen your impact. Apply it during the program, then bring it to your next venture, leadership decision, or creative challenge.</p></details>
      <details><summary>Is this for me if my business is already successful?<Plus size={18} /></summary><p>Yes. This is for experienced business owners and creative leaders deciding what comes next—not a course in getting started. Refine the work you most want to do and connect it with the people who value it most.</p></details>
      <details><summary>What is the Mystic Method based on?<Plus size={18} /></summary><p>Over 25 years of helping creative people do their best work. Mystic helped build an IoT company, led creative teams across continents, ran creative teams at some of the biggest companies in the world, and taught design thinking at Stanford University.</p><p>That experience became a 5-step method for achieving goals with greater ease—combining creative leadership, design thinking, and the energy people bring to their work.</p></details>
      <details><summary>When are the classes?<Plus size={18} /></summary><p>Each week focuses on one core lesson, repeated every day of that week. Join every day if you want to keep going deeper, join at a time that works for you, or watch the replay. Classes begin <time dateTime={PMF_PROGRAM.weeks[0].date}>November 9</time>, with the fifth and final module the week of December 7.</p></details>
      <details><summary>What time are the live classes?<Plus size={18} /></summary><p>Mystic will offer each lesson all five days of the week, at different times to accommodate people in different time zones.</p><PmfSessionRequest /></details>
      <details><summary>How do I enroll?<Plus size={18} /></summary><p>Each module is $500 on its own. Mystic Method membership includes all five modules, live access to every call, and all of your existing member perks. Become a premium Midlife Mystic subscriber on Substack to enroll. Already a premium member? You’re included.</p><Button className="pmf-enroll-button" onClick={join}>Enroll through membership<ArrowUpRight size={19} /></Button></details>
    </section>
    <section className="pmf-membership-band" aria-labelledby="pmf-membership-title"><div className="pmf-editorial-section pmf-compact-join">
      <h2 id="pmf-membership-title">Purpose, Motion, Fire is included with Mystic Method membership.</h2>
      <Button className="pmf-enroll-button" onClick={join}>Join the program<ArrowUpRight size={19} /></Button>
    </div></section>
    <section className="pmf-editorial-section pmf-compact-join" aria-labelledby="pmf-elite-title">
      <div className="pmf-editorial-rule"><span>Elite tier</span></div>
      <h2 id="pmf-elite-title">Work one-on-one<br />with Mystic.</h2>
      <p>Mystic will take on {PMF_PROGRAM.elite.places === 5 ? 'five' : PMF_PROGRAM.elite.places} clients to work one-on-one during the five weeks of the program, helping you achieve a specific business outcome with measurable impact.</p>
      <Button asChild className="pmf-enroll-button"><a href={PMF_PROGRAM.elite.conversationUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('elite_conversation', { source: 'pmf' })}>Explore<ArrowUpRight size={19} /></a></Button>
    </section>
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
  </div>;
}
