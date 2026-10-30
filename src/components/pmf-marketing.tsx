import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import { PMF_PROGRAM } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export default function PmfMarketing() {
  const [joinOpen, setJoinOpen] = useState(false);
  const join = () => { setJoinOpen(true); track('membership_join_open', { source: 'pmf' }); };
  return <div className="pmf-marketing">
    <section className="pmf-editorial-section pmf-simple-program" aria-labelledby="pmf-program-title">
      <span className="pmf-index">The program / Five weeks</span>
      <h2 id="pmf-program-title">Purpose,<br /><span>motion,</span> <em>fire.</em></h2>
      <p className="pmf-simple-lead">A five-week program exploring the elements that help you naturally find product-market fit in your business. Based on <Link to="/">The Mystic Method</Link>.</p>
      <p className="pmf-simple-copy">Connect with not just any audience, but the people who most value your most valuable work. And step into the next level of your success.</p>
      <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={join}>I’m in.<ArrowUpRight size={19} /></Button><span>Included with Mystic Method membership.</span></div>
    </section>
    <section className="pmf-editorial-section pmf-simple-curriculum" aria-labelledby="pmf-fit-title">
      <div className="pmf-editorial-rule"><span>The five Mystic Method steps</span><span>Your next chapter</span></div>
      <h2 id="pmf-fit-title">Five weeks.<br />A new way forward.</h2>
      <ol className="pmf-inviting-weeks">{PMF_PROGRAM.weeks.map(week => <li key={week.step}>
        <span className="pmf-index">Week {week.step} / Step {week.step}</span>
        <h3>{[
          'Discover the purpose people can feel.',
          'See what’s keeping your work from connecting.',
          'Find the fire that makes you magnetic.',
          'Try the approach you haven’t imagined yet.',
          'Be yourself. Find your people.'
        ][week.step - 1]}</h3>
        <p>{[
          'Turn what matters to you into a clear promise for someone else. Find the need your next chapter is here to meet.',
          'Spot the assumptions and habits that keep you busy—but not closer to your audience. Discover where a different move could open a door.',
          'Reconnect with what lights you up. Translate that energy into a distinctive offer and a message that makes the right people lean in.',
          'Use design thinking to turn intuition into a small experiment. Put a fresh idea in front of real people and learn what resonates.',
          'Recognize the people who value what only you can bring. Refine your direction around those connections—and build success that feels like you.'
        ][week.step - 1]}</p>
        <details className="pmf-week-mechanics"><summary>The business practice<Plus size={17} /></summary><div><ul>{week.mechanics.map(item => <li key={item}>{item}</li>)}</ul></div></details>
      </li>)}</ol>
      <div className="pmf-inline-join"><Button className="pmf-enroll-button" onClick={join}>Join the program<ArrowUpRight size={19} /></Button><span>Five steps. One membership.</span></div>
    </section>
    <section className="pmf-editorial-section pmf-program-faq" aria-labelledby="pmf-questions-title">
      <div className="pmf-editorial-rule"><span>A few more things</span><span>If you’re curious</span></div>
      <h2 id="pmf-questions-title">Your questions,<br />answered.</h2>
      <details><summary>What will I come away with?<Plus size={18} /></summary><p>A five-step process you can return to whenever you want to achieve a goal with greater ease. You’ll practice it on your own business during the program—then carry it into your next project, decision, or creative challenge.</p><p>Product-market fit is the focus here. The method is something you can keep using.</p></details>
      <details><summary>Is this for me if I lead creative work?<Plus size={18} /></summary><p>Especially. If you lead people, projects, or a business, you know that a good plan alone doesn’t bring out the best work. Purpose, movement, and energy matter too.</p><p>Whether you’re guiding a team or shaping your own next chapter, you’ll explore how to create the conditions for meaningful work—and connect it with the people who value it.</p></details>
      <details><summary>What is the Mystic Method based on?<Plus size={18} /></summary><p>Over 25 years of helping creative people do their best work. The Mystic helped build an IoT company, led creative teams across continents, ran creative teams at some of the biggest companies in the world, and taught design thinking at Stanford University.</p><p>Across those different settings, he developed a simple five-step method for achieving goals with greater ease—bringing together practical creative leadership, design thinking, and an understanding of the energy people bring to their work.</p></details>
      <details><summary>How do the daily lessons work?<Plus size={18} /></summary><p>Each week focuses on one step of the five-step Mystic Method. The Mystic presents that week’s lesson every day at {PMF_PROGRAM.calls.hour}:{String(PMF_PROGRAM.calls.minute).padStart(2, '0')} a.m., so you can choose the day that works for you—or attend more than once.</p><p>The following week brings a different lesson and the next step. Five weeks. Five lessons. One process you can use again.</p></details>
      <details><summary>When does it start?<Plus size={18} /></summary><p>Proposed start: <time dateTime={PMF_PROGRAM.weeks[0].date}>November 16</time>, with the fifth and final lesson in the week of December 14.</p></details>
      <details><summary>How do I enroll?<Plus size={18} /></summary><p>The program is included with Mystic Method membership. Become a premium Midlife Mystic subscriber on Substack, then receive your access details by email. Already a premium member? You’re included.</p><Button className="pmf-enroll-button" onClick={join}>Enroll through membership<ArrowUpRight size={19} /></Button></details>
    </section>
    <section className="pmf-membership-band" aria-labelledby="pmf-membership-title"><div className="pmf-editorial-section pmf-compact-join">
      <h2 id="pmf-membership-title">Your work.<br />Your people.<br />Your next level.</h2>
      <p>Purpose, Motion, Fire. Included with Mystic Method membership.</p>
      <Button className="pmf-enroll-button" onClick={join}>Join the program<ArrowUpRight size={19} /></Button>
      <p className="pmf-membership-small">Already a premium member? You’re included.</p>
    </div></section>
    <section className="pmf-editorial-section pmf-compact-join" aria-labelledby="pmf-elite-title">
      <div className="pmf-editorial-rule"><span>Elite tier</span><span>Only {PMF_PROGRAM.elite.places} places</span></div>
      <h2 id="pmf-elite-title">One on one.<br />One clear outcome.</h2>
      <p>Alongside the five-week group program, work one-on-one with Mystic toward a specific outcome we define together for your business or creative venture.</p>
      <p>I’ll be having conversations with people joining the call about what I could offer their business. If you’re curious, let’s have a no-obligation conversation.</p>
      <Button asChild className="pmf-enroll-button"><a href={PMF_PROGRAM.elite.conversationUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('elite_conversation', { source: 'pmf' })}>Interview me<ArrowUpRight size={19} /></a></Button>
      <p className="pmf-membership-small">Only {PMF_PROGRAM.elite.places} one-on-one places.</p>
    </section>
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
  </div>;
}
