import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import poshVoice from '@/assets/pmf/pmf-definition-voice.mp3.asset.json';
import edgyVoice from '@/assets/pmf/purpose-motion-fire-voice.mp3.asset.json';
import { track } from '@/lib/track';
import feltCircle from '@/assets/pmf/craft/felt-circle.webp';
import cyanCardboard from '@/assets/pmf/craft/cyan-cardboard.webp';
import feltStar from '@/assets/pmf/craft/felt-star.webp';
import yarnSquiggle from '@/assets/pmf/craft/yarn-squiggle.webp';
import creamStrip from '@/assets/pmf/craft/cream-strip.webp';
import denim from '@/assets/pmf/craft/denim.jpg';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);

function SayIt({ src, label, className }: { src: string; label: string; className?: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const play = () => {
    audio.current ??= new Audio(src);
    const sound = audio.current;
    sound.currentTime = 0;
    sound.onended = () => setPlaying(false);
    setPlaying(true);
    void sound.play().catch(() => setPlaying(false));
    track('pmf_pronounce', { word: label });
  };
  return <Button type="button" variant="ghost" className={`pmf-say ${className ?? ''}`} data-playing={playing} onClick={play} aria-label={`Hear “${label}” pronounced`}><Volume2 size={18} strokeWidth={1.8} /></Button>;
}

/** White dictionary pane that slides over the opening scene, then the edgy Purpose, Motion, Fire entry slides over it. */
export default function PmfDefinitions() {
  const holdRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const hold = holdRef.current;
    if (!hold) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const sample = () => {
      const distance = Math.max(1, hold.offsetHeight - window.innerHeight);
      const fraction = clamp(-hold.getBoundingClientRect().top / distance);
      const swap = ease(clamp((fraction - .34) / .3));
      const exitSpan = Math.min(.5, window.innerHeight / distance);
      const exit = ease(clamp((fraction - (1 - exitSpan)) / exitSpan));
      hold.style.setProperty('--pmf-def-swap', String(reduced.matches ? (swap > .5 ? 1 : 0) : swap));
      hold.style.setProperty('--pmf-def-drift', fraction.toFixed(4));
      hold.style.setProperty('--pmf-def-exit', String(reduced.matches ? 0 : exit));
      frame = requestAnimationFrame(sample);
    };
    sample();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <section ref={holdRef} className="pmf-defs" data-pmf-section="definitions" aria-label="Definitions">
    <div className="pmf-defs-stage">
      <article className="pmf-def pmf-def-dry" aria-labelledby="pmf-def-dry-word">
        <div className="pmf-def-dry-inner">
          <p className="pmf-def-dry-meta">Entry 1 of 2</p>
          <h2 id="pmf-def-dry-word">product-market fit</h2>
          <p className="pmf-def-phonetic"><span>/ˌprɒd.ʌkt ˈmɑː.kɪt ˌfɪt/</span><SayIt src={poshVoice.url} label="product-market fit" /></p>
          <p className="pmf-def-pos"><em>noun</em> · business</p>
          <ol className="pmf-def-senses"><li>The point at which a product satisfies strong demand from a clearly defined market.</li></ol>
          <p className="pmf-def-dry-note">Abbr. PMF.</p>
        </div>
      </article>
      <article className="pmf-def pmf-def-wild" aria-labelledby="pmf-def-wild-word">
        <img className="pmf-wild-denim" src={denim} alt="" aria-hidden="true" />
        <img className="pmf-craft pmf-craft-circle" src={feltCircle} alt="" aria-hidden="true" />
        <img className="pmf-craft pmf-craft-card" src={cyanCardboard} alt="" aria-hidden="true" />
        <img className="pmf-craft pmf-craft-star" src={feltStar} alt="" aria-hidden="true" />
        <img className="pmf-craft pmf-craft-yarn" src={yarnSquiggle} alt="" aria-hidden="true" />
        <span className="pmf-wild-sticker" aria-hidden="true">no.<br />2</span>
        <div className="pmf-def-wild-inner">
          <h2 id="pmf-def-wild-word"><span className="pmf-wild-w1">purpose,</span> <span className="pmf-wild-w2">motion,</span> <span className="pmf-wild-w3" style={{ backgroundImage: `url(${creamStrip})` }}>fire</span></h2>
          <p className="pmf-def-phonetic pmf-wild-phonetic"><span>/ˈpɜː.pəs ˈməʊ.ʃən ˈfaɪə/</span><SayIt src={edgyVoice.url} label="purpose, motion, fire" className="pmf-say-wild" /></p>
          <p className="pmf-def-pos pmf-wild-pos"><em>noun, plural</em></p>
          <p className="pmf-wild-sense">The critical ingredients of any meaningful act.</p>
        </div>
      </article>
    </div>
  </section>;
}
