import { createFileRoute, Link, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import lake from '@/assets/pmf-lake.jpg';
import office from '@/assets/pmf-river-office.jpg';
import match from '@/assets/pmf/v2-rough-match.png';
import flame from '@/assets/pmf/v2-flame.png';
import PmfNightWater from '@/components/pmf-night-water';
import pmfOg from '@/assets/pmf/pmf-og.jpg.asset.json';
import { pmfV2Timeline } from '@/lib/pmf-v2-timeline';
import { usePmfPreload } from '@/components/pmf-preload';
import { Button } from '@/components/ui/button';
import PmfMarketing from '@/components/pmf-marketing';
import PmfDefinitions from '@/components/pmf-definitions';
import '@/pmf.css';

const PmfScene = lazy(() => import('@/components/pmf-v2-scene'));

// Runs during HTML parsing so the number moves before the app hydrates; mirrors pmfLoadRamp.
const PMF_LOADER_BOOT = `(function(){var l=document.currentScript&&document.currentScript.parentElement;if(!l)return;function r(e){return e<=1400?e/1400*20:20+75*(1-Math.exp(-(e-1400)/45000))}function f(){var p=l.isConnected&&l.querySelector('.pmf-load-pre .pmf-load-fallback');if(!p)return;var v=r(performance.now());l.style.setProperty('--pmf-load-n',v.toFixed(2));p.textContent=(Math.floor(v*10)/10).toFixed(1)+'%';requestAnimationFrame(f)}f()})()`;

export const Route = createFileRoute('/pmf')({
  head: () => {
    const shareImage = `https://mysticmethod.com${pmfOg.url}`;
    return { meta: [
      { title: 'The Mystic Method' },
      { name: 'description', content: 'The Mystic Method' },
      { property: 'og:title', content: 'The Mystic Method' },
      { property: 'og:description', content: 'The Mystic Method' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://mysticmethod.com/pmf' },
      { property: 'og:image', content: shareImage },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: shareImage },
    ], links: [{ rel: 'canonical', href: 'https://mysticmethod.com/pmf' }] };
  },
  component: PmfPage,
});

function PmfPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const officeSpread = useRef(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const assetsReady = sceneReady && (reduced || videoReady);
  const loaded = usePmfPreload(assetsReady);
  useEffect(() => {
    if (!loaded.done) return;
    const timer = window.setTimeout(() => setReady(true), 180);
    return () => window.clearTimeout(timer);
  }, [loaded.done]);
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
    const endHold = .81; // the final frame holds for the last ~19% of scroll before the marketing section arrives
    const measure = () => { duration = Math.max(1, (pageRef.current?.offsetHeight ?? 1) - (stageRef.current?.offsetHeight ?? 0)); };
    const observer = new ResizeObserver(measure);
    if (pageRef.current) observer.observe(pageRef.current);
    measure();
    const sample = () => {
      const page = pageRef.current;
      const stage = stageRef.current;
      if (page && stage) {
        const rawProgress = -page.getBoundingClientRect().top / duration;
        const timeline = pmfV2Timeline(Math.min(1, rawProgress / endHold));
        officeSpread.current = Math.min(1, Math.max(0, (rawProgress - .74) / (1 + stage.offsetHeight / duration - .74)));
        progress.current = timeline.progress;
        stage.style.setProperty('--pmf-turn', String(timeline.turn));
        stage.style.setProperty('--pmf-river', String(timeline.river));
        stage.style.setProperty('--pmf-lake-copy', String(timeline.lakeCopy));
        stage.style.setProperty('--pmf-river-copy', String(timeline.riverCopy));
        stage.style.setProperty('--pmf-progress', String(timeline.progress));
        stage.style.setProperty('--pmf-night', String(timeline.night));
        stage.style.setProperty('--pmf-polaris', String(timeline.polaris));
        stage.style.setProperty('--pmf-flame', String(timeline.flame * (1 - timeline.turn)));
        stage.style.setProperty('--pmf-match-angle', `${timeline.matchAngle}deg`);
        stage.style.setProperty('--pmf-match-enter', String(timeline.matchEnter));
        const edition = stage.querySelector('[data-pmf-edition]');
        if (edition) edition.textContent = timeline.river >= .5 ? '02 / 02' : '01 / 02';
      }
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); preference.removeEventListener('change', updatePreference); };
  }, []);

  return <>{!ready && <div className="pmf-loader" role="status" aria-live="polite"><span className="pmf-index">The Mystic Method</span>{loaded.shown < 0 ? <><span className="pmf-load-percent pmf-load-pre"><span className="pmf-load-fallback" suppressHydrationWarning>0.0%</span></span><span className="pmf-load-bar pmf-load-pre" role="progressbar" aria-label="Page loading" aria-valuemin={0} aria-valuemax={100}><span /></span><script dangerouslySetInnerHTML={{ __html: PMF_LOADER_BOOT }} /></> : <><span className="pmf-load-percent">{loaded.shown >= 100 ? '100' : (Math.floor(loaded.shown * 10) / 10).toFixed(1)}%</span><span className="pmf-load-bar" role="progressbar" aria-label="Page loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(loaded.shown)}><span style={{ transform: `scaleX(${loaded.shown / 100})` }} /></span></>}{loaded.error && <><p>The scene couldn’t load.</p><Button variant="outline" onClick={() => window.location.reload()}>Retry</Button></>}</div>}<main ref={pageRef} aria-busy={!ready} className={`pmf-v2 pmf-page${ready ? ' pmf-ready' : ' pmf-loading'}`}>
    <div ref={stageRef} className="pmf-stage">
      <img className="pmf-world pmf-lake" src={lake} width={1536} height={1024} alt="A shimmering alpine lake with playful oversized sculptures floating in the water." fetchPriority="high" />
      {!reduced && loaded.complete && <video className="pmf-world pmf-lake" src={loaded.video} poster={lake} autoPlay muted loop playsInline preload="auto" onLoadedData={() => setVideoReady(true)} onError={() => setVideoReady(true)} aria-hidden="true" />}
      <PmfNightWater reduced={reduced} />
      <div className="pmf-polaris" aria-hidden="true"><span className="pmf-polaris-ring" /><span className="pmf-polaris-line" /><span className="pmf-polaris-text">Polaris</span></div>
      <img className="pmf-world pmf-office" src={office} width={1536} height={1024} alt="A surreal concrete office standing in a rushing river, with a chrome table and an architectural model." />
      <header className="pmf-top"><Link to="/">The Mystic Method</Link><span className="pmf-edition">Duality in business<br /><span data-pmf-edition>01 / 02</span></span></header>
      <div className="pmf-match-field" aria-hidden="true"><div className="pmf-match"><img src={match} className="pmf-match-image" width={115} height={1460} alt="" /><div className="pmf-flame"><img src={flame} width={262} height={1053} alt="" /><img src={flame} width={262} height={1053} alt="" /></div></div></div>
      <div className="pmf-fallback"><h1>Purpose<br />Motion<br />Fire</h1><h2>Product<br />market<br />fit.</h2></div>
      <ClientOnly fallback={null}><Suspense fallback={null}>{loaded.complete && <PmfScene progress={progress} officeSpread={officeSpread} reduced={reduced} onReady={onReady} />}</Suspense></ClientOnly>
      <div className="pmf-drafting" aria-hidden="true"><span>FIG. 02 — PRODUCT / MARKET / FIT</span></div>
      <div className="pmf-bottom">
        <div className="pmf-copy">
          <div className="pmf-copy-lake"><span className="pmf-index">01 / The lake</span><p>Where are you going?<br />How will you get there?<br />How do you want it to feel?</p></div>
          <div className="pmf-copy-river"><span className="pmf-index">02 / The river</span><p>What are you building?<br />What's your strategy?<br />Who is it for?</p></div>
        </div>
        <div className="pmf-scroll" aria-hidden="true"><span>Another perspective</span><ArrowDown strokeWidth={1.2} /></div>
      </div>
      <footer className="pmf-bottom-line"><div className="pmf-progress" aria-hidden="true"><span /></div></footer>
    </div>
  </main><PmfDefinitions /><PmfMarketing /></>;
}