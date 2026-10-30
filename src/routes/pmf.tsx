import { createFileRoute, Link, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import lake from '@/assets/pmf-lake.jpg';
import office from '@/assets/pmf-river-office.jpg';
import match from '@/assets/pmf/v2-rough-match.png';
import flame from '@/assets/pmf/v2-flame.png';
import PmfNightWater from '@/components/pmf-night-water';
import { pmfV2Timeline } from '@/lib/pmf-v2-timeline';
import { usePmfPreload } from '@/components/pmf-preload';
import { Button } from '@/components/ui/button';
import '@/pmf.css';

const PmfScene = lazy(() => import('@/components/pmf-v2-scene'));

export const Route = createFileRoute('/pmf')({
  head: () => ({ meta: [
    { title: 'PMF V2: Purpose, Motion, Fire—The Mystic Method' },
    { name: 'description', content: 'A floating match, purpose in motion, and a moonlit fire become a new perspective on product market fit.' },
    { property: 'og:title', content: 'Purpose, Motion, Fire—The Mystic Method' },
    { property: 'og:description', content: 'From a spark of purpose to the current of product market fit. An imaginative journey over water.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PmfPage,
});

function PmfPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const loaded = usePmfPreload();
  const [ready, setReady] = useState(false);
  const assetsReady = sceneReady && (reduced || videoReady);
  useEffect(() => {
    if (!assetsReady) return;
    const timer = window.setTimeout(() => setReady(true), 180);
    return () => window.clearTimeout(timer);
  }, [assetsReady]);
  const onReady = useCallback(() => setSceneReady(true), []);
  useEffect(() => {
    if (ready) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [ready]);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduced(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    let frame = 0;
    let duration = 1;
    const measure = () => { duration = Math.max(1, (pageRef.current?.offsetHeight ?? 1) - (stageRef.current?.offsetHeight ?? 0)); };
    const observer = new ResizeObserver(measure);
    if (pageRef.current) observer.observe(pageRef.current);
    measure();
    const sample = () => {
      const page = pageRef.current;
      const stage = stageRef.current;
      if (page && stage) {
        const timeline = pmfV2Timeline(-page.getBoundingClientRect().top / duration);
        progress.current = timeline.progress;
        stage.style.setProperty('--pmf-turn', String(timeline.turn));
        stage.style.setProperty('--pmf-river', String(timeline.river));
        stage.style.setProperty('--pmf-lake-copy', String(timeline.lakeCopy));
        stage.style.setProperty('--pmf-river-copy', String(timeline.riverCopy));
        stage.style.setProperty('--pmf-progress', String(timeline.progress));
        stage.style.setProperty('--pmf-night', String(timeline.night));
        stage.style.setProperty('--pmf-flame', String(timeline.flame * (1 - timeline.turn)));
        stage.style.setProperty('--pmf-match-angle', `${timeline.matchAngle}deg`);
        stage.style.setProperty('--pmf-match-enter', String(timeline.matchEnter));
      }
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); preference.removeEventListener('change', updatePreference); };
  }, []);

  return <>{!ready && <div className="pmf-loader" role="status" aria-live="polite"><span className="pmf-index">The Mystic Method</span><span className="pmf-load-percent">{assetsReady ? 100 : loaded.percent}%</span><progress value={assetsReady ? 100 : loaded.percent} max={100} aria-label="Page loading" />{loaded.error && <><p>The scene couldn’t load.</p><Button variant="outline" onClick={() => window.location.reload()}>Retry</Button></>}</div>}<main ref={pageRef} aria-busy={!ready} className={`pmf-v2 pmf-page${ready ? ' pmf-ready' : ' pmf-loading'}`}>
    <div ref={stageRef} className="pmf-stage">
      <img className="pmf-world pmf-lake" src={lake} width={1536} height={1024} alt="A shimmering alpine lake with playful oversized sculptures floating in the water." fetchPriority="high" />
      {!reduced && loaded.complete && <video className="pmf-world pmf-lake" src={loaded.video} poster={lake} autoPlay muted loop playsInline preload="auto" onLoadedData={() => setVideoReady(true)} onError={() => setVideoReady(true)} aria-hidden="true" />}
      <PmfNightWater reduced={reduced} />
      <img className="pmf-world pmf-office" src={office} width={1536} height={1024} alt="A surreal concrete office standing in a rushing river, with a chrome table and an architectural model." />
      <header className="pmf-top"><Link to="/">The Mystic Method</Link><span className="pmf-edition">An inquiry into business<br />01 / 02</span></header>
      <div className="pmf-match-field" aria-hidden="true"><div className="pmf-match"><img src={match} className="pmf-match-image" width={115} height={1460} alt="" /><div className="pmf-flame"><img src={flame} width={262} height={1053} alt="" /><img src={flame} width={262} height={1053} alt="" /></div></div></div>
      <div className="pmf-fallback"><h1>Purpose<br />Motion<br />Fire</h1><h2>Product<br />market<br />fit.</h2></div>
      <ClientOnly fallback={null}><Suspense fallback={null}>{loaded.complete && <PmfScene progress={progress} reduced={reduced} onReady={onReady} />}</Suspense></ClientOnly>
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
  </main><footer className="pmf-history-tail"><Link to="/pmf-history">Version history</Link></footer></>;
}