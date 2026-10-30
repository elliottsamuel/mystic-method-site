import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import energySketch from '@/assets/pmf/energy-pencil.jpg';
import { Button } from '@/components/ui/button';
import { MembershipJoinSheet } from '@/components/membership-join-sheet';
import { PMF_PROGRAM } from '@/lib/pmf-program';
import PmfFreeSession from '@/components/pmf-free-session';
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
    <section className="pmf-editorial-section pmf-class" aria-labelledby="pmf-class-title">
      <div className="pmf-editorial-rule"><span>Purpose, Movement, Fire</span><span>Five weeks. Five steps.</span></div>
      <h2 id="pmf-class-title" className="pmf-course-promise">Over the course of five weeks, starting <time dateTime={PMF_PROGRAM.weeks[0].date}>November 16th</time>, you’ll learn a proven process for achieving product-market fit.</h2>
      <p className="pmf-class-dates">Proposed start · Five weeks, through the week of December 14.</p>
      <div className="pmf-pmf-questions">
        <h3>What is product-market fit—and why spend five weeks working on it?</h3>
        <p>It’s when what you offer meets a real need for the right people. They get it. They want it. They come back—and tell others.</p>
        <p>For the work you care about most, that connection changes everything. Instead of pushing harder, you learn who you’re here to serve and what genuinely matters to them.</p>
        <h3>Can’t I just learn this in business school?</h3>
        <p>You could. But business school is a big investment. Here, we focus on your actual work: five weeks of listening, imagining, and testing new ways to connect.</p>
        <p>Because the success you most enjoy isn’t about becoming someone else. It’s about being yourself, bringing something valuable, and remembering that business is about people.</p>
      </div>
      <div className="pmf-class-logistics"><p>Live calls every day at {PMF_PROGRAM.calls.hour}:{String(PMF_PROGRAM.calls.minute).padStart(2, '0')} a.m.</p><p>One step each week. The same material each day.<br />Come any day—or come back for more.</p></div>
    </section>
    <PmfFreeSession />
    <section className="pmf-editorial-section pmf-fit" aria-labelledby="pmf-fit-title">
      <div className="pmf-editorial-rule"><span>The process</span><span>Energy meets business practice</span></div>
      <h2 id="pmf-fit-title">A different way<br />to find your <em>fit.</em></h2>
      <dl className="pmf-acronym">
        <div><dt><span aria-hidden="true">P</span>Purpose</dt><dd>Know what you’re here to do.</dd></div>
        <div><dt><span aria-hidden="true">M</span>Movement</dt><dd>Try new ways to reach your people.</dd></div>
        <div><dt><span aria-hidden="true">F</span>Fire</dt><dd>Bring the energy only you can bring.</dd></div>
      </dl>
      <p className="pmf-fit-equation"><strong>P</strong>roduct <strong>M</strong>arket <strong>F</strong>it<span>Your meaningful work. A real need. A human connection.</span></p>
      <p className="pmf-process-copy">Mysticism makes room for intuition. Design thinking turns it into experiments: listen to people, shape your offer, and learn what connects.</p>
      <h3 className="pmf-curriculum-heading">Five weeks. Five shifts.</h3>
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
      </li>)}</ol>
      <p className="pmf-guide-credit">With Elliott, The Mystic.<br />Design thinking educator at Stanford University.<br />Over 25 years in creative leadership.</p>
    </section>
    <section className="pmf-membership-band" aria-labelledby="pmf-membership-title"><div className="pmf-editorial-section pmf-compact-join">
      <h2 id="pmf-membership-title">Bring your heart.<br />Find your people.</h2>
      <p>Purpose, Movement, Fire is included with Mystic Method membership. Join as a premium Midlife Mystic subscriber to take part.</p>
      <Button className="pmf-enroll-button" onClick={join}>Join the program<ArrowUpRight size={19} /></Button>
      <p className="pmf-membership-small">Already a premium member? You’re included.</p>
    </div></section>
    <MembershipJoinSheet open={joinOpen} onOpenChange={setJoinOpen} className="pmf-join-sheet" source="pmf" />
  </div>;
}
