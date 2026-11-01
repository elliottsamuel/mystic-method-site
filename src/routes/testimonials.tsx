import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import '@/testimonials.css';

import { TESTIMONIALS } from '@/lib/testimonials';

export const Route = createFileRoute('/testimonials')({
  head: () => ({ meta: [
    { title: 'Testimonials—The Mystic Method' },
    { name: 'description', content: 'What people say after working with Mystic: clarity, confidence, creativity, and a deeper connection with themselves.' },
    { property: 'og:title', content: 'Testimonials—The Mystic Method' },
    { property: 'og:description', content: 'What people say after working with Mystic: clarity, confidence, creativity, and a deeper connection with themselves.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: TestimonialsPage,
});

function TestimonialsPage() {
  return <main className="testimonials-page">
    <div className="testimonials-shell">
      <nav className="testimonials-nav" aria-label="Site"><Link to="/"><ArrowLeft size={14} />Home</Link><Link to="/pmf">Purpose, Movement, Fire<ArrowUpRight size={14} /></Link></nav>
      <header className="testimonials-head">
        <div className="testimonials-rule"><span>The Mystic Method / Kind words</span><span>In their words</span></div>
        <h1>What people say<br /><em>about Mystic.</em></h1>
        <p className="testimonials-lead">Clarity, confidence, creativity—these are a few words from people Mystic has worked with.</p>
      </header>
      <ul className="testimonials-grid">
        {TESTIMONIALS.map(t => <li key={t.name} className="testimonial">
          <img className="testimonial-photo" src={t.photo.url} alt={t.alt} loading="lazy" width={320} height={320} />
          <blockquote>{t.quote}</blockquote>
          <span className="testimonial-name">{t.name}</span><span className="testimonial-role">{t.role}</span>
        </li>)}
      </ul>
      <footer className="testimonials-footer">
        <p>Ready to see what your own words would be?</p>
        <Link className="testimonials-cta" to="/pmf">Explore the program<ArrowUpRight size={17} /></Link>
      </footer>
    </div>
  </main>;
}
