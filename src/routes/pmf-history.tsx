import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import '@/pmf.css';

export const Route = createFileRoute('/pmf-history')({
  head: () => ({ meta: [
    { title: 'PMF Version History—The Mystic Method' },
    { name: 'description', content: 'Explore the evolving PMF experiments: the original tactile lake and the Purpose, Motion, Fire match journey.' },
    { property: 'og:title', content: 'PMF Version History—The Mystic Method' },
    { property: 'og:description', content: 'Two perspectives, preserved. Explore each edition of the PMF journey.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PmfHistory,
});

function PmfHistory() {
  return <main className="pmf-history-page">
    <nav className="pmf-history-nav"><Link to="/"><ArrowLeft size={16} />Home</Link><Link to="/pmf">Current version<ArrowUpRight size={16} /></Link></nav>
    <section className="pmf-history-content">
      <span className="pmf-index">The Mystic Method / PMF</span>
      <h1>Version history</h1>
      <Link className="pmf-version-row" to="/pmf"><span className="pmf-index">V2</span><div><h2>Purpose, motion, fire</h2><p>A floating match, ornate words and a moonlit spark become the architectural world of product market fit.</p></div><ArrowUpRight size={22} /></Link>
      <Link className="pmf-version-row" to="/pmf-v1"><span className="pmf-index">V1</span><div><h2>Passion, magnetism, fire</h2><p>The original colorful block letters above the moving lake, spinning into a scholarly river office.</p></div><ArrowUpRight size={22} /></Link>
    </section>
  </main>;
}