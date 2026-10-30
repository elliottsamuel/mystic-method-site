import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Plus } from 'lucide-react';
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
        <p>A design thinking methodology for finding your way toward what you want with more imagination, optimism, and passion.</p>
      </div>
      <aside className="pmf-showroom"><Link to="/">In case you missed the front entrance.</Link></aside>
    </section>
    <section className="pmf-editorial-section pmf-class" aria-labelledby="pmf-class-title">
      <div className="pmf-editorial-rule"><span>Purpose, Movement, Fire</span><span>Five weeks. Five steps.</span></div>
      <h2 id="pmf-class-title">Class starts<br /><time dateTime={PMF_PROGRAM.weeks[0].date}>November 16.</time></h2>
      <p className="pmf-class-dates">Five weeks, through the week of December 14, 2026.<br />Proposed dates.</p>
      <div className="pmf-class-logistics"><p>Live calls every day at {PMF_PROGRAM.calls.hour}:{String(PMF_PROGRAM.calls.minute).padStart(2, '0')} a.m.</p><p>One step each week. The same material each day.<br />Come any day—or come back for more.</p></div>
    </section>
    <section className="pmf-editorial-section pmf-next-chapter" aria-labelledby="pmf-audience-title">
      <div className="pmf-editorial-rule"><span>For your next chapter</span><span>Work that feels like you</span></div>
      <h2 id="pmf-audience-title">You’ve built a career.<br />Now, your soul work.</h2>
      <div className="pmf-editorial-columns"><p>You know how to succeed. But this is different: work that lights you up. Something you’re ready to put your whole heart into.</p><p>Find the people who need what you’re here to bring—and imaginative ways to connect with them. That’s product market fit for your most meaningful work.</p></div>
    </section>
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
      <details className="pmf-week-mechanics pmf-compact-curriculum"><summary>The five-week process<Plus size={18} aria-hidden="true" /></summary><ol>{PMF_PROGRAM.weeks.map(week => <li key={week.step}><span>Week {week.step}</span><strong>{week.title}</strong><p>{[
        'Clarify your mission, the people you serve, and the need you meet.',
        'Notice your assumptions and where connection breaks down.',
        'Find what makes your work distinctive—and why people care.',
        'Test a new offer or message with real people. Learn and refine.',
        'Recognize who resonates, and build on the connection.'
      ][week.step - 1]}</p></li>)}</ol></details>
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
