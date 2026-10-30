import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import energySketch from '@/assets/pmf/energy-pencil.jpg';
import { Button } from '@/components/ui/button';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import { PMF_PROGRAM } from '@/lib/pmf-program';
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
      <div className="pmf-editorial-rule"><span>Introducing</span><span>Imagination. Optimism. Passion.</span></div>
      <h2 id="pmf-method-heading">The Mystic<br />Method<span className="pmf-method-star" aria-hidden="true">✳</span></h2>
      <div className="pmf-method-body">
        <p>A new approach to life and business.</p>
      </div>
    </section>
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
      <details><summary>When does it start?<Plus size={18} /></summary><p>Proposed start: <time dateTime={PMF_PROGRAM.weeks[0].date}>November 16</time>, with five weekly steps through December 14. Live calls every day at {PMF_PROGRAM.calls.hour}:{String(PMF_PROGRAM.calls.minute).padStart(2, '0')} a.m. The same material repeats each week—join any day, or come back for more.</p></details>
      <details><summary>Is this for me?<Plus size={18} /></summary><p>You’ve built a successful career. Now you want to bring your experience to work that feels more like you. This is a place to clarify that next chapter—and find the people it matters to.</p></details>
      <details><summary>How is this different?<Plus size={18} /></summary><p>We pair the imagination, intuition, and energy of mysticism with design thinking: listening to real people, trying new ideas, and learning what connects. Your own business is the work.</p></details>
      <details><summary>Who’s teaching?<Plus size={18} /></summary><p>Elliott, The Mystic. He taught design thinking at Stanford University and brings over 25 years of creative leadership.</p></details>
      <details><summary>How do I enroll?<Plus size={18} /></summary><p>The program is included with Mystic Method membership. Become a premium Midlife Mystic subscriber on Substack, then receive your access details by email. Already a premium member? You’re included.</p><Button className="pmf-enroll-button" onClick={join}>Enroll through membership<ArrowUpRight size={19} /></Button></details>
    </section>
    <section className="pmf-membership-band" aria-labelledby="pmf-membership-title"><div className="pmf-editorial-section pmf-compact-join">
      <h2 id="pmf-membership-title">Your work.<br />Your people.<br />Your next level.</h2>
      <p>Purpose, Motion, Fire. Included with Mystic Method membership.</p>
      <Button className="pmf-enroll-button" onClick={join}>Join the program<ArrowUpRight size={19} /></Button>
      <p className="pmf-membership-small">Already a premium member? You’re included.</p>
    </div></section>
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
  </div>;
}
