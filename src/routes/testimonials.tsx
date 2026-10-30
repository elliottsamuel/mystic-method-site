import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import '@/testimonials.css';

import bradPhoto from '@/assets/testimonials/brad.jpg.asset.json';
import arielPhoto from '@/assets/testimonials/ariel.jpeg.asset.json';
import katePhoto from '@/assets/testimonials/kate.jpg.asset.json';
import aaronPhoto from '@/assets/testimonials/aaron.jpg.asset.json';
import meeraPhoto from '@/assets/testimonials/meera.jpeg.asset.json';
import teoPhoto from '@/assets/testimonials/teo.jpg.asset.json';
import arianaPhoto from '@/assets/testimonials/ariana.jpeg.asset.json';
import beckyPhoto from '@/assets/testimonials/becky.jpeg.asset.json';

const TESTIMONIALS = [
  { name: 'Brad T', photo: bradPhoto, alt: 'Portrait of Brad', quote: 'Mystic helped me reconnect with my strengths and remember exactly what I am capable of achieving.' },
  { name: 'Ariel S', photo: arielPhoto, alt: 'Portrait of Ariel', quote: 'Mystic creates a quiet, genuine space to reconnect with your why—and walks beside you as you grow.' },
  { name: 'Kate B', photo: katePhoto, alt: 'Portrait of Kate', quote: 'In just two weeks, Mystic helped me rediscover my love for creating. He creates a safe space to reconnect with yourself.' },
  { name: 'Aaron H', photo: aaronPhoto, alt: 'Portrait of Aaron', quote: 'Mystic’s work is a stretch for your soul to help get you into proper form and position to be ready to build something meaningful.' },
  { name: 'Meera G', photo: meeraPhoto, alt: 'Portrait of Meera', quote: 'Learning from Mystic who is such a pure and authentic soul, has been life-changing.' },
  { name: 'Teo B', photo: teoPhoto, alt: 'Portrait of Teo', quote: 'Mystic helped me find the clarity to shed the pressure and anxiety of conventional business building, inspiring me to launch what is now a successful newsletter.' },
  { name: 'Arianna R', photo: arianaPhoto, alt: 'Portrait of Arianna', quote: 'Our wonderful host, Mystic created a warm and supportive space that made each step of the program feel both safe and inspiring. For me, it brought greater trust in myself, renewed confidence in my abilities, and the clarity to focus on what truly matters—my own growth and well-being.' },
  { name: 'Becky F', photo: beckyPhoto, alt: 'Portrait of Becky', quote: 'Mystic brings spirituality into business in an ethical manner. I really appreciate everything about his work.' },
] as const;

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
          <span className="testimonial-name">{t.name}</span>
        </li>)}
      </ul>
      <footer className="testimonials-footer">
        <p>Ready to see what your own words would be?</p>
        <Link className="testimonials-cta" to="/pmf">Explore the program<ArrowUpRight size={17} /></Link>
      </footer>
    </div>
  </main>;
}
