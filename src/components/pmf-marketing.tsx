import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import energySketch from '@/assets/pmf/energy-pencil.jpg';

export default function PmfMarketing() {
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
  </div>;
}