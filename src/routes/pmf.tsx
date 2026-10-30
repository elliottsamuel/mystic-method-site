import { createFileRoute, Link, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import lake from '@/assets/pmf-lake.jpg';
import lakeLoop from '@/assets/pmf/lake-loop.mp4.asset.json';
import office from '@/assets/pmf-river-office.jpg';
import { pmfTimeline } from '@/lib/pmf-timeline';
import '@/pmf.css';

const PmfScene = lazy(() => import('@/components/pmf-scene'));
const PmfAnimals = lazy(() => import('@/components/pmf-animals'));

export const Route = createFileRoute('/pmf')({
  head: () => ({ meta: [
    { title: 'Passion, Magnetism, Fire / Product Market Fit—The Mystic Method' },
    { name: 'description', content: 'Two sides of business: a playful lake of passion, magnetism and fire, and an architectural river of product market fit.' },
    { property: 'og:title', content: 'Passion, Magnetism, Fire—The Mystic Method' },
    { property: 'og:description', content: 'From what moves you to what moves the world. Two perspectives on creating a business.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PmfPage,
});

function PmfPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduced(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    let frame = 0;
    const sample = () => {
      const page = pageRef.current;
      const stage = stageRef.current;
      if (page && stage) {
        const duration = page.offsetHeight - stage.offsetHeight;
        const timeline = pmfTimeline(-page.getBoundingClientRect().top / Math.max(1, duration));
        progress.current = timeline.progress;
        stage.style.setProperty('--pmf-turn', String(timeline.turn));
        stage.style.setProperty('--pmf-river', String(timeline.river));
        stage.style.setProperty('--pmf-lake-copy', String(timeline.lakeCopy));
        stage.style.setProperty('--pmf-river-copy', String(timeline.riverCopy));
        stage.style.setProperty('--pmf-progress', String(timeline.progress));
      }
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => { cancelAnimationFrame(frame); preference.removeEventListener('change', updatePreference); };
  }, []);

  return <main ref={pageRef} className={`pmf-page${ready ? ' pmf-ready' : ''}`}>
    <div ref={stageRef} className="pmf-stage">
      <img className="pmf-world pmf-lake" src={lake} width={1536} height={1024} alt="A shimmering alpine lake with playful oversized sculptures floating in the water." fetchPriority="high" />
      {!reduced && <video className="pmf-world pmf-lake pmf-lake-video" src={lakeLoop.url} poster={lake} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
      <img className="pmf-world pmf-office" src={office} width={1536} height={1024} alt="A surreal concrete office standing in a rushing river, with a chrome table and an architectural model." />
      <header className="pmf-top"><Link to="/">The Mystic Method</Link><span className="pmf-edition">An inquiry into business<br />01 / 02</span></header>
      <div className="pmf-fallback"><h1>Passion,<br />magnetism,<br />fire.</h1><h2>Product<br />market<br />fit.</h2></div>
      <ClientOnly fallback={null}><Suspense fallback={null}><PmfScene progress={progress} reduced={reduced} onReady={onReady} /><PmfAnimals progress={progress} reduced={reduced} /></Suspense></ClientOnly>
      <div className="pmf-drafting" aria-hidden="true"><span>FIG. 02 — PRODUCT / MARKET / FIT</span></div>
      <div className="pmf-bottom">
        <div className="pmf-copy">
          <div className="pmf-copy-lake"><span className="pmf-index">01 / The lake</span><p>What lights you up.<br />What draws people in.<br />What you can’t help creating.</p></div>
          <div className="pmf-copy-river"><span className="pmf-index">02 / The river</span><p>A real need. A meaningful solution.<br />A current that carries it forward.</p></div>
        </div>
        <div className="pmf-scroll" aria-hidden="true"><span>Another perspective</span><ArrowDown strokeWidth={1.2} /></div>
      </div>
      <footer className="pmf-bottom-line"><span>Same initials. Different worlds.</span><div className="pmf-progress" aria-hidden="true"><span /></div></footer>
    </div>
  </main>;
}